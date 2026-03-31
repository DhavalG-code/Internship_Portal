import { type NextRequest } from 'next/server';
import type { Job, JobsResponse, Sector, SourcePlatform } from '@/types';
import { STARTUP_ATS_BOARDS, type StartupAts } from '@/lib/startups/startupBoards';

export const dynamic = 'force-dynamic';

const DEFAULT_SECTOR: Sector = 'other';

function nowIso() {
  return new Date().toISOString();
}

function isInternish(title: string) {
  // Avoid matching "intern" inside words like "international"
  return /\b(intern|internship)\b/i.test(title) || /(university|graduate|new grad|early talent)/i.test(title);
}

function detectRemote(text: string | null | undefined) {
  if (!text) return false;
  return /\bremote\b/i.test(text);
}

function normalizeJob(partial: Partial<Job> & Pick<Job, 'id' | 'title' | 'company' | 'apply_url' | 'source'>): Job {
  const ts = nowIso();
  return {
    id: partial.id,
    external_id: partial.external_id ?? null,
    title: partial.title,
    company: partial.company,
    company_logo: partial.company_logo ?? null,
    sector: partial.sector ?? DEFAULT_SECTOR,
    location: partial.location ?? null,
    is_remote: partial.is_remote ?? detectRemote(partial.location),
    stipend: partial.stipend ?? null,
    description: partial.description ?? null,
    apply_url: partial.apply_url,
    source: partial.source,
    source_url: partial.source_url ?? null,
    tags: partial.tags ?? [],
    report_count: 0,
    is_hidden: false,
    posted_at: partial.posted_at ?? ts,
    fetched_at: ts,
    created_at: ts,
  };
}

async function fetchGreenhouse(boardToken: string) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardToken)}/jobs?content=true`;
  const res = await fetch(url, {
    // keep it snappy; if one source is slow, we still return other sources
    signal: AbortSignal.timeout(7000),
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Greenhouse ${boardToken} failed: ${res.status}`);
  return (await res.json()) as { jobs?: Array<{ id: number; title: string; absolute_url?: string; location?: { name?: string } }> };
}

