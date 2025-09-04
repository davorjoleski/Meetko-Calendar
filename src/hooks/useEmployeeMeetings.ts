import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export const useEmployeeMeetings = (employeeId: string | undefined) => {
  const { user, userRole, getEffectiveUserId } = useAuth();

  return useQuery({
    queryKey: ['employee-meetings', employeeId, user?.id, userRole],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId || !employeeId) {
        return [];
      }

      // Build the base query with JOINs to get all data including action points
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
          ),
          action_points:action_points(
            id,
            title,
            description,
            priority,
            urgency,
            status,
            completion_percentage,
            due_date,
            estimated_hours,
            tags,
            comments,
            created_at,
            completed_at,
            cancelled_at,
            owner:users!action_points_owner_id_fkey(
              id,
              full_name,
              email
            ),
            assigned_by:users!action_points_assigned_by_id_fkey(
              id,
              full_name,
              email
            )
          )
        `)
        .eq('employee_id', employeeId)
        .eq('archived', false) // Filter out archived meetings
        .order('date', { ascending: false }) // Sort by date descending (most recent first)
        .order('created_at', { ascending: false }); // Secondary sort for consistent ordering

      // Apply role-based filtering
      if (userRole === 'people_developer' || userRole === 'people_manager') {
        // People Developers and People Managers see only meetings they personally conducted
        queryBuilder = queryBuilder.eq('manager_id', effectiveUserId);
      } else if (userRole === 'general_manager') {
        // General Managers see ALL meetings for this employee (no additional filtering needed)
        // The query already filters by employee_id, which gives us all meetings for this employee
      } else if (userRole === 'employee') {
        // Employees should not typically access this page for other employees
        // But if they do, they should only see meetings where they are the employee
        // and the current user matches the employee being viewed
        const { data: employeeRecord } = await supabase
          .from('employees')
          .select('id')
          .eq('email', user?.email)
          .single();

        if (!employeeRecord || employeeRecord.id !== employeeId) {
          // Employee trying to view another employee's details - return empty
          return [];
        }
        // If it's their own record, no additional filtering needed beyond employee_id
      } else {
        // Unknown role - return empty array
        return [];
      }

      const { data: meetings, error } = await queryBuilder;

      if (error) {
        throw error;
      }

      if (!meetings || meetings.length === 0) {
        return [];
      }

      // Transform the data
      const enrichedMeetings = meetings.map((meeting) => {
        const manager = meeting.manager;
        const employee = meeting.employee;
        const meetingType = meeting.meeting_types;
        const actionPoints = meeting.action_points || [];

        return {
          id: meeting.id,
          date: meeting.date,
          summary: meeting.summary,
          mood_score: meeting.mood_score,
          status: meeting.status,
          status_reason: meeting.status_reason,
          agenda: meeting.agenda,
          meeting_type: meeting.location || 'online',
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
          action_points: actionPoints.map(ap => ({
            id: ap.id,
            title: ap.title,
            description: ap.description,
            priority: ap.priority,
            urgency: ap.urgency,
            status: ap.status,
            completion_percentage: ap.completion_percentage,
            due_date: ap.due_date,
            estimated_hours: ap.estimated_hours,
            tags: ap.tags || [],
            comments: ap.comments,
            created_at: ap.created_at,
            completed_at: ap.completed_at,
            cancelled_at: ap.cancelled_at,
            owner_name: ap.owner?.full_name || 'Unassigned',
            owner_email: ap.owner?.email || '',
            assigned_by_name: ap.assigned_by?.full_name || 'Unknown',
            assigned_by_email: ap.assigned_by?.email || '',
          })),
          action_points_count: actionPoints.length,
          pending_action_points_count: actionPoints.filter(ap => ap.status === 'pending').length,
          completed_action_points_count: actionPoints.filter(ap => ap.status === 'completed').length,
        };
      });

      return enrichedMeetings;
    },
    enabled: !!user && !!employeeId,
  });
};
