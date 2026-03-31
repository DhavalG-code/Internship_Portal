/**
 * Ingestion Engine — Core orchestrator for automated data ingestion
 *
 * Responsibilities:
 * 1. Run all fetchers in parallel (error-isolated via Promise.allSettled)
 * 2. Normalize and deduplicate results
 * 3. Batch upsert into Supabase (service-role, bypasses RLS)
 * 4. Log the run to ingestion_runs for observability
 * 5. Return detailed per-source statistics
 */

import { createAdminClient } from '@/lib/supabase/admin';
import { fetchGreenhouseJobs } from '@/lib/fetchers/greenhouse';
import { fetchLeverJobs } from '@/lib/fetchers/lever';
import { fetchHackerNewsJobs } from '@/lib/fetchers/hackernews';
import { fetchLinkedInJobs } from '@/lib/fetchers/linkedin';
import { fetchWellfoundJobs } from '@/lib/fetchers/wellfound';
import { normalizeAndDeduplicate } from '@/lib/fetchers/normalize';
import type { Job, SourcePlatform } from '@/types';
import type { IngestionResult, SourceStats, IngestionRunRow } from './types';

// Maximum number of jobs to upsert per batch (Supabase limit-friendly)
const UPSERT_BATCH_SIZE = 200;

interface FetcherConfig {
  name: string;
  source: SourcePlatform;
  fn: () => Promise<Job[]>;
}

const FETCHERS: FetcherConfig[] = [
  { name: 'Greenhouse', source: 'greenhouse', fn: fetchGreenhouseJobs },
  { name: 'Lever', source: 'lever', fn: fetchLeverJobs },
  { name: 'HackerNews', source: 'hackernews', fn: fetchHackerNewsJobs },
  { name: 'LinkedIn', source: 'linkedin', fn: fetchLinkedInJobs },
  { name: 'Wellfound', source: 'wellfound', fn: fetchWellfoundJobs },
];

/**
 * Run a single fetcher with timing and error capture
 */