async function fetchLever(leverHandle: string) {
  const url = `https://api.lever.co/v0/postings/${encodeURIComponent(leverHandle)}?mode=json`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(7000),
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Lever ${leverHandle} failed: ${res.status}`);
  return (await res.json()) as Array<{
    id?: string;
    text?: string;
    hostedUrl?: string;
    categories?: { location?: string };
  }>;
}

async function fetchLatestHnWhoIsHiringUrl() {
  // Algolia API is unauthenticated and stable for simple search.
  const q = encodeURIComponent('Ask HN: Who is hiring?');
  const url = `https://hn.algolia.com/api/v1/search_by_date?query=${q}&tags=story&hitsPerPage=1`;
  const res = await fetch(url, { signal: AbortSignal.timeout(7000), headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`HN search failed: ${res.status}`);
  const data = (await res.json()) as { hits?: Array<{ objectID?: string; title?: string }> };
  const objectID = data.hits?.[0]?.objectID;
  if (!objectID) return null;
  return `https://news.ycombinator.com/item?id=${encodeURIComponent(objectID)}`;
}

function boardLink(board: StartupAts) {
  return board.type === 'greenhouse'
    ? `https://boards.greenhouse.io/${board.boardToken}`
    : `https://jobs.lever.co/${board.leverHandle}`;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const limit = Math.min(parseInt(searchParams.get('limit') || '40', 10), 100);
  const search = (searchParams.get('search') || '').trim().toLowerCase();

  const sourceResults = await Promise.allSettled(
    STARTUP_ATS_BOARDS.map(async (board) => {
      if (board.type === 'greenhouse') {
        const data = await fetchGreenhouse(board.boardToken);
        const jobs = (data.jobs ?? [])
          .filter((j) => (j?.title ? isInternish(j.title) : false))
          .map((j) => ({
            id: `greenhouse:${board.boardToken}:${j.id}`,
            external_id: String(j.id),
            title: j.title,
            company: board.company,
            sector: board.sector ?? DEFAULT_SECTOR,
            location: j.location?.name ?? null,
            is_remote: detectRemote(j.location?.name),
            description: `Greenhouse posting · ${board.company}`,
            apply_url: j.absolute_url || boardLink(board),
            source: 'greenhouse' as SourcePlatform,
            source_url: boardLink(board),
            tags: [...(board.tags ?? []), 'startup'],
            posted_at: nowIso(),
          }));
        return jobs;
      }

      const data = await fetchLever(board.leverHandle);
      const jobs = (data ?? [])
        .filter((j) => (j?.text ? isInternish(j.text) : false))
        .map((j) => ({
          id: `lever:${board.leverHandle}:${j.id ?? j.hostedUrl ?? j.text ?? 'unknown'}`,
          external_id: j.id ?? null,
          title: j.text ?? `${board.company} roles`,
          company: board.company,
          sector: board.sector ?? DEFAULT_SECTOR,
          location: j.categories?.location ?? null,
          is_remote: detectRemote(j.categories?.location),
          description: `Lever posting · ${board.company}`,
          apply_url: j.hostedUrl || boardLink(board),
          source: 'lever' as SourcePlatform,
          source_url: boardLink(board),
          tags: [...(board.tags ?? []), 'startup'],
          posted_at: nowIso(),
        }));
      return jobs;
    })
  );

  let jobs: Job[] = [];
  for (const r of sourceResults) {
    if (r.status === 'fulfilled') {
      jobs.push(...r.value.map((j) => normalizeJob(j)));
    }
  }

  // Hacker News: always provide a working "Who is hiring" link.
  try {
    const hnUrl = await fetchLatestHnWhoIsHiringUrl();
    if (hnUrl) {
      jobs.unshift(
        normalizeJob({
          id: `hackernews:whoishiring:${hnUrl}`,
          title: 'Ask HN: Who is hiring? (latest)',
          company: 'Hacker News',
          description: 'Monthly hiring thread. Great for startups; search within for “intern”, “new grad”, “remote”, etc.',
          apply_url: hnUrl,
          source: 'hackernews',
          source_url: hnUrl,
          sector: 'other',
          tags: ['startup', 'hiring-thread'],
          posted_at: nowIso(),
        })
      );
    }
  } catch {
    // Non-fatal: we still return ATS jobs.
  }

  // LinkedIn: provide a working search link (LinkedIn does not offer a stable unauthenticated jobs API).
  const linkedInSearchUrl =
    'https://www.linkedin.com/jobs/search/?keywords=' +
    encodeURIComponent(search ? `${search} internship startup` : 'internship startup');
  jobs.unshift(
    normalizeJob({
      id: `linkedin:search:${search || 'internship-startup'}`,
      title: 'LinkedIn: search startup internships',
      company: 'LinkedIn',
      description: 'Opens a LinkedIn job search for startup internships (filters available after opening).',
      apply_url: linkedInSearchUrl,
      source: 'linkedin',
      source_url: linkedInSearchUrl,
      sector: 'other',
      tags: ['startup', 'search'],
      posted_at: nowIso(),
    })
  );

  // Wellfound (AngelList): curated search links for startup internships by sector
  const wellfoundSearches: Array<{ label: string; sector: Sector; query: string }> = [
    { label: 'Software Engineering', sector: 'backend', query: 'software+engineer+intern' },
    { label: 'AI / ML',             sector: 'ai_ml',   query: 'machine+learning+intern' },
    { label: 'Product Management',   sector: 'product', query: 'product+management+intern' },
    { label: 'Full Stack',           sector: 'fullstack', query: 'full+stack+intern' },
    { label: "Founder's Office",     sector: 'founders_office', query: 'founder+office+intern' },
  ];

  for (const wf of wellfoundSearches) {
    const wfUrl = `https://wellfound.com/jobs?commitment=intern&query=${wf.query}`;
    jobs.push(
      normalizeJob({
        id: `wellfound:search:${wf.sector}`,
        title: `${wf.label} Intern — Wellfound Startups`,
        company: 'Wellfound (AngelList)',
        description: `Browse hundreds of startup ${wf.label.toLowerCase()} internships on Wellfound, the #1 startup job platform.`,
        apply_url: wfUrl,
        source: 'wellfound' as SourcePlatform,
        source_url: 'https://wellfound.com/jobs',
        sector: wf.sector,
        tags: ['startup', 'wellfound', 'search-link'],
        posted_at: nowIso(),
      })
    );
  }

  if (search) {
    jobs = jobs.filter((j) => {
      const hay = `${j.title} ${j.company} ${j.description ?? ''}`.toLowerCase();
      return hay.includes(search);
    });
  }

  // De-dupe by apply_url (common if the same job is seen multiple times)
  const seen = new Set<string>();
  jobs = jobs.filter((j) => {
    const key = j.apply_url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const response: JobsResponse = {
    jobs: jobs.slice(0, limit),
    total: jobs.length,
    page: 1,
    limit,
    hasMore: jobs.length > limit,
  };

  return Response.json(response);
}

