/*
  # Add Webhook Response Fields

  ## Overview
  This migration adds new fields to support the enhanced webhook response format
  from Make.com automation, including detailed scoring, insights, and metadata.

  ## Changes to scan_stories table
  
  ### New columns added:
  - `rank` (integer) - Story ranking (1-N)
  - `headline` (text) - Primary headline text
  - `headline_short` (text) - Shortened headline
  - `content_type` (text) - Type: regulatory, news, industry_analysis, etc.
  - `primary_label` (text) - Risk, Opportunity, or Both
  - `relevance_score_0_100` (integer) - Score from 0-100 (replaces 1-10 scale)
  - `score_breakdown` (jsonb) - Detailed scoring breakdown
  - `justification` (text) - Why this story matters
  - `summary` (text) - Full paragraph summary
  - `key_insights` (jsonb array) - Bulleted insights list
  - `next_steps` (jsonb array) - Suggested actions
  - `divergence_flag` (boolean) - Whether story shows divergence
  - `divergence_note` (text) - Explanation of divergence
  
  ## Changes to scans table
  
  ### New columns added:
  - `run_meta` (jsonb) - Metadata about the scan run
  - `candidates_received` (integer) - Total candidates found
  - `unique_candidates` (integer) - After deduplication
  - `stories_returned` (integer) - Final count returned

  ## Notes
  - Maintains backward compatibility with existing relevance_score (1-10)
  - New relevance_score_0_100 provides more granular scoring
  - All new fields are nullable to support existing data
*/

-- Add new fields to scan_stories
ALTER TABLE scan_stories
ADD COLUMN IF NOT EXISTS rank integer,
ADD COLUMN IF NOT EXISTS headline text,
ADD COLUMN IF NOT EXISTS headline_short text,
ADD COLUMN IF NOT EXISTS content_type text,
ADD COLUMN IF NOT EXISTS primary_label text CHECK (primary_label IN ('Risk', 'Opportunity', 'Both') OR primary_label IS NULL),
ADD COLUMN IF NOT EXISTS relevance_score_0_100 integer CHECK (relevance_score_0_100 >= 0 AND relevance_score_0_100 <= 100 OR relevance_score_0_100 IS NULL),
ADD COLUMN IF NOT EXISTS score_breakdown jsonb,
ADD COLUMN IF NOT EXISTS justification text,
ADD COLUMN IF NOT EXISTS summary text,
ADD COLUMN IF NOT EXISTS key_insights jsonb,
ADD COLUMN IF NOT EXISTS next_steps jsonb,
ADD COLUMN IF NOT EXISTS divergence_flag boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS divergence_note text;

-- Add new fields to scans
ALTER TABLE scans
ADD COLUMN IF NOT EXISTS run_meta jsonb,
ADD COLUMN IF NOT EXISTS candidates_received integer,
ADD COLUMN IF NOT EXISTS unique_candidates integer,
ADD COLUMN IF NOT EXISTS stories_returned integer;

-- Create index for ranking
CREATE INDEX IF NOT EXISTS idx_scan_stories_rank ON scan_stories(rank);

-- Create index for new relevance score
CREATE INDEX IF NOT EXISTS idx_scan_stories_relevance_0_100 ON scan_stories(relevance_score_0_100 DESC);

-- Update existing source_type check constraint to include new types
ALTER TABLE scan_stories DROP CONSTRAINT IF EXISTS scan_stories_source_type_check;
ALTER TABLE scan_stories ADD CONSTRAINT scan_stories_source_type_check 
  CHECK (source_type IN ('grok', 'serp', 'rss', 'perplexity', 'manual', 'api'));

-- Add RLS policy for deleting scan stories (needed for cascade deletes)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete stories from own scans'
  ) THEN
    CREATE POLICY "Users can delete stories from own scans"
      ON scan_stories FOR DELETE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM scans
          WHERE scans.id = scan_stories.scan_id
          AND scans.user_id = auth.uid()
        )
      );
  END IF;
END $$;

-- Add RLS policy for deleting scans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete own scans'
  ) THEN
    CREATE POLICY "Users can delete own scans"
      ON scans FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;