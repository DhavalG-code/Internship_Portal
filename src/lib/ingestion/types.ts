import type { SourcePlatform } from '@/types';

/** Stats for a single source fetcher */
export interface SourceStats {
  source: SourcePlatform;
  fetched: number;
  upserted: number;
  errors: number;
  durationMs: number;
  errorMessage?: string;
}

/** Overall ingestion run result */
export interface IngestionResult {
  success: boolean;
  status: 'success' | 'partial' | 'failed';
  startedAt: string;
  completedAt: string;
  durationMs: number;
  totalFetched: number;
  totalUpserted: number;
  totalErrors: number;
  sources: Record<string, SourceStats>;
  message: string;
}

/** Row shape for the ingestion_runs table */
export interface IngestionRunRow {
  started_at: string;
  completed_at: string;
  duration_ms: number;
  status: 'success' | 'partial' | 'failed';
  sources_summary: Record<string, SourceStats>;
  total_fetched: number;
  total_upserted: number;
  total_errors: number;
}
