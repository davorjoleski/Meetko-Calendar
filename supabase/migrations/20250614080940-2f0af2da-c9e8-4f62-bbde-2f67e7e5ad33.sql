
-- Create the table for employee timeline events
CREATE TABLE public.employee_timeline_events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- e.g., 'meeting', 'feedback', 'performance_evaluation', 'custom'
    title TEXT NOT NULL,
    description TEXT,
    event_date TIMESTAMPTZ NOT NULL,
    category TEXT,
    related_person_name TEXT, -- Name of the person related to the event, if any
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add a comment to describe the table
COMMENT ON TABLE public.employee_timeline_events IS 'Stores various timeline events related to an employee, like feedback, achievements, etc.';

-- Create a trigger to automatically update the updated_at timestamp
-- This uses the existing public.update_updated_at_column function
CREATE TRIGGER handle_employee_timeline_events_updated_at
BEFORE UPDATE ON public.employee_timeline_events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE public.employee_timeline_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Policy: Authenticated users can view all timeline events.
-- This assumes that access to the employee details page itself is already controlled.
CREATE POLICY "Authenticated users can view timeline events"
ON public.employee_timeline_events
FOR SELECT
USING (auth.role() = 'authenticated');

-- Policy: Users with specific roles (e.g., managers, HR) can insert timeline events.
CREATE POLICY "Specific roles can insert timeline events"
ON public.employee_timeline_events
FOR INSERT
WITH CHECK (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
);

-- Policy: Users with specific roles can update timeline events
CREATE POLICY "Specific roles can update timeline events"
ON public.employee_timeline_events
FOR UPDATE
USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
)
WITH CHECK (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
);

-- Policy: Users with specific roles can delete timeline events
CREATE POLICY "Specific roles can delete timeline events"
ON public.employee_timeline_events
FOR DELETE
USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
);
