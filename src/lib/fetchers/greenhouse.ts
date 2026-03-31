// Greenhouse Job Board API Fetcher
// Endpoint: https://boards-api.greenhouse.io/v1/boards/{token}/jobs
// No authentication required for public boards

import type { Job, Sector } from '@/types';

// Curated list of elite companies and high-signal startups with Greenhouse boards
const GREENHOUSE_BOARDS = [
  // Big tech / unicorns
  'openai',
  'stripe',
  'figma',
  'notion',
  'anthropic',
  'databricks',
  'scaleai',
  'discord',
  'vercel',
  'ramp',
  'brex',
  'plaid',
  'coinbase',
  'palantir',
  'duolingo',
  'robinhood',
  'reddit',
  'instacart',
  'doordash',
  'lyft',
  // AI / ML startups
  'cohere',
  'mistral',
  'adeptailabs',
  'stabilityai',
  'replit',
  'shieldai',
  'figureai',
  // Dev tools & infra
  'rippling',
  'retool',
  'supabase',
  'planetscale',
  'linear',
  'flyio',
  'render',
  'loom',
  // Fintech
  'mercury',
  'gusto',
  'deel',
  // Security
  'wiz',
  '1password',
  // Data
  'fivetran',
  'hex',
  'montecarlodata',
  // Defense / Aerospace
  'spacex',
  // Robotics
  'zipline',
];

const FETCH_TIMEOUT_MS = 15_000;

interface GreenhouseJob {
  id: number;
  title: string;
  location: { name: string };
  updated_at: string;
  absolute_url: string;
  metadata?: Array<{ name: string; value: string | string[] }>;
  departments?: Array<{ name: string }>;
}

function classifySector(title: string, departments: string[]): Sector {
  const text = `${title} ${departments.join(' ')}`.toLowerCase();
  if (/\b(ml|machine learning|ai|artificial intelligence|nlp|computer vision|deep learning)\b/.test(text)) return 'ai_ml';
  if (/\b(quant|trading|finance|alpha|risk)\b/.test(text)) return 'quant_finance';
  if (/\b(product manager|apm|product management|product design)\b/.test(text)) return 'product';
  if (/\b(consult|strategy|advisory)\b/.test(text)) return 'consulting';
  if (/\b(founder|chief of staff|coo|growth)\b/.test(text)) return 'founders_office';
  if (/\b(frontend|front-end|react|vue|angular|ui)\b/.test(text)) return 'frontend';
  if (/\b(backend|back-end|server|api|infrastructure|distributed)\b/.test(text)) return 'backend';
  if (/\b(full.?stack|fullstack)\b/.test(text)) return 'fullstack';
  if (/\b(devops|sre|platform|infrastructure|cloud)\b/.test(text)) return 'devops';
  if (/\b(data engineer|data pipeline|etl|analytics engineer)\b/.test(text)) return 'data_engineering';
  if (/\b(security|cybersecurity|pentest|vulnerability)\b/.test(text)) return 'cybersecurity';
  return 'other';
}

function isInternship(title: string): boolean {
  return /\b(intern|internship|co-op|coop|apprentice|trainee|fellow)\b/i.test(title);
}

export async function fetchGreenhouseJobs(): Promise<Job[]> {
  const allJobs: Job[] = [];

  for (const boardToken of GREENHOUSE_BOARDS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

      const res = await fetch(
        `https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs?content=true`,
        { signal: controller.signal, cache: 'no-store' }
      );

      clearTimeout(timeout);

      if (!res.ok) continue;

      const data = await res.json();
      const jobs: GreenhouseJob[] = data.jobs || [];

      for (const job of jobs) {
        if (!isInternship(job.title)) continue;

        const departments = job.departments?.map((d) => d.name) || [];

        allJobs.push({
          id: `gh-${boardToken}-${job.id}`,
          external_id: `gh-${job.id}`,
          title: job.title,
          company: boardToken.charAt(0).toUpperCase() + boardToken.slice(1),
          company_logo: null,
          sector: classifySector(job.title, departments),
          location: job.location?.name || null,
          is_remote: /remote/i.test(job.location?.name || ''),
          stipend: null,
          description: null,
          apply_url: job.absolute_url,
          source: 'greenhouse',
          source_url: `https://boards.greenhouse.io/${boardToken}`,
          tags: [],
          report_count: 0,
          is_hidden: false,
          posted_at: job.updated_at,
          fetched_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        console.error(`[Greenhouse] Timeout fetching ${boardToken} (>${FETCH_TIMEOUT_MS}ms)`);
      } else {
        console.error(`[Greenhouse] Failed to fetch from ${boardToken}:`, err);
      }
    }
  }

  return allJobs;
}
