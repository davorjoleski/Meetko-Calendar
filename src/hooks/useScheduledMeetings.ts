import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useDeleteGoogleCalendarEvent } from './useGoogleCalendar';
import type { Database } from '@/integrations/supabase/types';

export interface ScheduledMeeting {
  id: string;
  manager_id: string;
  employee_id: string;
  scheduled_date: string;
  agenda: string | null;
  meeting_type_id: string;
  title: string | null;
  description: string | null;
  location: Database['public']['Enums']['meeting_location'] | null; // New location field
  status: string;
  reminder_sent: boolean;
  reminder_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  completed_meeting_id: string | null;
  google_calendar_event_id: string | null;
  // Training-specific fields
  training_topic: string | null;
  learning_objectives: string | null;
  certification_required: boolean | null;
  // Performance evaluation fields
  evaluation_period: string | null;
  // Company event fields
  event_type: string | null;
  event_location: string | null;
  attendance_required: boolean | null;
  // Generic meeting fields
  meeting_objectives: string | null;
  expected_outcomes: string | null;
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

export const useScheduledMeetings = (options: { forceMyMeetingsView?: boolean } = {}) => {
  const { user, userRole, getEffectiveUserId } = useAuth();

  return useQuery({
    queryKey: ['scheduled-meetings', user?.id, userRole, options.forceMyMeetingsView],
    queryFn: async (): Promise<ScheduledMeeting[]> => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) throw new Error('User not authenticated');

      let queryBuilder = supabase
        .from('scheduled_meetings')
        .select(`
          id,
          manager_id,
          employee_id,
          scheduled_date,
          agenda,
          meeting_type_id,
          title,
          description,
          location,
          status,
          reminder_sent,
          reminder_date,
          notes,
          created_at,
          updated_at,
          completed_meeting_id,
          google_calendar_event_id,
          training_topic,
          learning_objectives,
          certification_required,
          evaluation_period,
          event_type,
          event_location,
          attendance_required,
          meeting_objectives,
          expected_outcomes,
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
      if (userRole === 'people_manager' || userRole === 'people_developer') {
        // Both People managers and People developers see only meetings they personally scheduled
        queryBuilder = queryBuilder.eq('manager_id', effectiveUserId);
      } else if (userRole === 'employee') {
        // For employees, we need to find their employee record by email
        const { data: employeeRecord } = await supabase
          .from('employees')
          .select('id')
          .eq('email', user?.email)
          .single();

        if (employeeRecord) {
          queryBuilder = queryBuilder.eq('employee_id', employeeRecord.id);
        } else {
          // If no employee record found, return empty array
          return [];
        }
      } else if (userRole === 'general_manager') {
        // General Manager: if forceMyMeetingsView is true, filter to their scheduled meetings only
        if (options.forceMyMeetingsView) {
          queryBuilder = queryBuilder.eq('manager_id', effectiveUserId);
        }
        // Otherwise, General Manager sees all scheduled meetings (no additional filter)
      }

      const { data, error } = await queryBuilder;

      if (error) {
        console.error('Error fetching scheduled meetings:', error);
        throw error;
      }

      let filteredData = data || [];

      // Transform data to maintain backward compatibility
      return filteredData.map(meeting => ({
        ...meeting,
        meeting_type: meeting.location || 'online' // Use location field
      }));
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
      location?: Database['public']['Enums']['meeting_location'];
      meeting_type_id?: string;
      google_calendar_event_id?: string | null;
      title?: string;
      description?: string;
      // Training-specific fields
      training_topic?: string;
      learning_objectives?: string;
      certification_required?: boolean;
      // Performance evaluation fields
      evaluation_period?: string;
      // Company event fields
      event_type?: string;
      event_location?: string;
      attendance_required?: boolean;
      // Generic meeting fields
      meeting_objectives?: string;
      expected_outcomes?: string;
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
        agenda?: string | null;
        location?: Database['public']['Enums']['meeting_location'];
        meeting_type_id?: string;
        personal_message?: string | null;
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
      // Invalidate all scheduled meetings queries (with any parameters)
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey[0] === 'scheduled-meetings';
        }
      });
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['all-meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings-by-employee'] });
      
      // Force refetch all queries as a fallback
      queryClient.refetchQueries({
        predicate: (query) => {
          return query.queryKey[0] === 'scheduled-meetings';
        }
      });
    },
  });
};

export const useCancelScheduledMeeting = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const deleteGoogleCalendarEvent = useDeleteGoogleCalendarEvent();

  return useMutation({
    mutationFn: async (scheduledMeetingId: string) => {
      // First, get the meeting details to check if it has a Google Calendar event ID
      const { data: meeting, error: fetchError } = await supabase
        .from('scheduled_meetings')
        .select('google_calendar_event_id')
        .eq('id', scheduledMeetingId)
        .single();

      if (fetchError) throw fetchError;

      // Delete the Google Calendar event if it exists and user is available
      if (meeting?.google_calendar_event_id && user?.id) {
        try {
          await deleteGoogleCalendarEvent.mutateAsync({
            userId: user.id,
            eventId: meeting.google_calendar_event_id
          });
        } catch (calendarError) {
          console.warn('Failed to delete Google Calendar event:', calendarError);
          // Don't throw error here - we still want to cancel the meeting in our system
        }
      }

      // Update the meeting status to cancelled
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

export const useUpdateScheduledMeeting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      meetingId,
      meetingData
    }: {
      meetingId: string;
      meetingData: {
        agenda?: string;
        scheduled_date?: string;
        notes?: string;
        location?: Database['public']['Enums']['meeting_location'];
        meeting_type_id?: string;
        title?: string;
        description?: string;
        // Training-specific fields
        training_topic?: string;
        learning_objectives?: string;
        certification_required?: boolean;
        // Performance evaluation fields
        evaluation_period?: string;
        // Company event fields
        event_type?: string;
        event_location?: string;
        attendance_required?: boolean;
        // Generic meeting fields
        meeting_objectives?: string;
        expected_outcomes?: string;
      };
    }) => {
      const { data, error } = await supabase
        .from('scheduled_meetings')
        .update({
          ...meetingData,
          updated_at: new Date().toISOString()
        })
        .eq('id', meetingId)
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

export const useConnectScheduledMeeting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      scheduledMeetingId,
      existingMeetingId
    }: {
      scheduledMeetingId: string;
      existingMeetingId: string;
    }) => {
      // Update the existing meeting to link it to the scheduled meeting
      const { error: meetingError } = await supabase
        .from('meetings')
        .update({
          scheduled_meeting_id: scheduledMeetingId,
        })
        .eq('id', existingMeetingId);

      if (meetingError) throw meetingError;

      // Update the scheduled meeting to mark it as completed and link to the existing meeting
      const { error: scheduledError } = await supabase
        .from('scheduled_meetings')
        .update({
          completed_meeting_id: existingMeetingId,
          status: 'completed'
        })
        .eq('id', scheduledMeetingId);

      if (scheduledError) throw scheduledError;

      return { scheduledMeetingId, existingMeetingId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings-by-employee'] });
    },
  });
}; 