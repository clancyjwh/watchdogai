/*
  # Create Auto-Archive Function for Scan Stories

  ## Purpose
  Automatically archives old scan stories when new scans complete.
  Only the most recent scan's stories remain active; all previous stories are archived.

  ## Changes

  1. **Function: archive_old_stories_for_user**
    - Takes user_id and latest_scan_id as parameters
    - Archives all scan_stories for that user EXCEPT those from the latest scan
    - Sets is_archived = true and archived_at = now()
    - Returns count of archived stories

  2. **Security**
    - Function runs with SECURITY DEFINER to allow service role access
    - Only archives stories that aren't already archived
    - Preserves all story data in archive state

  ## Usage
  Called from receive-scan-results edge function after inserting new stories:
  ```sql
  SELECT archive_old_stories_for_user(user_id, new_scan_id);
  ```
*/

-- Create function to archive old stories when new scan completes
CREATE OR REPLACE FUNCTION archive_old_stories_for_user(
  p_user_id uuid,
  p_latest_scan_id uuid
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_archived_count integer;
BEGIN
  -- Archive all non-archived stories from scans that belong to this user,
  -- EXCEPT stories from the latest scan
  UPDATE scan_stories
  SET
    is_archived = true,
    archived_at = now()
  WHERE
    scan_id IN (
      SELECT id
      FROM scans
      WHERE user_id = p_user_id
    )
    AND scan_id != p_latest_scan_id
    AND is_archived = false;

  GET DIAGNOSTICS v_archived_count = ROW_COUNT;

  RETURN v_archived_count;
END;
$$;

-- Grant execute permission to authenticated users and service role
GRANT EXECUTE ON FUNCTION archive_old_stories_for_user(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION archive_old_stories_for_user(uuid, uuid) TO service_role;
