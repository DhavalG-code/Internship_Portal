export type Sector =
  | 'ai_ml'
  | 'quant_finance'
  | 'product'
  | 'consulting'
  | 'founders_office'
  | 'frontend'
  | 'backend'
  | 'fullstack'
  | 'devops'
  | 'data_engineering'
  | 'cybersecurity'
  | 'other';

export type SourcePlatform =
  | 'greenhouse'
  | 'lever'
  | 'hackernews'
  | 'linkedin'
  | 'wellfound'
  | 'manual';

export interface Job {
  id: string;
  external_id: string | null;
  title: string;
  company: string;
  company_logo: string | null;
  sector: Sector;
  location: string | null;
  is_remote: boolean;
  stipend: string | null;
  description: string | null;
  apply_url: string;
  source: SourcePlatform;
  source_url: string | null;
  tags: string[];
  report_count: number;
  is_hidden: boolean;
  posted_at: string | null;
  fetched_at: string;
  created_at: string;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface FilterState {
  sectors: Sector[];
  sources: SourcePlatform[];
  search: string;
}

export const SECTOR_LABELS: Record<Sector, string> = {
  ai_ml: 'AI / ML',
  quant_finance: 'Quant Finance',
  product: 'Product',
  consulting: 'Consulting',
  founders_office: "Founder's Office",
  frontend: 'Frontend',
  backend: 'Backend',
  fullstack: 'Full Stack',
  devops: 'DevOps',
  data_engineering: 'Data Engineering',
  cybersecurity: 'Cybersecurity',
  other: 'Other',
};

export const SECTOR_COLORS: Record<Sector, string> = {
  ai_ml: '#8b5cf6',
  quant_finance: '#06b6d4',
  product: '#f59e0b',
  consulting: '#10b981',
  founders_office: '#ec4899',
  frontend: '#3b82f6',
  backend: '#6366f1',
  fullstack: '#8b5cf6',
  devops: '#f97316',
  data_engineering: '#14b8a6',
  cybersecurity: '#ef4444',
  other: '#6b7280',
};

export const SOURCE_LABELS: Record<SourcePlatform, string> = {
  greenhouse: 'Greenhouse',
  lever: 'Lever',
  hackernews: 'HackerNews',
  linkedin: 'LinkedIn',
  wellfound: 'Wellfound',
  manual: 'Manual',
};

export const SOURCE_COLORS: Record<SourcePlatform, string> = {
  greenhouse: '#2ea44f',
  lever: '#4c8bf5',
  hackernews: '#ff6600',
  linkedin: '#0a66c2',
  wellfound: '#d64f49',
  manual: '#6b7280',
};
