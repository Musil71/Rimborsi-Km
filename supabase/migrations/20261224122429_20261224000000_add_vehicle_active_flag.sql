/*
# Add "active" flag to vehicles

1. Modified Tables
- `vehicles`: new column `is_active` (boolean, NOT NULL, default true).
  Existing vehicles are all active by default, so nothing changes for current data.

2. Security
- No RLS changes: the table already has RLS and policies; this is a new column only.
- Grant UPDATE on the `is_active` column to `authenticated` (column-scoped) so the app can toggle the flag.

3. Notes
- Non-destructive: adds a column with a safe default, no data loss possible.
*/

ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

GRANT UPDATE (is_active) ON vehicles TO authenticated;