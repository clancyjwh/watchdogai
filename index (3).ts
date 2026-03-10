/*
  # Add Next Scheduled Scan Tracking

  This migration adds the ability to track when a user's next scheduled scan should occur.

  ## Changes
  
  1. New Column
    - `next_scheduled_scan` (timestamp with time zone, nullable) - Tracks the exact timestamp of when the next scheduled scan should run for this user
  
  ## Purpose
  
  This field allows the system to:
  - Track when the next scan should occur for each user
  - Set the initial scan schedule when onboarding completes
  - Update the schedule after each scan to be 7 days from when the user completed onboarding
*/

-- Add next_scheduled_scan column to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'next_scheduled_scan'
  ) THEN
    ALTER TABLE profiles ADD COLUMN next_scheduled_scan timestamptz;
  END IF;
END $$;
