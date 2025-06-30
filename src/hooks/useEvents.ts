import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Event {
  id: string;
  employee_id: string;
  event_date: string;
  event_type: string;
  comment: string | null;
  responsible_person_id: string;
  created_at: string;
  updated_at: string;
}

interface CreateEventData {
  employee_id: string;
  event_date: string;
  event_type: string;
  comment?: string;
}

export const useEvents = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('events')
        .select(`
          id,
          employee_id,
          event_date,
          event_type,
          comment,
          responsible_person_id,
          created_at,
          updated_at,
          employees (
            first_name,
            last_name,
            email
          ),
          users (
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
        .from('events')
        .select(`
          id,
          employee_id,
          event_date,
          event_type,
          comment,
          responsible_person_id,
          created_at,
          updated_at,
          users (
            email
          )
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
        .from('events')
        .insert({
          ...eventData,
          responsible_person_id: user.id,
        })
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