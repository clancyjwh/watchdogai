/*
  # Add Story Archiving System

  ## Changes
  
  1. **scan_stories table**
    - Add `is_archived` (boolean) - Whether story has been moved to archive
    - Add `archived_at` (timestamptz) - When story was archived
  
  2. **Functionality**
    - Stories are marked as archived when new scans bring in fresh results
    - Each user maintains their active stories (up to their max_results_per_scan limit)
    - Older stories automatically move to archive when new ones arrive
    - Archive preserves full story history with all metadata
  
  ## Notes
    - Archive stories remain accessible for historical reference
    - Users can view archived stories in a separate archive tab
    - No data loss - everything is preserved
*/

-- Add archiving columns to scan_stories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'scan_stories' AND column_name = 'is_archived'
  ) THEN
    ALTER TABLE scan_stories ADD COLUMN is_archived boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'scan_stories' AND column_name = 'archived_at'
  ) THEN
    ALTER TABLE scan_stories ADD COLUMN archived_at timestamptz;
  END IF;
END $$;

-- Add index for faster archive queries
CREATE INDEX IF NOT EXISTS idx_scan_stories_archived 
  ON scan_stories(scan_id, is_archived, created_at DESC);