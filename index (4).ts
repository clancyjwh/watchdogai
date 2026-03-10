/*
  # Add Favorites Feature

  This migration adds the ability for users to mark stories as favorites.

  ## Changes
  
  1. New Column
    - `is_favorited` (boolean, default false) - Tracks whether a user has marked a story as a favorite
  
  2. Purpose
    - Allows users to save important stories for later reference
    - Favorited stories will be accessible in the Favorites section
    - Favorited stories are removed from the main scan results view
*/

-- Add is_favorited column to scan_stories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'scan_stories' AND column_name = 'is_favorited'
  ) THEN
    ALTER TABLE scan_stories ADD COLUMN is_favorited boolean DEFAULT false;
  END IF;
END $$;

-- Add index for faster favorited queries
CREATE INDEX IF NOT EXISTS idx_scan_stories_favorited ON scan_stories(user_id, is_favorited) WHERE is_favorited = true;
