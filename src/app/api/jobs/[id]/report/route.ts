import { type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabase = await createClient();

  // Get the authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json(
      { error: 'You must be logged in to report a job.' },
      { status: 401 }
    );
  }

  // Insert the report — the DB trigger handles report_count and is_hidden
  const { error } = await supabase.from('job_reports').insert({
    job_id: id,
    user_id: user.id,
    reason: 'dead_link',
  });

  if (error) {
    // Unique constraint violation means they already reported
    if (error.code === '23505') {
      return Response.json(
        { success: false, message: 'You have already reported this listing.' },
        { status: 409 }
      );
    }
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return Response.json({
    success: true,
    message: `Job ${id} reported. Listings with 3+ reports are auto-hidden.`,
    job_id: id,
  });
}
