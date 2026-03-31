import { type NextRequest } from 'next/server';
import { runIngestion } from '@/lib/ingestion/engine';

export const dynamic = 'force-dynamic';

// Vercel cron sends GET requests; manual triggers can use POST
export async function GET(request: NextRequest) {
  return handleIngestion(request);
}

export async function POST(request: NextRequest) {
  return handleIngestion(request);
}

async function handleIngestion(request: NextRequest) {
  // ── Auth: verify CRON_SECRET ───────────────────────────────────────
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return Response.json(
        { error: 'Unauthorized. Provide a valid Bearer token.' },
        { status: 401 }
      );
    }
  }

  // ── Run ingestion with timeout protection ──────────────────────────
  // Vercel functions have a 60s limit; we cap at 50s to leave room
  const TIMEOUT_MS = 50_000;

  try {
    const result = await Promise.race([
      runIngestion(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Ingestion timed out after 50s')), TIMEOUT_MS)
      ),
    ]);

    return Response.json(result, {
      status: result.success ? 200 : 207, // 207 Multi-Status for partial
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Cron/Ingest] Fatal error:', message);

    return Response.json(
      {
        success: false,
        status: 'failed',
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
