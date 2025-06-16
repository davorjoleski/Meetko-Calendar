import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { Database } from '@/integrations/supabase/types';

export interface ScheduledMeeting {
  id: string;
  manager_id: string;
  employee_id: string;
  scheduled_date: string;
  agenda: string | null;
  meeting_type: string;
  status: string;
  reminder_sent: boolean;
  reminder_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  completed_meeting_id: string | null;
  manager: {
    id: string;
    email: string;
    full_name: string;
    role: string;
  };
  employee: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    department: string;
    position: string;
  };
}

export const useScheduledMeetings = () => {
  const { user, userRole } = useAuth();
  
  return useQuery({
    queryKey: ['scheduled-meetings', user?.id, userRole],
    queryFn: async (): Promise<ScheduledMeeting[]> => {
      if (!user) throw new Error('User not authenticated');

      let queryBuilder = supabase
        .from('scheduled_meetings')
        .select(`
          id,
          manager_id,
          employee_id,
          scheduled_date,
          agenda,
          meeting_type,
          status,
          reminder_sent,
          reminder_date,
          notes,
          created_at,
          updated_at,
          completed_meeting_id,
          manager:users!scheduled_meetings_manager_id_fkey(
            id,
            email,
            full_name,
            role
          ),
          employee:employees!scheduled_meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            email,
            department,
            position
          )
        `)
        .eq('status', 'scheduled')
        .order('scheduled_date', { ascending: true });

      // Apply role-based filtering
      if (userRole === 'people_developer') {
        // People developers see meetings for employees they are assigned to
        queryBuilder = queryBuilder.eq('employee.dedicated_people_developer', user.id);
      } else if (userRole === 'people_manager') {
        // People managers see meetings they scheduled
        queryBuilder = queryBuilder.eq('manager_id', user.id);
      } else if (userRole === 'general_manager') {
        // General Manager sees all scheduled meetings (no additional filter)
      } else {
        // Employee sees only their own scheduled meetings
        queryBuilder = queryBuilder.eq('employee_id', user.id);
      }

      const { data, error } = await queryBuilder;
      
      if (error) {
        console.error('Error fetching scheduled meetings:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user && !!userRole,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useCreateScheduledMeeting = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (meetingData: {
      manager_id: string;
      employee_id: string;
      scheduled_date: string;
      agenda?: string;
      meeting_type?: string;
    }) => {
      const { data, error } = await supabase
        .from('scheduled_meetings')
        .insert(meetingData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-meetings'] });
    },
  });
};

export const useCompleteScheduledMeeting = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      scheduledMeetingId,
      meetingData
    }: {
      scheduledMeetingId: string;
      meetingData: {
        manager_id: string;
        employee_id: string;
        date: string;
        summary: string;
        mood_score: number;
        status: string;
        status_reason?: string;
        action_points?: any[];
        followups?: any[];
      };
    }) => {
      // First create the completed meeting
      const { data: completedMeeting, error: meetingError } = await supabase
        .from('meetings')
        .insert({
          ...meetingData,
          scheduled_meeting_id: scheduledMeetingId,
        })
        .select()
        .single();

      if (meetingError) throw meetingError;

      // Then update the scheduled meeting to link to the completed one
      const { error: updateError } = await supabase
        .from('scheduled_meetings')
        .update({
          completed_meeting_id: completedMeeting.id,
          status: 'completed'
        })
        .eq('id', scheduledMeetingId);

      if (updateError) throw updateError;

      return completedMeeting;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
};

export const useCancelScheduledMeeting = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (scheduledMeetingId: string) => {
      const { error } = await supabase
        .from('scheduled_meetings')
        .update({ status: 'cancelled' })
        .eq('id', scheduledMeetingId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-meetings'] });
    },
  });
}; 