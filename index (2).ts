/*
  # Add onboarding_data JSONB column to profiles

  1. Changes
    - Add onboarding_data jsonb column to store structured onboarding information
    - This column will store topics and other onboarding selections

  2. Notes
    - Column is nullable to support existing profiles
    - Future onboarding flows will populate this field
*/

-- Add onboarding_data column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'onboarding_data'
  ) THEN
    ALTER TABLE profiles ADD COLUMN onboarding_data jsonb;
  END IF;
END $$;
