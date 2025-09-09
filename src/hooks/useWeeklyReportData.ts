import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface EmployeeStatusData {
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  meetingDate: string;
  moodScore: number;
  status: 'healthy' | 'action_needed' | 'critical';
  actionPoints: any[];
  followups: any[];
  meetingId: string;
  peopleDeveloper?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface WeeklyReportData {
  // Summary metrics
  healthyCount: number;
  actionNeededCount: number;
  criticalCount: number;
  avgMoodScore: number;
  totalMeetings: number;
  
  // Progress metrics
  meetingCompletionRate: number;
  actionItemsResolvedRate: number;
  peopleUnderCare: number;
  
  // Critical alerts
  criticalAlerts: Array<{
    employeeName: string;
    department: string;
    alertType: 'mood_decline' | 'no_contact' | 'status_escalation';
    description: string;
    severity: 'critical' | 'warning';
  }>;
  
  // Employees by status
  employeesByStatus: {
    critical: EmployeeStatusData[];
    action_needed: EmployeeStatusData[];
    healthy: EmployeeStatusData[];
  };
  
  // Trend data (comparison with previous week)
  trends: {
    healthyChange: number;
    actionNeededChange: number;
    criticalChange: number;
    moodChange: number;
  };
  
  // Action items summary
  actionItems: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
  };
}

