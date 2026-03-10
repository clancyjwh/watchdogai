/*
  # Fix Profile Creation Issue

  1. Changes
    - Create profiles for all existing users who don't have profiles
    - Add a database trigger to automatically create profiles when users sign up
    - This ensures profiles are always created, even if the application code fails
  
  2. Security
    - Profile creation is handled by a secure function that bypasses RLS
    - The trigger runs on INSERT to auth.users
  
  3. Notes
    - This migration backfills missing profiles for existing users
    - Future signups will automatically get profiles via the trigger
*/

-- Create a function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, created_at)
  VALUES (NEW.id, NEW.email, NEW.created_at)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Create a trigger that automatically creates a profile for new users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for existing users who don't have profiles
INSERT INTO public.profiles (id, email, created_at)
SELECT id, email, created_at
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO NOTHING;
