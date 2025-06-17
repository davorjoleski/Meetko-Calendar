-- First, let's drop the foreign key constraint that's causing the issue
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;

-- REMOVED: Hardcoded test users for security reasons
-- Test users should not be included in production migrations
-- Users should be added through proper authentication flows only

-- Note: If you need to add users for development/testing, 
-- create a separate seed script that runs only in development environments
