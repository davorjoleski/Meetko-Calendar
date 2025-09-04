import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export const useMeetings = () => {
  const { user, userRole, getEffectiveUserId } = useAuth();

  return useQuery({
    queryKey: ['meetings', user?.id, userRole],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) {
        return [];
      }

      // Build the query with JOINs to get all data in a single call
      let queryBuilder = supabase
        .from('meetings')
        .select(`
          id,
          date,
          summary,
          mood_score,
          status,
          status_reason,
          agenda,
          meeting_type_id,
          location,
          personal_message,
          archived,
          archived_at,
          archived_by,
          followups,
          manager_id,
          employee_id,
          scheduled_meeting_id,
          google_calendar_event_id,
          meeting_types!meetings_meeting_type_id_fkey(
            id,
            name,
            description
          ),
          manager:users!meetings_manager_id_fkey(
            id,
            email,
            full_name,
            role,
            department,
            position
          ),
          employee:employees!meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            email,
            department,
            position,
            status
          )
        `)
        .eq('archived', false) // Filter out archived meetings
        .order('date', { ascending: false }) // Sort by date & time descending (most recent first)
        .order('created_at', { ascending: false }); // Secondary sort for consistent ordering

      // Filter based on user role
      if (userRole === 'people_developer' || userRole === 'people_manager' || userRole === 'general_manager') {
        // People Developer, People Manager, and General Manager see meetings they personally conducted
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
      }

      const { data: meetings, error } = await queryBuilder;

      if (error) {
        throw error;
      }

      if (!meetings || meetings.length === 0) {
        return [];
      }

      // Transform the data (no additional database calls needed!)
      const enrichedMeetings = meetings.map((meeting) => {
        const manager = meeting.manager;
        const employee = meeting.employee;
        const meetingType = meeting.meeting_types;

        return {
          id: meeting.id,
          date: meeting.date,
          summary: meeting.summary,
          mood_score: meeting.mood_score,
          status: meeting.status,
          status_reason: meeting.status_reason,
          agenda: meeting.agenda,
          meeting_type: meeting.location || 'online', // Use location field
          meeting_type_id: meeting.meeting_type_id,
          meeting_type_name: meetingType?.name || 'Unknown',
          meeting_type_description: meetingType?.description || '',
          location: meeting.location,
          personal_message: meeting.personal_message,
          manager_id: meeting.manager_id,
          employee_id: meeting.employee_id,
          scheduled_meeting_id: meeting.scheduled_meeting_id,
          google_calendar_event_id: meeting.google_calendar_event_id,
          manager_name: manager?.full_name || 'Unknown Manager',
          manager_email: manager?.email || '',
          employee_name: employee ? `${employee.first_name} ${employee.last_name || ''}`.trim() : 'Unknown Employee',
          employee_email: employee?.email || '',
          position: employee?.position || '',
          department: employee?.department || '',
          followups: meeting.followups || [],
          followups_count: Array.isArray(meeting.followups) ? meeting.followups.length : 0,
        };
      });

      return enrichedMeetings;
    },
    enabled: !!user,
  });
};

