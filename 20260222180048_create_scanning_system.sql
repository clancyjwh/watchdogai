/*
  # Fix Profile Creation Trigger

  1. Problem
    - The trigger is failing to create profiles due to RLS policies
    - Need to ensure the trigger has proper permissions

  2. Solution
    - Recreate the trigger function with better error handling
    - Ensure SECURITY DEFINER is set correctly
    - Add explicit grant for the function

  3. Security
    - Function uses SECURITY DEFINER to bypass RLS during profile creation
    - This is safe because it only creates a profile for the new user
*/

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create improved function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert profile with default values
  INSERT INTO public.profiles (
    id, 
    email, 
    created_at,
    updated_at,
    onboarding_completed,
    manual_scan_credits,
    results_per_scan,
    max_results_per_scan,
    analysis_depth
  )
  VALUES (
    NEW.id, 
    NEW.email, 
    NEW.created_at,
    NEW.created_at,
    false,
    999999,
    10,
    10,
    'standard'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the signup
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Grant execute to service role
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres;
