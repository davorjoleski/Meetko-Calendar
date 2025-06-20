import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface MeetingStats {
  thisMonth: number;
  lastMonth: number;
  teamMembers: number;
  avgMood: number;
  actionItems: number;
  overdueActionItems: number;
  currentMonthName: string;
}

export const useMeetingStats = () => {
  const { user, userRole, getEffectiveUserId } = useAuth();
  
  return useQuery({
    queryKey: ['meeting-stats', user?.id, userRole],
    queryFn: async (): Promise<MeetingStats> => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) throw new Error('User not authenticated');
      
      const now = new Date();
      const currentYear = now.getUTCFullYear();
      const currentMonth = now.getUTCMonth();
      
      // Calculate date ranges - THIS MONTH: from 1st to TODAY (not end of month)
      const thisMonthStart = new Date(Date.UTC(currentYear, currentMonth, 1));
      const thisMonthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
      
      // LAST MONTH: full month for comparison
      const lastMonthStart = new Date(Date.UTC(currentYear, currentMonth - 1, 1));
      const lastMonthEnd = new Date(Date.UTC(currentYear, currentMonth, 0, 23, 59, 59, 999));
      
      // Get current month name
      const currentMonthName = now.toLocaleDateString('en-US', { month: 'long' });
      
      // For employee role, we need to get their employee record first
      let employeeId = null;
      if (userRole === 'employee') {
        const { data: employeeRecord } = await supabase
          .from('employees')
          .select('id')
          .eq('email', user?.email)
          .single();
        
        if (!employeeRecord) {
          // If no employee record found, return empty stats
          return {
            thisMonth: 0,
            lastMonth: 0,
            teamMembers: 0,
            avgMood: 0,
            actionItems: 0,
            overdueActionItems: 0,
            currentMonthName,
          };
        }
        employeeId = employeeRecord.id;
      }
      
      // Helper function to create base query with role-based filtering
      const createBaseQuery = () => {
        let query = supabase.from('meetings').select(`
          id,
          date,
          mood_score,
          action_points,
          employee_id,
          manager_id
        `);
        
        // Apply role-based filtering
        if (userRole === 'people_developer') {
          // People developers see meetings they personally conducted
          query = query.eq('manager_id', effectiveUserId);
        } else if (userRole === 'people_manager') {
          // People managers see meetings they conducted
          query = query.eq('manager_id', effectiveUserId);
        } else if (userRole === 'general_manager') {
          // General Manager sees all meetings (no additional filter)
        } else {
          // Employee sees only their own meetings
          query = query.eq('employee_id', employeeId);
        }
        
        return query;
      };
      
      // Get meetings for this month (from 1st to today)
      const { data: thisMonthMeetings, error: thisMonthError } = await createBaseQuery()
        .gte('date', thisMonthStart.toISOString())
        .lte('date', thisMonthEnd.toISOString());
      
      if (thisMonthError) {
        console.error('Error fetching this month meetings:', thisMonthError);
        throw thisMonthError;
      }
      
      // Get meetings for last month (full month for comparison)
      const { data: lastMonthMeetings, error: lastMonthError } = await createBaseQuery()
        .gte('date', lastMonthStart.toISOString())
        .lte('date', lastMonthEnd.toISOString());
      
      if (lastMonthError) {
        console.error('Error fetching last month meetings:', lastMonthError);
        throw lastMonthError;
      }
      
      // Get team members count based on role
      let teamMembersCount = 0;
      
      if (userRole === 'people_developer') {
        // For People Developer, show employees under their care (for Team Members widget)
        const { data: employees, error: employeesError } = await supabase
          .from('employees')
          .select('id')
          .eq('dedicated_people_developer', effectiveUserId);
        
        if (!employeesError && employees) {
          teamMembersCount = employees.length;
        }
      } else if (userRole === 'people_manager') {
        const { data: employees, error: employeesError } = await supabase
          .from('employees')
          .select('id')
          .eq('manager_user_id', effectiveUserId);
        
        if (!employeesError && employees) {
          teamMembersCount = employees.length;
        }
      } else if (userRole === 'general_manager') {
        const { data: employees, error: employeesError } = await supabase
          .from('employees')
          .select('id');
        
        if (!employeesError && employees) {
          teamMembersCount = employees.length;
        }
      }
      
      // Calculate average mood for this month
      const thisMonthMeetingsWithMood = thisMonthMeetings?.filter(m => m.mood_score) || [];
      const avgMood = thisMonthMeetingsWithMood.length > 0
        ? thisMonthMeetingsWithMood.reduce((sum, m) => sum + m.mood_score, 0) / thisMonthMeetingsWithMood.length
        : 0;
      
             // Calculate action items
       let totalActionItems = 0;
       let overdueActionItems = 0;
       
       thisMonthMeetings?.forEach(meeting => {
         if (Array.isArray(meeting.action_points)) {
           const actionPoints = meeting.action_points as Array<{
             status?: string;
             description?: string;
             [key: string]: unknown;
           }>;
           totalActionItems += actionPoints.length;
           
           // Count overdue action items (assuming items without completion date or status 'pending' are potentially overdue)
           const meetingDate = new Date(meeting.date);
           const daysSinceMeeting = Math.floor((now.getTime() - meetingDate.getTime()) / (1000 * 60 * 60 * 24));
           
           actionPoints.forEach(point => {
             if (point.status === 'pending' && daysSinceMeeting > 7) { // Consider overdue if pending for more than 7 days
               overdueActionItems++;
             }
           });
         }
       });
      
      return {
        thisMonth: thisMonthMeetings?.length || 0,
        lastMonth: lastMonthMeetings?.length || 0,
        teamMembers: teamMembersCount,
        avgMood: Math.round(avgMood * 10) / 10, // Round to 1 decimal
        actionItems: totalActionItems,
        overdueActionItems: overdueActionItems,
        currentMonthName,
      };
    },
    enabled: !!user && !!userRole,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}; 