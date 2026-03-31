import { type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { MOCK_JOBS } from '@/lib/mock-data';
import type { Sector, SourcePlatform, JobsResponse } from '@/types';

export const dynamic = 'force-dynamic';

// Internships are stored in the `jobs` table (internships + new grad can coexist later).
// This route is a semantic alias for the feed.
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '12', 10);
  const sector = searchParams.get('sector') as Sector | null;
  const source = searchParams.get('source') as SourcePlatform | null;
  const search = searchParams.get('search') || '';

  const supabase = await createClient();

  let query = supabase
    .from('jobs')
    .select('*', { count: 'exact' })
    .eq('is_hidden', false)
    .order('created_at', { ascending: false });

  if (sector) {
    const sectors = sector.split(',') as Sector[];
    query = query.in('sector', sectors);
  }

  if (source) {
    const sources = source.split(',') as SourcePlatform[];
    query = query.in('source', sources);
  }

  if (search) {
    query = query.or(
      `title.ilike.%${search}%,company.ilike.%${search}%,description.ilike.%${search}%`
    );
  }

  const start = (page - 1) * limit;
  query = query.range(start, start + limit - 1);

  const { data: jobs, count, error } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const total = count ?? 0;

  // If the DB is empty (common in fresh setups), fall back to mock data in development
  // so the UI shows opportunities without requiring a seeded Supabase table.
  if (total === 0 && process.env.NODE_ENV !== 'production') {
    let filtered = MOCK_JOBS.filter((j) => !j.is_hidden);

    if (sector) {
      const sectors = sector.split(',') as Sector[];
      filtered = filtered.filter((j) => sectors.includes(j.sector));
    }

    if (source) {
      const sources = source.split(',') as SourcePlatform[];
      filtered = filtered.filter((j) => sources.includes(j.source));
    }

    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter((j) =>
        [j.title, j.company, j.description ?? ''].some((v) =>
          v.toLowerCase().includes(s)
        )
      );
    }

    const start = (page - 1) * limit;
    const paged = filtered.slice(start, start + limit);

    const mockResponse: JobsResponse = {
      jobs: paged,
      total: filtered.length,
      page,
      limit,
      hasMore: start + limit < filtered.length,
    };

    return Response.json(mockResponse);
  }

  const response: JobsResponse = {
    jobs: jobs ?? [],
    total,
    page,
    limit,
    hasMore: start + limit < total,
  };

  return Response.json(response);
}