// New hook to get ALL meetings without role-based filtering
// This is needed for General Managers to see all meetings across the organization
export const useAllMeetings = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['all-meetings'],
    queryFn: async () => {
      if (!user) {
        return [];
      }

      // Build the query with JOINs to get all data in a single call (same as useMeetings but without role filtering)
      const { data: meetings, error } = await supabase
        .from('meetings')
        .select(`
          id,
          date,
          summary,
          mood_score,
          status,
          status_reason,
          agenda,
          meeting_type_id,
          location,
          personal_message,
          archived,
          archived_at,
          archived_by,
          followups,
          manager_id,
          employee_id,
          scheduled_meeting_id,
          google_calendar_event_id,
          meeting_types!meetings_meeting_type_id_fkey(
            id,
            name,
            description
          ),
          manager:users!meetings_manager_id_fkey(
            id,
            email,
            full_name,
            role,
            department,
            position
          ),
          employee:employees!meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            email,
            department,
            position,
            status
          )
        `)
        .eq('archived', false) // Filter out archived meetings
        .order('date', { ascending: false })
        .order('created_at', { ascending: false }); // Secondary sort for consistent ordering

      if (error) {
        throw error;
      }

      if (!meetings || meetings.length === 0) {
        return [];
      }

      // Transform the data (same as useMeetings)
      const enrichedMeetings = meetings.map((meeting) => {
        const manager = meeting.manager;
        const employee = meeting.employee;
        const meetingType = meeting.meeting_types;

        return {
          id: meeting.id,
          date: meeting.date,
          summary: meeting.summary,
          mood_score: meeting.mood_score,
          status: meeting.status,
          status_reason: meeting.status_reason,
          agenda: meeting.agenda,
          meeting_type: meeting.location || 'online', // Use location field
          meeting_type_id: meeting.meeting_type_id,
          meeting_type_name: meetingType?.name || 'Unknown',
          meeting_type_description: meetingType?.description || '',
          location: meeting.location,
          personal_message: meeting.personal_message,
          manager_id: meeting.manager_id,
          employee_id: meeting.employee_id,
          scheduled_meeting_id: meeting.scheduled_meeting_id,
          google_calendar_event_id: meeting.google_calendar_event_id,
          manager_name: manager?.full_name || 'Unknown Manager',
          manager_email: manager?.email || '',
          employee_name: employee ? `${employee.first_name} ${employee.last_name || ''}`.trim() : 'Unknown Employee',
          employee_email: employee?.email || '',
          position: employee?.position || '',
          department: employee?.department || '',
          followups: meeting.followups || [],
          followups_count: Array.isArray(meeting.followups) ? meeting.followups.length : 0,
        };
      });

      return enrichedMeetings;
    },
    enabled: !!user,
  });
};

// Hook to get meetings for a specific employee (for connecting scheduled meetings)
export const useMeetingsByEmployee = (employeeId: string | undefined) => {
  const { user, getEffectiveUserId } = useAuth();

  return useQuery({
    queryKey: ['meetings-by-employee', employeeId, user?.id],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId || !employeeId) {
        return [];
      }

      const { data: meetings, error } = await supabase
        .from('meetings')
        .select(`
          id,
          date,
          summary,
          mood_score,
          status,
          status_reason,
          agenda,
          meeting_type_id,
          location,
          archived,
          archived_at,
          archived_by,
          followups,
          manager_id,
          employee_id,
          scheduled_meeting_id,
          meeting_types!meetings_meeting_type_id_fkey(
            id,
            name,
            description
          ),
          manager:users!meetings_manager_id_fkey(
            id,
            email,
            full_name,
            role
          ),
          employee:employees!meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            email
          )
        `)
        .eq('employee_id', employeeId)
        .eq('manager_id', effectiveUserId)
        .eq('archived', false) // Filter out archived meetings
        .is('scheduled_meeting_id', null) // Only unlinked meetings
        .order('date', { ascending: false });

      if (error) {
        throw error;
      }

      return meetings || [];
    },
    enabled: !!user && !!employeeId,
  });
};

// Hook to get a single meeting by ID
export const useMeeting = (meetingId: string | undefined) => {
  return useQuery({
    queryKey: ['meeting', meetingId],
    queryFn: async () => {
      if (!meetingId) return null;

      const { data, error } = await supabase
        .from('meetings')
        .select(`
          id,
          date,
          summary,
          mood_score,
          status,
          status_reason,
          agenda,
          meeting_type_id,
          location,
          personal_message,
          archived,
          archived_at,
          archived_by,
          followups,
          manager_id,
          employee_id,
          scheduled_meeting_id,
          google_calendar_event_id,
          meeting_types!meetings_meeting_type_id_fkey(
            id,
            name,
            description
          ),
          manager:users!meetings_manager_id_fkey(
            id,
            email,
            full_name,
            role,
            department,
            position
          ),
          employee:employees!meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            email,
            department,
            position,
            status
          )
        `)
        .eq('id', meetingId)
        .single();

      if (error) {
        console.error('Error fetching meeting:', error);
        throw error;
      }

      return data;
    },
    enabled: !!meetingId,
  });
};
