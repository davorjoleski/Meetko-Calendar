
-- Create events table
CREATE TABLE public.events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    event_date TIMESTAMPTZ NOT NULL,
    event_type TEXT NOT NULL,
    comment TEXT,
    responsible_person_id UUID NOT NULL REFERENCES public.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comment to describe the table
COMMENT ON TABLE public.events IS 'Stores events related to employees';

-- Create a trigger to automatically update the updated_at timestamp
CREATE TRIGGER handle_events_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Policy: Authenticated users can view all events
CREATE POLICY "Authenticated users can view events"
ON public.events
FOR SELECT
USING (auth.role() = 'authenticated');

-- Policy: Users with specific roles can insert events
CREATE POLICY "Specific roles can insert events"
ON public.events
FOR INSERT
WITH CHECK (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
);

-- Policy: Users with specific roles can update events
CREATE POLICY "Specific roles can update events"
ON public.events
FOR UPDATE
USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
)
WITH CHECK (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
);

-- Policy: Users with specific roles can delete events
CREATE POLICY "Specific roles can delete events"
ON public.events
FOR DELETE
USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('people_manager', 'people_developer', 'general_manager')
);
