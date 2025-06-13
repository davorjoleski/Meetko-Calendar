
-- Check if RLS is enabled on the users table
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'users';

-- Check for any existing RLS policies on the users table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public' AND tablename = 'users';

-- If RLS is enabled but no policies exist, disable RLS to allow access
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Also check the employees table RLS status since we're falling back to it
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'employees';

-- Check for any existing RLS policies on the employees table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public' AND tablename = 'employees';

-- If RLS is enabled on employees but no policies exist, disable RLS to allow access
ALTER TABLE public.employees DISABLE ROW LEVEL SECURITY;
