// LinkedIn Jobs Fetcher via RapidAPI
// Requires RAPIDAPI_KEY environment variable
// Gracefully degrades if key is not set

import type { Job, Sector } from '@/types';

const RAPIDAPI_HOST = 'linkedin-jobs-search.p.rapidapi.com';
const FETCH_TIMEOUT_MS = 15_000;

// Search keywords for each sector
const SEARCH_QUERIES = [
  { keyword: 'AI ML intern', sector: 'ai_ml' as Sector },
  { keyword: 'quantitative trading intern', sector: 'quant_finance' as Sector },
  { keyword: 'product management intern', sector: 'product' as Sector },
  { keyword: 'software engineering intern', sector: 'backend' as Sector },
  { keyword: 'frontend developer intern', sector: 'frontend' as Sector },
];

interface LinkedInJob {
  id: string;
  title: string;
  company_name: string;
  company_url: string;
  job_url: string;
  location: string;
  posted_date: string;
  description: string;
}

export async function fetchLinkedInJobs(): Promise<Job[]> {
  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    console.warn('[LinkedIn] RAPIDAPI_KEY not set — skipping LinkedIn job fetch.');
    return [];
  }

  const allJobs: Job[] = [];

  for (const query of SEARCH_QUERIES) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

      const res = await fetch(`https://${RAPIDAPI_HOST}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': apiKey,
          'X-RapidAPI-Host': RAPIDAPI_HOST,
        },
        body: JSON.stringify({
          search_terms: query.keyword,
          location: 'India',
          page: '1',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        console.error(`[LinkedIn] API returned ${res.status} for "${query.keyword}"`);
        continue;
      }

      const jobs: LinkedInJob[] = await res.json();

      for (const job of jobs.slice(0, 10)) {
        allJobs.push({
          id: `li-${job.id || Date.now()}`,
          external_id: `li-${job.id}`,
          title: job.title,
          company: job.company_name,
          company_logo: null,
          sector: query.sector,
          location: job.location || null,
          is_remote: /remote/i.test(job.location || ''),
          stipend: null,
          description: job.description?.slice(0, 300) || null,
          apply_url: job.job_url,
          source: 'linkedin',
          source_url: job.job_url,
          tags: [],
          report_count: 0,
          is_hidden: false,
          posted_at: job.posted_date || new Date().toISOString(),
          fetched_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        });
      }

      // Rate limit: wait 500ms between queries
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        console.error(`[LinkedIn] Timeout for "${query.keyword}" (>${FETCH_TIMEOUT_MS}ms)`);
      } else {
        console.error(`[LinkedIn] Failed to fetch "${query.keyword}":`, err);
      }
    }
  }

  return allJobs;
}
