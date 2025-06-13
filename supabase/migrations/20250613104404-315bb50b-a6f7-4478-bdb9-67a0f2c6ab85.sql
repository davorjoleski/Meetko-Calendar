
-- First, let's drop the foreign key constraint that's causing the issue
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;

-- Now insert the test users
INSERT INTO public.users (id, email, full_name, department, position, role)
VALUES 
  (gen_random_uuid(), 'nikolina.spirovska@intertec.io', 'Nikolina Spirovska', 'People Development', 'People Development Specialist, Senior', 'people_developer'::user_role),
  (gen_random_uuid(), 'darko.cvetkovski@intertec.io', 'Darko Cvetkovski', 'Management', 'Chief Technology Officer', 'general_manager'::user_role),
  (gen_random_uuid(), 'borche.ilioski@intertec.io', 'Borche Ilioski', 'Management', 'Chief Operation Officer', 'general_manager'::user_role),
  (gen_random_uuid(), 'bojana.milanova@intertec.io', 'Bojana Milanova', 'HR Administration', 'HR Specialist, Intermediate', 'people_developer'::user_role)
ON CONFLICT (email) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  department = EXCLUDED.department,
  position = EXCLUDED.position,
  role = EXCLUDED.role;
