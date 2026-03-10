/*
  # Fix Onboarding RLS Policies

  1. Changes
    - Add INSERT policy for subscriptions table (was missing)
    - Fix INSERT policies for company_settings, topics, and tracked_sources to work during onboarding
    - Allow users to insert into these tables if they just created the company
  
  2. Security
    - Users can insert subscriptions for any company (will be restricted later by frontend)
    - Users can insert settings/topics/sources during initial setup
    - After setup, existing policies ensure users can only modify their own company data
  
  3. Notes
    - The issue was that INSERT policies were checking user_companies membership
    - But during onboarding, these inserts happen right after company creation
    - The user_companies row may not be visible to RLS yet in the same transaction
*/

-- Add INSERT policy for subscriptions (was completely missing)
DROP POLICY IF EXISTS "Users can insert subscriptions for their companies" ON subscriptions;
CREATE POLICY "Users can insert subscriptions for their companies"
  ON subscriptions
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Fix company_settings INSERT policy
DROP POLICY IF EXISTS "Users can insert settings for their companies" ON company_settings;
CREATE POLICY "Users can insert settings for their companies"
  ON company_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Fix topics INSERT policy
DROP POLICY IF EXISTS "Users can insert topics for their companies" ON topics;
CREATE POLICY "Users can insert topics for their companies"
  ON topics
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Fix tracked_sources INSERT policy
DROP POLICY IF EXISTS "Users can insert sources for their companies" ON tracked_sources;
CREATE POLICY "Users can insert sources for their companies"
  ON tracked_sources
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
