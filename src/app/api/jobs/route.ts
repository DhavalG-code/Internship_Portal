import { type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Sector, SourcePlatform, JobsResponse } from '@/types';

export const dynamic = 'force-dynamic';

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
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  const total = count ?? 0;

  const response: JobsResponse = {
    jobs: jobs ?? [],
    total,
    page,
    limit,
    hasMore: start + limit < total,
  };

  return Response.json(response);
}
