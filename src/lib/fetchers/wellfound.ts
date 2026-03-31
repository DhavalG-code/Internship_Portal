// Wellfound (formerly AngelList Talent) Fetcher
// Wellfound doesn't have a public JSON API, so we provide curated search links
// that open directly into filtered Wellfound searches for startup internships.
//
// This fetcher creates "gateway" job cards that link users to live Wellfound
// searches, filtered by role type and domain.

import type { Job, Sector } from '@/types';

// Pre-built Wellfound search URLs for startup internships
const WELLFOUND_SEARCHES: Array<{
  keyword: string;
  sector: Sector;
  searchUrl: string;
}> = [
  {
    keyword: 'Software Engineering Intern',
    sector: 'backend',
    searchUrl:
      'https://wellfound.com/jobs?role=engineering&commitment=intern&query=software+engineer+intern',
  },
  {
    keyword: 'AI / Machine Learning Intern',
    sector: 'ai_ml',
    searchUrl:
      'https://wellfound.com/jobs?role=engineering&commitment=intern&query=machine+learning+intern',
  },
  {
    keyword: 'Frontend Developer Intern',
    sector: 'frontend',
    searchUrl:
      'https://wellfound.com/jobs?role=engineering&commitment=intern&query=frontend+intern',
  },
  {
    keyword: 'Product Management Intern',
    sector: 'product',
    searchUrl:
      'https://wellfound.com/jobs?role=product_manager&commitment=intern&query=product+management+intern',
  },
  {
    keyword: 'Data Engineering Intern',
    sector: 'data_engineering',
    searchUrl:
      'https://wellfound.com/jobs?role=engineering&commitment=intern&query=data+engineering+intern',
  },
  {
    keyword: 'DevOps / Infra Intern',
    sector: 'devops',
    searchUrl:
      'https://wellfound.com/jobs?role=engineering&commitment=intern&query=devops+intern',
  },
  {
    keyword: "Founder's Office Intern",
    sector: 'founders_office',
    searchUrl:
      'https://wellfound.com/jobs?commitment=intern&query=founder+office+intern',
  },
  {
    keyword: 'Full Stack Intern',
    sector: 'fullstack',
    searchUrl:
      'https://wellfound.com/jobs?role=engineering&commitment=intern&query=full+stack+intern',
  },
];

export async function fetchWellfoundJobs(): Promise<Job[]> {
  const now = new Date().toISOString();

  // Wellfound doesn't expose a public API we can scrape server-side
  // without being blocked. Instead we generate high-quality gateway
  // cards that open pre-filtered Wellfound searches.
  const jobs: Job[] = WELLFOUND_SEARCHES.map((search, i) => ({
    id: `wf-search-${i}`,
    external_id: `wf-search-${search.sector}`,
    title: `${search.keyword} — Wellfound Startups`,
    company: 'Wellfound (AngelList)',
    company_logo: null,
    sector: search.sector,
    location: null,
    is_remote: false,
    stipend: null,
    description: `Browse hundreds of startup internships on Wellfound for "${search.keyword}". Wellfound is the #1 platform for startup jobs.`,
    apply_url: search.searchUrl,
    source: 'wellfound' as const,
    source_url: 'https://wellfound.com/jobs',
    tags: ['startup', 'wellfound', 'search-link'],
    report_count: 0,
    is_hidden: false,
    posted_at: now,
    fetched_at: now,
    created_at: now,
  }));

  return jobs;
}
