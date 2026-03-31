// HackerNews "Who Is Hiring" Fetcher via Algolia API
// Step 1: Find latest thread via search
// Step 2: Fetch comments (job posts) from thread

import type { Job, Sector } from '@/types';

const FETCH_TIMEOUT_MS = 20_000;

interface AlgoliaSearchResult {
  hits: Array<{
    objectID: string;
    title: string;
    created_at: string;
  }>;
}

interface AlgoliaItem {
  id: number;
  title: string;
  children: Array<{
    id: number;
    text: string;
    author: string;
    created_at: string;
  }>;
}

function parseHNComment(text: string): { company: string; title: string; location: string; remote: boolean } | null {
  if (!text || text.length < 20) return null;

  // HN posts typically start with "Company | Role | Location"
  const cleanText = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();

  const pipeMatch = cleanText.match(/^([^|]+)\|([^|]+)\|?(.*)$/);
  if (pipeMatch) {
    return {
      company: pipeMatch[1].trim(),
      title: pipeMatch[2].trim(),
      location: pipeMatch[3]?.trim() || '',
      remote: /remote/i.test(cleanText),
    };
  }

  // Fallback: first line is company, extract what we can
  const lines = cleanText.split('\n').filter(Boolean);
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    return {
      company: firstLine.slice(0, 50),
      title: 'Engineering Role (see description)',
      location: '',
      remote: /remote/i.test(cleanText),
    };
  }

  return null;
}

function classifySector(text: string): Sector {
  const lower = text.toLowerCase();
  if (/\b(ml|machine learning|ai|artificial intelligence|nlp|computer vision|deep learning|llm|gpt)\b/.test(lower)) return 'ai_ml';
  if (/\b(quant|trading|finance|alpha|hedge fund)\b/.test(lower)) return 'quant_finance';
  if (/\b(product manager|apm|product management)\b/.test(lower)) return 'product';
  if (/\b(consulting|strategy|advisory)\b/.test(lower)) return 'consulting';
  if (/\b(founder|chief of staff|coo)\b/.test(lower)) return 'founders_office';
  if (/\b(frontend|front-end|react|vue|angular|ui engineer)\b/.test(lower)) return 'frontend';
  if (/\b(backend|back-end|server|api|infrastructure|distributed)\b/.test(lower)) return 'backend';
  if (/\b(full.?stack|fullstack)\b/.test(lower)) return 'fullstack';
  if (/\b(devops|sre|platform eng|kubernetes|terraform)\b/.test(lower)) return 'devops';
  if (/\b(data engineer|data pipeline|etl|spark|kafka)\b/.test(lower)) return 'data_engineering';
  if (/\b(security|cybersecurity|pentest|infosec)\b/.test(lower)) return 'cybersecurity';
  return 'other';
}

export async function fetchHackerNewsJobs(): Promise<Job[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    // Step 1: Find latest "Who is Hiring" thread
    const searchRes = await fetch(
      'https://hn.algolia.com/api/v1/search?query=%22Ask%20HN%3A%20Who%20is%20hiring%22&tags=story,author_whoishiring&hitsPerPage=1',
      { signal: controller.signal, cache: 'no-store' }
    );

    if (!searchRes.ok) {
      clearTimeout(timeout);
      return [];
    }

    const searchData: AlgoliaSearchResult = await searchRes.json();
    if (!searchData.hits.length) {
      clearTimeout(timeout);
      return [];
    }

    const threadId = searchData.hits[0].objectID;

    // Step 2: Fetch comments
    const itemRes = await fetch(
      `https://hn.algolia.com/api/v1/items/${threadId}`,
      { signal: controller.signal, cache: 'no-store' }
    );

    clearTimeout(timeout);

    if (!itemRes.ok) return [];

    const item: AlgoliaItem = await itemRes.json();
    const comments = item.children || [];

    const jobs: Job[] = [];

    for (const comment of comments.slice(0, 100)) {
      // Only process top-level comments (job posts)
      if (!comment.text) continue;

      // Skip intern-specific filter for HN (most are full-time, but we include all for discovery)
      const parsed = parseHNComment(comment.text);
      if (!parsed) continue;

      const cleanDescription = comment.text
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 500);

      jobs.push({
        id: `hn-${comment.id}`,
        external_id: `hn-${comment.id}`,
        title: parsed.title,
        company: parsed.company,
        company_logo: null,
        sector: classifySector(cleanDescription),
        location: parsed.location || null,
        is_remote: parsed.remote,
        stipend: null,
        description: cleanDescription,
        apply_url: `https://news.ycombinator.com/item?id=${comment.id}`,
        source: 'hackernews',
        source_url: `https://news.ycombinator.com/item?id=${threadId}`,
        tags: ['yc-thread'],
        report_count: 0,
        is_hidden: false,
        posted_at: comment.created_at,
        fetched_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });
    }

    return jobs;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      console.error(`[HackerNews] Timeout (>${FETCH_TIMEOUT_MS}ms)`);
    } else {
      console.error('[HackerNews] Failed to fetch:', err);
    }
    return [];
  }
}
