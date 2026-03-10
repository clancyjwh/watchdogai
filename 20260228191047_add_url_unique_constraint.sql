/*
  # Drop Broken Credit Triggers

  1. Problem
    - Triggers are referencing subscription_tier column that doesn't exist
    - This breaks profile creation
  
  2. Solution
    - Drop the broken triggers and functions
    - Profiles table doesn't need subscription_tier, that's handled by subscriptions table
*/

-- Drop the broken triggers
DROP TRIGGER IF EXISTS on_profile_created_initialize_credits ON profiles;
DROP TRIGGER IF EXISTS on_subscription_tier_changed ON profiles;

-- Drop the broken functions
DROP FUNCTION IF EXISTS initialize_user_credits();
DROP FUNCTION IF EXISTS update_credits_on_tier_change();
