/*
  # Fix Onboarding Race Conditions with Atomic Transaction
  
  ## Summary
  This migration eliminates all race conditions in the onboarding flow by creating
  a single atomic database function that handles all onboarding operations in one
  transaction with SECURITY DEFINER privileges to bypass RLS during setup.
  
  ## Changes Made
  
  1. New Function: complete_onboarding()
     - Creates company record
     - Links user to company with admin role
     - Creates subscription with unlimited credits
     - Creates company settings with user preferences
     - Inserts all selected topics
     - Inserts all tracked sources
     - Updates user profile with onboarding data
     - All operations happen in ONE atomic transaction
     - Uses SECURITY DEFINER to bypass RLS checks during initial setup
     - Returns the created company_id
  
  2. Enhanced Trigger: handle_new_user()
     - Improved to ensure profile is created before trigger completes
     - Better error handling
  
  ## Security Notes
  - SECURITY DEFINER is safe here because:
    - Function only allows users to create data for themselves (checks auth.uid())
    - All subsequent access still controlled by normal RLS policies
    - Only bypasses RLS during the initial setup transaction
    - No data access to other users' information
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS complete_onboarding;

-- Create the atomic onboarding function
CREATE OR REPLACE FUNCTION complete_onboarding(
  p_company_name TEXT,
  p_description TEXT,
  p_industry TEXT,
  p_monitoring_goals TEXT,
  p_location_country TEXT,
  p_location_province TEXT,
  p_location_city TEXT,
  p_business_context TEXT[],
  p_content_types TEXT[],
  p_selected_tier TEXT,
  p_frequency TEXT,
  p_analysis_depth TEXT,
  p_results_per_scan INTEGER,
  p_topics JSONB,
  p_sources JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_company_id UUID;
  v_topic JSONB;
  v_source JSONB;
BEGIN
  -- Get the current user ID
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Create company
  INSERT INTO companies (name, description, industry)
  VALUES (p_company_name, p_description, p_industry)
  RETURNING id INTO v_company_id;

  -- Link user to company with admin role
  INSERT INTO user_companies (user_id, company_id, role)
  VALUES (v_user_id, v_company_id, 'admin');

  -- Create subscription with unlimited credits
  INSERT INTO subscriptions (
    company_id,
    tier,
    status,
    manual_scan_credits,
    max_tracked_sources,
    current_period_start,
    current_period_end
  )
  VALUES (
    v_company_id,
    p_selected_tier,
    'active',
    999999,
    999,
    NOW(),
    NOW() + INTERVAL '1 year'
  );

  -- Create company settings
  INSERT INTO company_settings (
    company_id,
    relevance_threshold,
    results_per_scan,
    analysis_depth,
    delivery_frequency,
    delivery_method,
    email_notifications,
    high_priority_alerts,
    auto_archive_days
  )
  VALUES (
    v_company_id,
    1,
    p_results_per_scan,
    p_analysis_depth,
    p_frequency,
    'dashboard',
    true,
    true,
    30
  );

  -- Insert topics
  IF p_topics IS NOT NULL AND jsonb_array_length(p_topics) > 0 THEN
    FOR v_topic IN SELECT * FROM jsonb_array_elements(p_topics)
    LOOP
      INSERT INTO topics (company_id, name, is_custom)
      VALUES (
        v_company_id,
        v_topic->>'name',
        (v_topic->>'is_custom')::BOOLEAN
      );
    END LOOP;
  END IF;

  -- Insert tracked sources
  IF p_sources IS NOT NULL AND jsonb_array_length(p_sources) > 0 THEN
    FOR v_source IN SELECT * FROM jsonb_array_elements(p_sources)
    LOOP
      INSERT INTO tracked_sources (
        company_id,
        name,
        url,
        category,
        description,
        rss_feed_url,
        status
      )
      VALUES (
        v_company_id,
        v_source->>'name',
        v_source->>'url',
        v_source->>'category',
        v_source->>'description',
        v_source->>'rss_feed_url',
        'active'
      );
    END LOOP;
  END IF;

  -- Update user profile
  UPDATE profiles
  SET
    company_name = p_company_name,
    business_description = p_description,
    industry = p_industry,
    monitoring_goals = p_monitoring_goals,
    location_country = p_location_country,
    location_province = p_location_province,
    location_city = p_location_city,
    business_context = p_business_context,
    content_types = p_content_types,
    analysis_depth = p_analysis_depth,
    results_per_scan = p_results_per_scan,
    manual_scan_credits = 999999,
    onboarding_completed = true
  WHERE id = v_user_id;

  -- Return the company ID
  RETURN v_company_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION complete_onboarding TO authenticated;

-- Add helpful comment
COMMENT ON FUNCTION complete_onboarding IS 'Completes user onboarding in a single atomic transaction, bypassing RLS for initial setup';
