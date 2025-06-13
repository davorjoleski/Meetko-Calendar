
-- Add the new column to the employees table
ALTER TABLE public.employees 
ADD COLUMN dedicated_people_developer TEXT;

-- Update all employees with randomly assigned people developers using their email addresses
UPDATE public.employees 
SET dedicated_people_developer = CASE 
    WHEN (random() * 3)::int = 0 THEN 'aleksandra.veleva@intertec.io'
    WHEN (random() * 3)::int = 1 THEN 'bojana.milanova@intertec.io'
    ELSE 'nikolina.spirovska@intertec.io'
END;
