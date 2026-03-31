// Normalizer: unified schema mapper for all job sources
// Handles deduplication and sector classification

import type { Job, Sector } from '@/types';

export interface NormalizedJob {
  external_id: string;
  title: string;
  company: string;
  company_logo: string | null;
  sector: Sector;
  location: string | null;
  is_remote: boolean;
  stipend: string | null;
  description: string | null;
  apply_url: string;
  source: Job['source'];
  source_url: string | null;
  tags: string[];
  posted_at: string | null;
}

/**
 * Deduplicate jobs by external_id + source pair
 */
export function deduplicateJobs(jobs: Job[]): Job[] {
  const seen = new Map<string, Job>();

  for (const job of jobs) {
    const key = `${job.external_id}:${job.source}`;
    if (!seen.has(key)) {
      seen.set(key, job);
    }
  }

  return Array.from(seen.values());
}

/**
 * Sort jobs by posted_at descending (most recent first)
 */
export function sortByRecency(jobs: Job[]): Job[] {
  return [...jobs].sort((a, b) => {
    const da = a.posted_at ? new Date(a.posted_at).getTime() : 0;
    const db = b.posted_at ? new Date(b.posted_at).getTime() : 0;
    return db - da;
  });
}

/**
 * Classify sector from job title and description keywords
 */
export function classifySector(title: string, description?: string | null): Sector {
  const text = `${title} ${description || ''}`.toLowerCase();

  const rules: [RegExp, Sector][] = [
    [/\b(ml|machine learning|ai|artificial intelligence|nlp|computer vision|deep learning|llm|transformer)\b/, 'ai_ml'],
    [/\b(quant|quantitative|trading|finance|alpha|market making|hedge fund)\b/, 'quant_finance'],
    [/\b(product manager|associate product|apm|product management|product design)\b/, 'product'],
    [/\b(consult|strategy|advisory|management consult)\b/, 'consulting'],
    [/\b(founder|chief of staff|coo|growth|venture)\b/, 'founders_office'],
    [/\b(frontend|front-end|react|vue|angular|ui engineer|css)\b/, 'frontend'],
    [/\b(backend|back-end|server|api|infrastructure|golang|rust)\b/, 'backend'],
    [/\b(full.?stack|fullstack)\b/, 'fullstack'],
    [/\b(devops|sre|site reliability|platform eng|kubernetes|terraform|cloud)\b/, 'devops'],
    [/\b(data engineer|data pipeline|etl|spark|kafka|analytics engineer)\b/, 'data_engineering'],
    [/\b(security|cybersecurity|pentest|infosec|vulnerability|threat)\b/, 'cybersecurity'],
  ];

  for (const [pattern, sector] of rules) {
    if (pattern.test(text)) return sector;
  }

  return 'other';
}

/**
 * Full normalization pipeline
 */
export function normalizeAndDeduplicate(jobs: Job[]): Job[] {
  return sortByRecency(deduplicateJobs(jobs));
}
