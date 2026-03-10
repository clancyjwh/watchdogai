/*
  # Add Social Sentiment Flag to Scan Stories

  ## Changes
  
  ### scan_stories enhancements
  - Add `is_social_sentiment` boolean flag to distinguish social media analysis from news articles
  - Defaults to false for regular news articles
  - Set to true for Grok social media analysis results
  
  ## Purpose
  This allows the UI to separate social media sentiment analysis into its own tab,
  providing users with a clear distinction between traditional news sources and
  social media intelligence.
*/

-- Add is_social_sentiment column to scan_stories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'scan_stories' AND column_name = 'is_social_sentiment'
  ) THEN
    ALTER TABLE scan_stories ADD COLUMN is_social_sentiment boolean DEFAULT false;
  END IF;
END $$;

-- Create index for filtering by social sentiment
CREATE INDEX IF NOT EXISTS idx_scan_stories_social ON scan_stories(scan_id, is_social_sentiment);
