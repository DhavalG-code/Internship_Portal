// Lever Public Postings API Fetcher
// Endpoint: https://api.lever.co/v0/postings/{company}?mode=json
// No authentication required

import type { Job, Sector } from '@/types';

// Curated list of elite companies and high-signal startups using Lever
const LEVER_COMPANIES = [
  // Big tech / unicorns
  'verkada',
  'anduril',
  'scale',
  'faire',
  'ironclad',
  'retool',
  'samsara',
  'navan',
  'airtable',
  'webflow',
  'hashicorp',
  'netlify',
  'dbt-labs',
  'airbyte',
  'snyk',
  // AI / ML startups
  'huggingface',
  'wandb',
  'labelbox',
  'deepgram',
  'anyscale',
  'modal',
  // Dev tools
  'posthog',
  'railway',
  'temporal',
  'sourcegraph',
  'grafanalabs',
  'launchdarkly',
  'cockroach-labs',
  // Health
  'ro',
  'color',
  // Robotics
  'skydio',
  // Consumer
  'coinbase',
];

const FETCH_TIMEOUT_MS = 15_000;

interface LeverPosting {
  id: string;
  text: string;
  categories: {
    commitment?: string;
    department?: string;
    location?: string;
    team?: string;
  };
  description: string;
  descriptionPlain?: string;
  hostedUrl: string;
  applyUrl: string;
  createdAt: number;
  workplaceType?: string;
}

function classifySector(title: string, department: string): Sector {
  const text = `${title} ${department}`.toLowerCase();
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

function isInternship(title: string, commitment?: string): boolean {
  if (commitment && /intern/i.test(commitment)) return true;
  return /\b(intern|internship|co-op|coop|apprentice|trainee|fellow)\b/i.test(title);
}

export async function fetchLeverJobs(): Promise<Job[]> {
  const allJobs: Job[] = [];

  for (const company of LEVER_COMPANIES) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

      const res = await fetch(
        `https://api.lever.co/v0/postings/${company}?mode=json`,
        { signal: controller.signal, cache: 'no-store' }
      );

      clearTimeout(timeout);

      if (!res.ok) continue;

      const postings: LeverPosting[] = await res.json();

      for (const posting of postings) {
        if (!isInternship(posting.text, posting.categories?.commitment)) continue;

        const department = posting.categories?.department || posting.categories?.team || '';
        const location = posting.categories?.location || '';

        allJobs.push({
          id: `lv-${company}-${posting.id}`,
          external_id: `lv-${posting.id}`,
          title: posting.text,
          company: company.charAt(0).toUpperCase() + company.slice(1),
          company_logo: null,
          sector: classifySector(posting.text, department),
          location: location || null,
          is_remote: posting.workplaceType === 'remote' || /remote/i.test(location),
          stipend: null,
          description: posting.descriptionPlain?.slice(0, 300) || null,
          apply_url: posting.applyUrl || posting.hostedUrl,
          source: 'lever',
          source_url: posting.hostedUrl,
          tags: [],
          report_count: 0,
          is_hidden: false,
          posted_at: new Date(posting.createdAt).toISOString(),
          fetched_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        console.error(`[Lever] Timeout fetching ${company} (>${FETCH_TIMEOUT_MS}ms)`);
      } else {
        console.error(`[Lever] Failed to fetch from ${company}:`, err);
      }
    }
  }

  return allJobs;
}
