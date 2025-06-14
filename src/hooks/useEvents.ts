
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface Event {
  id: string;
  employee_id: string;
  event_date: string;
  event_type: string;
  comment?: string;
  responsible_person_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  employee_id: string;
  event_date: string;
  event_type: string;
  comment?: string;
  responsible_person_id: string;
}

export const useEvents = () => {
  return useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('event_date', { ascending: false });
      
      if (error) {
        console.error('Error fetching events:', error);
        throw error;
      }
      
      return data || [];
    },
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (eventData: CreateEventData) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('events')
        .insert([{
          ...eventData,
          responsible_person_id: eventData.responsible_person_id || user.id
        }])
        .select()
        .single();
      
      if (error) {
        console.error('Error creating event:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};
