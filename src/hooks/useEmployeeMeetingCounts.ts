import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export const useEmployeeMeetingCounts = () => {
  const { user, userRole, getEffectiveUserId } = useAuth();

  return useQuery({
    queryKey: ['employee-meeting-counts', user?.id, userRole],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) {
        return {};
      }

      // Build query to get meeting counts per employee for the logged user
      let query = supabase
        .from('meetings')
        .select(`
          employee_id,
          employees!meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            email
          )
        `)
        .eq('archived', false); // Only count non-archived meetings

      // Apply role-based filtering (same logic as useEmployeeMeetings)
      if (userRole === 'people_developer' || userRole === 'people_manager') {
        // People Developers and People Managers see only meetings they personally conducted
        query = query.eq('manager_id', effectiveUserId);
      } else if (userRole === 'general_manager') {
        // General Managers see ALL meetings (no additional filtering needed)
        // We already filter by archived = false above
      } else if (userRole === 'employee') {
        // Employees should not typically use this hook, but if they do,
        // they should only see their own meetings
        const { data: employeeRecord } = await supabase
          .from('employees')
          .select('id')
          .eq('email', user?.email)
          .single();

        if (!employeeRecord) {
          return {};
        }
        query = query.eq('employee_id', employeeRecord.id);
      } else {
        // Unknown role - return empty
        return {};
      }

      const { data: meetings, error } = await query;

      if (error) {
        console.error('Error fetching meeting counts:', error);
        throw error;
      }

      // Count meetings per employee
      const meetingCounts: Record<string, number> = {};
      
      if (meetings) {
        meetings.forEach((meeting) => {
          if (meeting.employee_id) {
            meetingCounts[meeting.employee_id] = (meetingCounts[meeting.employee_id] || 0) + 1;
          }
        });
      }

      return meetingCounts;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