export const useWeeklyReportData = (weekStart: Date, weekEnd: Date) => {
  const { user, userRole, getEffectiveUserId } = useAuth();

  return useQuery({
    queryKey: ['weeklyReportData', weekStart.toISOString(), weekEnd.toISOString(), getEffectiveUserId(), userRole],
    queryFn: async (): Promise<WeeklyReportData> => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) {
        throw new Error('User not authenticated');
      }

      // Get current week meetings
      let currentWeekQuery = supabase
        .from('meetings')
        .select(`
          id,
          date,
          mood_score,
          status,
          manager_id,
          followups,
          employee:employees!meetings_employee_id_fkey(
            id,
            first_name,
            last_name,
            department,
            position
          ),
          manager:users!meetings_manager_id_fkey(
            id,
            full_name,
            email
          )
        `)
        .gte('date', weekStart.toISOString())
        .lte('date', weekEnd.toISOString());

      // Apply role-based filtering
      if (userRole === 'people_developer') {
        currentWeekQuery = currentWeekQuery.eq('manager_id', effectiveUserId);
      } else if (userRole === 'people_manager') {
        currentWeekQuery = currentWeekQuery.eq('manager_id', effectiveUserId);
      } else if (userRole === 'employee') {
        currentWeekQuery = currentWeekQuery.eq('employee_id', effectiveUserId);
      }
      // General managers see all meetings (no additional filter)

      const { data: currentWeekMeetings, error: currentWeekError } = await currentWeekQuery;
      
      if (currentWeekError) {
        console.error('Error fetching current week meetings:', currentWeekError);
        throw currentWeekError;
      }

      const meetingIds = (currentWeekMeetings || []).map(m => m.id);
      let actionPointsByMeeting: Record<string, any[]> = {};
      if (meetingIds.length > 0) {
        const { data: actionPointsData, error: actionPointsError } = await supabase
          .from('action_points')
          .select('id, meeting_id, title, description, status, priority, due_date, created_at')
          .in('meeting_id', meetingIds);

        if (!actionPointsError && actionPointsData) {
          actionPointsByMeeting = actionPointsData.reduce((acc: Record<string, any[]>, ap) => {
            const key = ap.meeting_id as string;
            if (!acc[key]) acc[key] = [];
            acc[key].push(ap);
            return acc;
          }, {});
        }
      }

      // Get previous week meetings for trend comparison
      const prevWeekStart = new Date(weekStart);
      prevWeekStart.setDate(weekStart.getDate() - 7);
      const prevWeekEnd = new Date(weekEnd);
      prevWeekEnd.setDate(weekEnd.getDate() - 7);

      let prevWeekQuery = supabase
        .from('meetings')
        .select('id, mood_score, status')
        .gte('date', prevWeekStart.toISOString())
        .lte('date', prevWeekEnd.toISOString());

      // Apply same role-based filtering for previous week
      if (userRole === 'people_developer') {
        prevWeekQuery = prevWeekQuery.eq('manager_id', effectiveUserId);
      } else if (userRole === 'people_manager') {
        prevWeekQuery = prevWeekQuery.eq('manager_id', effectiveUserId);
      } else if (userRole === 'employee') {
        prevWeekQuery = prevWeekQuery.eq('employee_id', effectiveUserId);
      }

      const { data: prevWeekMeetings, error: prevWeekError } = await prevWeekQuery;
      
      if (prevWeekError) {
        console.error('Error fetching previous week meetings:', prevWeekError);
        // Don't throw error for previous week, just log it
      }

      // Calculate current week metrics
      const healthyCount = currentWeekMeetings?.filter(m => m.status === 'healthy').length || 0;
      const actionNeededCount = currentWeekMeetings?.filter(m => m.status === 'action_needed').length || 0;
      const criticalCount = currentWeekMeetings?.filter(m => m.status === 'critical').length || 0;
      const totalMeetings = currentWeekMeetings?.length || 0;
      
      const avgMoodScore = currentWeekMeetings?.length > 0 
        ? currentWeekMeetings.reduce((sum, m) => sum + (m.mood_score || 0), 0) / currentWeekMeetings.length
        : 0;

      // Calculate previous week metrics for trends
      const prevHealthyCount = prevWeekMeetings?.filter(m => m.status === 'healthy').length || 0;
      const prevActionNeededCount = prevWeekMeetings?.filter(m => m.status === 'action_needed').length || 0;
      const prevCriticalCount = prevWeekMeetings?.filter(m => m.status === 'critical').length || 0;
      const prevAvgMood = prevWeekMeetings?.length > 0 
        ? prevWeekMeetings.reduce((sum, m) => sum + (m.mood_score || 0), 0) / prevWeekMeetings.length
        : 0;

      // Calculate action items metrics
      let totalActionItems = 0;
      let completedActionItems = 0;
      let pendingActionItems = 0;
      let overdueActionItems = 0;

      currentWeekMeetings?.forEach(meeting => {
        const followups = Array.isArray(meeting.followups) ? meeting.followups : [];
        const aps = actionPointsByMeeting[meeting.id] || [];
        const allItems = [...followups, ...aps];

        totalActionItems += allItems.length;

        allItems.forEach(item => {
          if (item.status === 'completed') {
            completedActionItems++;
          } else if (item.status === 'pending' || !item.status || item.status === 'in_progress' || item.status === 'on_hold') {
            pendingActionItems++;

            const itemDate = new Date(item.created_at || meeting.date);
            const daysSinceCreated = Math.floor((new Date().getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24));
            if (daysSinceCreated > 7) {
              overdueActionItems++;
            }
          }
        });
      });

      // Generate critical alerts
      const criticalAlerts: WeeklyReportData['criticalAlerts'] = [];
      
      currentWeekMeetings?.forEach(meeting => {
        if (meeting.status === 'critical' && meeting.employee) {
          criticalAlerts.push({
            employeeName: `${meeting.employee.first_name} ${meeting.employee.last_name}`,
            department: meeting.employee.department || 'Unknown',
            alertType: 'status_escalation',
            description: 'Status marked as critical',
            severity: 'critical'
          });
        }
        
        // Check for mood decline (comparing with historical data would require more complex query)
        if (meeting.mood_score && meeting.mood_score <= 2 && meeting.employee) {
          criticalAlerts.push({
            employeeName: `${meeting.employee.first_name} ${meeting.employee.last_name}`,
            department: meeting.employee.department || 'Unknown',
            alertType: 'mood_decline',
            description: `Low mood score: ${meeting.mood_score}/5`,
            severity: meeting.mood_score <= 1 ? 'critical' : 'warning'
          });
        }
      });

      // Calculate completion rates
      const meetingCompletionRate = 85; // This would need scheduled meetings data to calculate properly
      const actionItemsResolvedRate = totalActionItems > 0 
        ? Math.round((completedActionItems / totalActionItems) * 100) 
        : 100;

      // Get people under care count
      const uniqueEmployees = new Set(currentWeekMeetings?.map(m => m.employee?.id).filter(Boolean));
      const peopleUnderCare = uniqueEmployees.size;

      // Group employees by status
      const employeesByStatus = {
        critical: [] as EmployeeStatusData[],
        action_needed: [] as EmployeeStatusData[],
        healthy: [] as EmployeeStatusData[],
      };

      currentWeekMeetings?.forEach(meeting => {
        if (meeting.employee) {
          const employeeData: EmployeeStatusData = {
            employeeId: meeting.employee.id,
            employeeName: `${meeting.employee.first_name} ${meeting.employee.last_name}`,
            department: meeting.employee.department || 'Unknown',
            position: meeting.employee.position || 'Unknown',
            meetingDate: meeting.date,
            moodScore: meeting.mood_score || 0,
            status: meeting.status as 'healthy' | 'action_needed' | 'critical',
            actionPoints: actionPointsByMeeting[meeting.id] || [],
            followups: Array.isArray(meeting.followups) ? meeting.followups : [],
            meetingId: meeting.id,
            peopleDeveloper: meeting.manager ? {
              id: meeting.manager.id,
              name: meeting.manager.full_name,
              email: meeting.manager.email,
            } : undefined,
          };

          if (meeting.status === 'critical') {
            employeesByStatus.critical.push(employeeData);
          } else if (meeting.status === 'action_needed') {
            employeesByStatus.action_needed.push(employeeData);
          } else if (meeting.status === 'healthy') {
            employeesByStatus.healthy.push(employeeData);
          }
        }
      });

      return {
        healthyCount,
        actionNeededCount,
        criticalCount,
        avgMoodScore: Math.round(avgMoodScore * 10) / 10,
        totalMeetings,
        meetingCompletionRate,
        actionItemsResolvedRate,
        peopleUnderCare,
        criticalAlerts,
        employeesByStatus,
        trends: {
          healthyChange: healthyCount - prevHealthyCount,
          actionNeededChange: actionNeededCount - prevActionNeededCount,
          criticalChange: criticalCount - prevCriticalCount,
          moodChange: Math.round((avgMoodScore - prevAvgMood) * 10) / 10,
        },
        actionItems: {
          total: totalActionItems,
          completed: completedActionItems,
          pending: pendingActionItems,
          overdue: overdueActionItems,
        },
      };
    },
    enabled: !!user && !!userRole,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}; 