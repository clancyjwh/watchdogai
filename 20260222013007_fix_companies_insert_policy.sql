/*
  # Add Perplexity as Source Type
  
  ## Overview
  Updates the scan_stories table to include 'perplexity' as a valid source_type option.
  
  ## Changes
  - Drop existing source_type constraint
  - Add new constraint including 'perplexity', 'grok', 'serp', 'rss'
  
  ## Security
  - No changes to RLS policies
*/

-- Drop the existing constraint
ALTER TABLE scan_stories DROP CONSTRAINT IF EXISTS scan_stories_source_type_check;

-- Add new constraint with all four API sources
ALTER TABLE scan_stories ADD CONSTRAINT scan_stories_source_type_check 
  CHECK (source_type IN ('perplexity', 'grok', 'serp', 'rss'));
