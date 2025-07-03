import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Event {
  id: string;
  employee_id: string;
  event_date: string;
  event_type: string;
  title: string;
  description: string | null;
  category: string | null;
  related_person_name: string | null;
  created_at: string;
  updated_at: string;
}

interface CreateEventData {
  employee_id: string;
  event_date: string;
  event_type: string;
  title: string;
  description?: string;
  category?: string;
  related_person_name?: string;
}

export const useEvents = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('employee_timeline_events')
        .select(`
          id,
          employee_id,
          event_date,
          event_type,
          title,
          description,
          category,
          related_person_name,
          created_at,
          updated_at,
          employees (
            first_name,
            last_name,
            email
          )
        `)
        .order('event_date', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });
};

export const useEventsByEmployee = (employeeId: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['events', employeeId],
    queryFn: async () => {
      if (!user || !employeeId) return [];

      const { data, error } = await supabase
        .from('employee_timeline_events')
        .select(`
          id,
          employee_id,
          event_date,
          event_type,
          title,
          description,
          category,
          related_person_name,
          created_at,
          updated_at
        `)
        .eq('employee_id', employeeId)
        .order('event_date', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!employeeId,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (eventData: CreateEventData) => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('employee_timeline_events')
        .insert(eventData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}; 