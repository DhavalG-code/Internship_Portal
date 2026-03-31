-- =============================================
-- INGESTION RUNS LOGGING TABLE
-- Tracks each cron/ingestion execution for observability
-- Run this in Supabase SQL Editor
-- =============================================

-- Ingestion run log
CREATE TABLE IF NOT EXISTS ingestion_runs (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  started_at    TIMESTAMPTZ NOT NULL,
  completed_at  TIMESTAMPTZ NOT NULL,
  duration_ms   INT NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('success', 'partial', 'failed')),
  sources_summary JSONB DEFAULT '{}',
  total_fetched   INT DEFAULT 0,
  total_upserted  INT DEFAULT 0,
  total_errors    INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Index for querying recent runs
CREATE INDEX idx_ingestion_runs_created ON ingestion_runs (created_at DESC);

-- RLS for ingestion_runs
ALTER TABLE ingestion_runs ENABLE ROW LEVEL SECURITY;

-- Service role (used by cron) bypasses RLS automatically
-- Authenticated users can view ingestion history
CREATE POLICY "Authenticated users can view ingestion runs"
  ON ingestion_runs FOR SELECT
  TO authenticated
  USING (true);

-- =============================================
-- Allow service role to manage jobs
-- The service_role bypasses RLS by default in Supabase,
-- but we add explicit policies for anon/api if needed
-- =============================================

-- Allow the service role to insert jobs (service_role bypasses RLS automatically)
-- Add a policy for the anon role to also read all jobs (for unauthenticated feed access)
-- Uncomment the following if you want public read access:
-- CREATE POLICY "Public can view non-hidden jobs"
--   ON jobs FOR SELECT
--   TO anon
--   USING (NOT is_hidden);
