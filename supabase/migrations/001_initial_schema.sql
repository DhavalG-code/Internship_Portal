-- =============================================
-- ELITE INTERNSHIP AGGREGATOR — DATABASE SCHEMA
-- Run this in Supabase SQL Editor when ready
-- =============================================

-- Sectors enum
CREATE TYPE sector AS ENUM (
  'ai_ml', 'quant_finance', 'product', 'consulting',
  'founders_office', 'frontend', 'backend', 'fullstack',
  'devops', 'data_engineering', 'cybersecurity', 'other'
);

-- Source platform enum
CREATE TYPE source_platform AS ENUM (
  'greenhouse', 'lever', 'hackernews', 'linkedin',
  'wellfound', 'manual'
);

-- Core jobs table
CREATE TABLE jobs (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id   TEXT,
  title         TEXT NOT NULL,
  company       TEXT NOT NULL,
  company_logo  TEXT,
  sector        sector DEFAULT 'other',
  location      TEXT,
  is_remote     BOOLEAN DEFAULT false,
  stipend       TEXT,
  description   TEXT,
  apply_url     TEXT NOT NULL,
  source        source_platform NOT NULL,
  source_url    TEXT,
  tags          TEXT[] DEFAULT '{}',
  report_count  INT DEFAULT 0,
  is_hidden     BOOLEAN DEFAULT false,
  posted_at     TIMESTAMPTZ,
  fetched_at    TIMESTAMPTZ DEFAULT now(),
  created_at    TIMESTAMPTZ DEFAULT now(),

  UNIQUE(external_id, source)
);

-- Indexes for feed queries
CREATE INDEX idx_jobs_feed ON jobs (is_hidden, created_at DESC);
CREATE INDEX idx_jobs_sector ON jobs (sector) WHERE NOT is_hidden;
CREATE INDEX idx_jobs_source ON jobs (source);

-- Reports tracking (one report per user per job)
CREATE TABLE job_reports (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id     UUID REFERENCES jobs(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL,
  reason     TEXT DEFAULT 'dead_link',
  created_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(job_id, user_id)
);

-- Auto-hide trigger: when report_count hits 3
CREATE OR REPLACE FUNCTION check_report_threshold()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE jobs SET
    report_count = (SELECT COUNT(*) FROM job_reports WHERE job_id = NEW.job_id),
    is_hidden = (SELECT COUNT(*) >= 3 FROM job_reports WHERE job_id = NEW.job_id)
  WHERE id = NEW.job_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_report_threshold
AFTER INSERT ON job_reports
FOR EACH ROW EXECUTE FUNCTION check_report_threshold();

-- Row Level Security
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (NOT is_hidden);

CREATE POLICY "Users can report jobs"
  ON job_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own reports"
  ON job_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
