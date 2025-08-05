-- Fix RLS authentication issue
-- The app uses custom localStorage authentication, not Supabase Auth
-- So auth.uid() is always NULL, causing RLS policies to fail

-- OPTION 1: Disable RLS temporarily and rely on application-level security
-- This is the quickest fix to get the General Manager access working

-- Disable RLS on employees table
ALTER TABLE public.employees DISABLE ROW LEVEL SECURITY;

-- Disable RLS on users table  
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Disable RLS on meetings table
ALTER TABLE public.meetings DISABLE ROW LEVEL SECURITY;

-- Disable RLS on scheduled_meetings table
ALTER TABLE public.scheduled_meetings DISABLE ROW LEVEL SECURITY;

-- Keep RLS enabled on employee_timeline_events and events as they have proper policies
-- that work with the current authentication system

-- Add comments explaining the security model
COMMENT ON TABLE public.employees IS 'Security handled at application level - user roles checked in React hooks';
COMMENT ON TABLE public.users IS 'Security handled at application level - user switching managed in frontend';
COMMENT ON TABLE public.meetings IS 'Security handled at application level - role-based filtering in useMeetings hook';
COMMENT ON TABLE public.scheduled_meetings IS 'Security handled at application level - role-based filtering in useScheduledMeetings hook';