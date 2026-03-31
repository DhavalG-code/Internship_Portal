import type { Sector } from '@/types';

export type StartupAts =
  | { type: 'greenhouse'; company: string; boardToken: string; sector?: Sector; tags?: string[] }
  | { type: 'lever'; company: string; leverHandle: string; sector?: Sector; tags?: string[] };

// ---------------------------------------------------------------------------
// Curated list of high-quality startups with public job boards.
// The `/api/startups` route automatically fetches internships from each.
//
// ✅  Only add startups that:
//     1. Have a public Greenhouse or Lever board
//     2. Are known for quality engineering / product / ML work
//     3. Sometimes post intern / new-grad / early-career roles
// ---------------------------------------------------------------------------

export const STARTUP_ATS_BOARDS: StartupAts[] = [
  // ─── AI / ML ─────────────────────────────────────────────────────────
  { type: 'greenhouse', company: 'Scale AI',        boardToken: 'scaleai',       sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'greenhouse', company: 'Anthropic',       boardToken: 'anthropic',     sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'greenhouse', company: 'Cohere',          boardToken: 'cohere',        sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'greenhouse', company: 'Mistral AI',      boardToken: 'mistral',       sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'greenhouse', company: 'Adept AI',        boardToken: 'adeptailabs',   sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'greenhouse', company: 'Stability AI',    boardToken: 'stabilityai',   sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'greenhouse', company: 'Replit',           boardToken: 'replit',        sector: 'ai_ml',           tags: ['startup', 'ai', 'devtools'] },
  { type: 'lever',      company: 'Hugging Face',    leverHandle: 'huggingface',  sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'lever',      company: 'Weights & Biases', leverHandle: 'wandb',       sector: 'ai_ml',           tags: ['startup', 'ai', 'devtools'] },
  { type: 'lever',      company: 'Labelbox',        leverHandle: 'labelbox',     sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'lever',      company: 'Deepgram',        leverHandle: 'deepgram',     sector: 'ai_ml',           tags: ['startup', 'ai'] },
  { type: 'lever',      company: 'Anyscale',        leverHandle: 'anyscale',     sector: 'ai_ml',           tags: ['startup', 'ai', 'infra'] },

  // ─── Fintech ─────────────────────────────────────────────────────────
  { type: 'greenhouse', company: 'Ramp',            boardToken: 'ramp',          sector: 'product',         tags: ['startup', 'fintech'] },
  { type: 'greenhouse', company: 'Brex',            boardToken: 'brex',          sector: 'fullstack',       tags: ['startup', 'fintech'] },
  { type: 'greenhouse', company: 'Plaid',           boardToken: 'plaid',         sector: 'backend',         tags: ['startup', 'fintech'] },
  { type: 'greenhouse', company: 'Coinbase',        boardToken: 'coinbase',      sector: 'backend',         tags: ['startup', 'fintech', 'crypto'] },
  { type: 'greenhouse', company: 'Mercury',         boardToken: 'mercury',       sector: 'fullstack',       tags: ['startup', 'fintech'] },
  { type: 'lever',      company: 'Faire',           leverHandle: 'faire',        sector: 'fullstack',       tags: ['startup', 'fintech'] },
  { type: 'lever',      company: 'Ironclad',        leverHandle: 'ironclad',     sector: 'product',         tags: ['startup', 'fintech'] },

  // ─── Dev Tools / Infra ───────────────────────────────────────────────
  { type: 'greenhouse', company: 'Vercel',          boardToken: 'vercel',        sector: 'fullstack',       tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'Notion',          boardToken: 'notion',        sector: 'product',         tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'Figma',           boardToken: 'figma',         sector: 'product',         tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'Rippling',        boardToken: 'rippling',      sector: 'product',         tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'Retool',          boardToken: 'retool',        sector: 'fullstack',       tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'Supabase',        boardToken: 'supabase',      sector: 'backend',         tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'PlanetScale',     boardToken: 'planetscale',   sector: 'backend',         tags: ['startup', 'devtools'] },
  { type: 'greenhouse', company: 'Linear',          boardToken: 'linear',        sector: 'product',         tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'PostHog',         leverHandle: 'posthog',      sector: 'product',         tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Netlify',         leverHandle: 'netlify',      sector: 'devops',          tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Airtable',        leverHandle: 'airtable',     sector: 'product',         tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'dbt Labs',        leverHandle: 'dbt-labs',     sector: 'data_engineering', tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Airbyte',         leverHandle: 'airbyte',      sector: 'data_engineering', tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Webflow',         leverHandle: 'webflow',      sector: 'frontend',        tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Railway',         leverHandle: 'railway',      sector: 'devops',          tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Temporal',        leverHandle: 'temporal',     sector: 'backend',         tags: ['startup', 'devtools'] },

  // ─── Security / Cyber ────────────────────────────────────────────────
  { type: 'greenhouse', company: 'Wiz',             boardToken: 'wiz',           sector: 'cybersecurity',   tags: ['startup', 'security'] },
  { type: 'greenhouse', company: '1Password',       boardToken: '1password',     sector: 'cybersecurity',   tags: ['startup', 'security'] },
  { type: 'lever',      company: 'Snyk',            leverHandle: 'snyk',         sector: 'cybersecurity',   tags: ['startup', 'security'] },
  { type: 'lever',      company: 'Verkada',         leverHandle: 'verkada',      sector: 'cybersecurity',   tags: ['startup', 'security'] },

  // ─── Data & Analytics ────────────────────────────────────────────────
  { type: 'greenhouse', company: 'Databricks',      boardToken: 'databricks',    sector: 'data_engineering', tags: ['startup', 'data'] },
  { type: 'greenhouse', company: 'Fivetran',        boardToken: 'fivetran',      sector: 'data_engineering', tags: ['startup', 'data'] },
  { type: 'greenhouse', company: 'Hex',             boardToken: 'hex',           sector: 'data_engineering', tags: ['startup', 'data'] },
  { type: 'greenhouse', company: 'Monte Carlo',     boardToken: 'montecarlodata', sector: 'data_engineering', tags: ['startup', 'data'] },
  { type: 'lever',      company: 'Census',          leverHandle: 'census',       sector: 'data_engineering', tags: ['startup', 'data'] },

  // ─── Health / Biotech ────────────────────────────────────────────────
  { type: 'greenhouse', company: 'Nuvance Health',  boardToken: 'nuvancehealth', sector: 'other',           tags: ['startup', 'health'] },
  { type: 'lever',      company: 'Ro',              leverHandle: 'ro',           sector: 'fullstack',       tags: ['startup', 'health'] },
  { type: 'lever',      company: 'Color Health',    leverHandle: 'color',        sector: 'fullstack',       tags: ['startup', 'health'] },

  // ─── Commerce / Consumer ─────────────────────────────────────────────
  { type: 'greenhouse', company: 'Discord',         boardToken: 'discord',       sector: 'backend',         tags: ['startup', 'consumer'] },
  { type: 'greenhouse', company: 'Duolingo',        boardToken: 'duolingo',      sector: 'product',         tags: ['startup', 'consumer'] },
  { type: 'greenhouse', company: 'Notion',          boardToken: 'notion',        sector: 'product',         tags: ['startup', 'consumer'] },
  { type: 'lever',      company: 'Navan',           leverHandle: 'navan',        sector: 'product',         tags: ['startup', 'consumer'] },
  { type: 'lever',      company: 'Samsara',         leverHandle: 'samsara',      sector: 'fullstack',       tags: ['startup', 'iot'] },

  // ─── Defense / Gov-Tech ──────────────────────────────────────────────
  { type: 'lever',      company: 'Anduril',         leverHandle: 'anduril',      sector: 'backend',         tags: ['startup', 'defense'] },
  { type: 'greenhouse', company: 'Palantir',        boardToken: 'palantir',      sector: 'backend',         tags: ['startup', 'defense'] },
  { type: 'greenhouse', company: 'SpaceX',          boardToken: 'spacex',        sector: 'backend',         tags: ['startup', 'aerospace'] },
  { type: 'greenhouse', company: 'Shield AI',       boardToken: 'shieldai',      sector: 'ai_ml',           tags: ['startup', 'defense'] },

  // ─── Cloud / Infra ───────────────────────────────────────────────────
  { type: 'lever',      company: 'HashiCorp',       leverHandle: 'hashicorp',    sector: 'devops',          tags: ['startup', 'cloud'] },
  { type: 'greenhouse', company: 'Fly.io',          boardToken: 'flyio',         sector: 'devops',          tags: ['startup', 'cloud'] },
  { type: 'greenhouse', company: 'Render',          boardToken: 'render',        sector: 'devops',          tags: ['startup', 'cloud'] },
  { type: 'lever',      company: 'Modal',           leverHandle: 'modal',        sector: 'ai_ml',           tags: ['startup', 'cloud', 'ai'] },

  // ─── Robotics / Hardware ─────────────────────────────────────────────
  { type: 'greenhouse', company: 'Figure AI',       boardToken: 'figureai',      sector: 'ai_ml',           tags: ['startup', 'robotics'] },
  { type: 'greenhouse', company: 'Zipline',         boardToken: 'zipline',       sector: 'backend',         tags: ['startup', 'robotics'] },
  { type: 'lever',      company: 'Skydio',          leverHandle: 'skydio',       sector: 'backend',         tags: ['startup', 'robotics'] },

  // ─── More Emerging Startups ──────────────────────────────────────────
  { type: 'greenhouse', company: 'Loom',            boardToken: 'loom',          sector: 'product',         tags: ['startup'] },
  { type: 'greenhouse', company: 'Deel',            boardToken: 'deel',          sector: 'fullstack',       tags: ['startup'] },
  { type: 'greenhouse', company: 'Gusto',           boardToken: 'gusto',         sector: 'fullstack',       tags: ['startup'] },
  { type: 'greenhouse', company: 'Astra',           boardToken: 'aaborea',       sector: 'backend',         tags: ['startup', 'aerospace'] },
  { type: 'lever',      company: 'Sourcegraph',     leverHandle: 'sourcegraph',  sector: 'backend',         tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Grafana Labs',    leverHandle: 'grafanalabs',  sector: 'devops',          tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'LaunchDarkly',    leverHandle: 'launchdarkly', sector: 'backend',         tags: ['startup', 'devtools'] },
  { type: 'lever',      company: 'Cockroach Labs',  leverHandle: 'cockroach-labs', sector: 'backend',       tags: ['startup', 'devtools'] },
];
