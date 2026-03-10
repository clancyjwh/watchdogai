/*
  # Add Onboarding Fields to Profiles

  1. Changes
    - Add onboarding_completed boolean to profiles
    - Add company_name, business_description, industry, monitoring_goals
    - Add location fields
    - Add business_context array
    - Add content_types array
    - Add analysis_depth, results_per_scan, manual_scan_credits

  2. Important Notes
    - All new fields are optional (nullable)
    - onboarding_completed defaults to false
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'onboarding_completed'
  ) THEN
    ALTER TABLE profiles ADD COLUMN onboarding_completed boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'company_name'
  ) THEN
    ALTER TABLE profiles ADD COLUMN company_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'business_description'
  ) THEN
    ALTER TABLE profiles ADD COLUMN business_description text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'industry'
  ) THEN
    ALTER TABLE profiles ADD COLUMN industry text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'monitoring_goals'
  ) THEN
    ALTER TABLE profiles ADD COLUMN monitoring_goals text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'location_country'
  ) THEN
    ALTER TABLE profiles ADD COLUMN location_country text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'location_province'
  ) THEN
    ALTER TABLE profiles ADD COLUMN location_province text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'location_city'
  ) THEN
    ALTER TABLE profiles ADD COLUMN location_city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'business_context'
  ) THEN
    ALTER TABLE profiles ADD COLUMN business_context text[];
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'content_types'
  ) THEN
    ALTER TABLE profiles ADD COLUMN content_types text[];
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'analysis_depth'
  ) THEN
    ALTER TABLE profiles ADD COLUMN analysis_depth text DEFAULT 'standard';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'results_per_scan'
  ) THEN
    ALTER TABLE profiles ADD COLUMN results_per_scan integer DEFAULT 10;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'manual_scan_credits'
  ) THEN
    ALTER TABLE profiles ADD COLUMN manual_scan_credits integer DEFAULT 999999;
  END IF;
END $$;
