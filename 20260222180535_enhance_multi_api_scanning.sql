/*
  # Add Scheduled Scan Tracking System

  1. New Tables
    - `scheduled_scans`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `company_id` (uuid, foreign key to companies)
      - `frequency` (text: 'weekly', 'biweekly', 'monthly')
      - `frequency_days` (integer: 7, 14, or 30)
      - `last_run_at` (timestamptz, nullable)
      - `next_run_at` (timestamptz)
      - `is_active` (boolean, default true)
      - `webhook_url` (text, the Make.com webhook URL)
      - `webhook_response_log` (jsonb, stores recent webhook responses)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Changes
    - Add `scan_frequency` to profiles table to store user's selected frequency
    
  3. Security
    - Enable RLS on `scheduled_scans` table
    - Add policies for users to read and update their own scheduled scans
    
  4. Functions
    - Create function to calculate next_run_at based on frequency
    - Create function to trigger scheduled scan webhook
*/

-- Add scan_frequency to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'scan_frequency'
  ) THEN
    ALTER TABLE profiles ADD COLUMN scan_frequency text DEFAULT 'weekly' CHECK (scan_frequency IN ('weekly', 'biweekly', 'monthly'));
  END IF;
END $$;

-- Create scheduled_scans table
CREATE TABLE IF NOT EXISTS scheduled_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  frequency text NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('weekly', 'biweekly', 'monthly')),
  frequency_days integer NOT NULL DEFAULT 7 CHECK (frequency_days IN (7, 14, 30)),
  last_run_at timestamptz,
  next_run_at timestamptz NOT NULL,
  is_active boolean DEFAULT true,
  webhook_url text NOT NULL,
  webhook_response_log jsonb DEFAULT '[]'::jsonb,
  total_runs integer DEFAULT 0,
  successful_runs integer DEFAULT 0,
  failed_runs integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE scheduled_scans ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own scheduled scans"
  ON scheduled_scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scheduled scans"
  ON scheduled_scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scheduled scans"
  ON scheduled_scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own scheduled scans"
  ON scheduled_scans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to calculate next run date
CREATE OR REPLACE FUNCTION calculate_next_run_date(frequency_days integer, from_date timestamptz DEFAULT now())
RETURNS timestamptz AS $$
BEGIN
  RETURN from_date + (frequency_days || ' days')::interval;
END;
$$ LANGUAGE plpgsql;

-- Function to update next_run_at after a scan completes
CREATE OR REPLACE FUNCTION update_scheduled_scan_after_run()
RETURNS trigger AS $$
BEGIN
  NEW.last_run_at := now();
  NEW.next_run_at := calculate_next_run_date(NEW.frequency_days, now());
  NEW.total_runs := COALESCE(NEW.total_runs, 0) + 1;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_scheduled_scans_next_run ON scheduled_scans(next_run_at) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_scheduled_scans_user_id ON scheduled_scans(user_id);