async function runFetcher(config: FetcherConfig): Promise<{ jobs: Job[]; stats: SourceStats }> {
  const start = Date.now();
  try {
    const jobs = await config.fn();
    return {
      jobs,
      stats: {
        source: config.source,
        fetched: jobs.length,
        upserted: 0, // filled after upsert
        errors: 0,
        durationMs: Date.now() - start,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Ingestion] ${config.name} fetcher failed:`, message);
    return {
      jobs: [],
      stats: {
        source: config.source,
        fetched: 0,
        upserted: 0,
        errors: 1,
        durationMs: Date.now() - start,
        errorMessage: message,
      },
    };
  }
}

/**
 * Batch upsert jobs into Supabase
 * Uses onConflict on (external_id, source) to avoid duplicates
 */
async function batchUpsert(
  jobs: Job[]
): Promise<{ upserted: number; errors: number; errorMessages: string[] }> {
  if (jobs.length === 0) return { upserted: 0, errors: 0, errorMessages: [] };

  const supabase = createAdminClient();
  let totalUpserted = 0;
  let totalErrors = 0;
  const errorMessages: string[] = [];

  // Prepare rows: strip client-only fields, ensure required fields
  const rows = jobs.map((job) => ({
    external_id: job.external_id,
    title: job.title,
    company: job.company,
    company_logo: job.company_logo,
    sector: job.sector,
    location: job.location,
    is_remote: job.is_remote,
    stipend: job.stipend,
    description: job.description,
    apply_url: job.apply_url,
    source: job.source,
    source_url: job.source_url,
    tags: job.tags,
    posted_at: job.posted_at,
    fetched_at: new Date().toISOString(),
  }));

  // Upsert in batches
  for (let i = 0; i < rows.length; i += UPSERT_BATCH_SIZE) {
    const batch = rows.slice(i, i + UPSERT_BATCH_SIZE);

    const { data, error } = await supabase
      .from('jobs')
      // Some environments don't have generated Supabase DB types, which makes `upsert` infer `never`.
      // Casting here keeps the ingestion pipeline usable without requiring type generation.
      .upsert(batch as any, {
        onConflict: 'external_id,source',
        ignoreDuplicates: false, // update existing records with fresh data
      })
      .select('id');

    if (error) {
      console.error(`[Ingestion] Upsert batch ${i / UPSERT_BATCH_SIZE + 1} failed:`, error.message);
      totalErrors += batch.length;
      errorMessages.push(error.message);
    } else {
      totalUpserted += data?.length ?? batch.length;
    }
  }

  return { upserted: totalUpserted, errors: totalErrors, errorMessages };
}

/**
 * Log an ingestion run to the ingestion_runs table
 */
async function logRun(run: IngestionRunRow): Promise<void> {
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from('ingestion_runs').insert(run as any);
    if (error) {
      console.error('[Ingestion] Failed to log run:', error.message);
    }
  } catch (err) {
    // Non-fatal: if the table doesn't exist yet, just log to console
    console.error('[Ingestion] Failed to log run (table may not exist):', err);
  }
}

/**
 * Main entry point: run the full ingestion pipeline
 */
export async function runIngestion(): Promise<IngestionResult> {
  const startedAt = new Date().toISOString();
  const startMs = Date.now();

  console.log(`[Ingestion] Starting data ingestion at ${startedAt}`);

  // 1. Run all fetchers in parallel (error-isolated)
  const results = await Promise.allSettled(
    FETCHERS.map((f) => runFetcher(f))
  );

  // 2. Collect results
  const allJobs: Job[] = [];
  const sourcesMap: Record<string, SourceStats> = {};

  for (let i = 0; i < FETCHERS.length; i++) {
    const result = results[i];
    const config = FETCHERS[i];

    if (result.status === 'fulfilled') {
      allJobs.push(...result.value.jobs);
      sourcesMap[config.source] = result.value.stats;
    } else {
      // Promise.allSettled rejection (shouldn't happen since runFetcher catches internally)
      sourcesMap[config.source] = {
        source: config.source,
        fetched: 0,
        upserted: 0,
        errors: 1,
        durationMs: 0,
        errorMessage: result.reason?.message || 'Unknown error',
      };
    }
  }

  console.log(`[Ingestion] Fetched ${allJobs.length} total jobs from ${FETCHERS.length} sources`);

  // 3. Normalize and deduplicate
  const deduplicatedJobs = normalizeAndDeduplicate(allJobs);
  console.log(`[Ingestion] ${deduplicatedJobs.length} jobs after deduplication`);

  // 4. Batch upsert into Supabase
  const upsertResult = await batchUpsert(deduplicatedJobs);

  // Update per-source stats with upsert counts (approximate — distribute proportionally)
  const totalFetched = Object.values(sourcesMap).reduce((sum, s) => sum + s.fetched, 0);
  for (const [source, stats] of Object.entries(sourcesMap)) {
    if (totalFetched > 0 && stats.fetched > 0) {
      stats.upserted = Math.round(
        (stats.fetched / totalFetched) * upsertResult.upserted
      );
    }
    sourcesMap[source] = stats;
  }

  // 5. Compute final stats
  const completedAt = new Date().toISOString();
  const durationMs = Date.now() - startMs;
  const totalErrors =
    Object.values(sourcesMap).reduce((sum, s) => sum + s.errors, 0) +
    upsertResult.errors;

  const failedSources = Object.values(sourcesMap).filter((s) => s.errors > 0).length;
  const status: IngestionResult['status'] =
    failedSources === FETCHERS.length
      ? 'failed'
      : failedSources > 0
        ? 'partial'
        : 'success';

  const result: IngestionResult = {
    success: status !== 'failed',
    status,
    startedAt,
    completedAt,
    durationMs,
    totalFetched: deduplicatedJobs.length,
    totalUpserted: upsertResult.upserted,
    totalErrors,
    sources: sourcesMap,
    message: buildSummaryMessage(status, deduplicatedJobs.length, upsertResult.upserted, durationMs),
  };

  console.log(`[Ingestion] Completed in ${durationMs}ms — ${result.message}`);

  // 6. Log the run (non-blocking)
  await logRun({
    started_at: startedAt,
    completed_at: completedAt,
    duration_ms: durationMs,
    status,
    sources_summary: sourcesMap,
    total_fetched: deduplicatedJobs.length,
    total_upserted: upsertResult.upserted,
    total_errors: totalErrors,
  });

  return result;
}

function buildSummaryMessage(
  status: string,
  fetched: number,
  upserted: number,
  durationMs: number
): string {
  const seconds = (durationMs / 1000).toFixed(1);
  switch (status) {
    case 'success':
      return `All sources completed successfully. ${fetched} jobs fetched, ${upserted} upserted in ${seconds}s.`;
    case 'partial':
      return `Some sources had errors. ${fetched} jobs fetched, ${upserted} upserted in ${seconds}s. Check source details.`;
    case 'failed':
      return `All sources failed. No jobs were ingested. Duration: ${seconds}s.`;
    default:
      return `Ingestion completed with status: ${status}`;
  }
}
