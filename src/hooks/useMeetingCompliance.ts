import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type ComplianceTimeRange = 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'custom';

interface ComplianceManager {
  id: string;
  full_name: string;
  email: string;
  role: string;
  scheduled_count: number;
  completed_count: number;
  completion_rate: number;
}

interface ComplianceData {
  people_managers: ComplianceManager[];
  people_developers: ComplianceManager[];
}

const getDateRange = (timeRange: ComplianceTimeRange, customStart?: Date, customEnd?: Date) => {
  const now = new Date();
  
  switch (timeRange) {
    case 'this-week': {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6); // Saturday
      endOfWeek.setHours(23, 59, 59, 999);
      return { start: startOfWeek, end: endOfWeek };
    }
    
    case 'last-week': {
      const startOfLastWeek = new Date(now);
      startOfLastWeek.setDate(now.getDate() - now.getDay() - 7); // Last Sunday
      startOfLastWeek.setHours(0, 0, 0, 0);
      const endOfLastWeek = new Date(startOfLastWeek);
      endOfLastWeek.setDate(startOfLastWeek.getDate() + 6); // Last Saturday
      endOfLastWeek.setHours(23, 59, 59, 999);
      return { start: startOfLastWeek, end: endOfLastWeek };
    }
    
    case 'this-month': {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endOfMonth.setHours(23, 59, 59, 999);
      return { start: startOfMonth, end: endOfMonth };
    }
    
    case 'last-month': {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      endOfLastMonth.setHours(23, 59, 59, 999);
      return { start: startOfLastMonth, end: endOfLastMonth };
    }
    
    case 'custom': {
      if (customStart && customEnd) {
        const start = new Date(customStart);
        start.setHours(0, 0, 0, 0);
        const end = new Date(customEnd);
        end.setHours(23, 59, 59, 999);
        return { start, end };
      }
      // Fallback to this month if custom dates not provided
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endOfMonth.setHours(23, 59, 59, 999);
      return { start: startOfMonth, end: endOfMonth };
    }
    
    default:
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endOfMonth.setHours(23, 59, 59, 999);
      return { start: startOfMonth, end: endOfMonth };
  }
};

const getWeekNumber = (date: Date) => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};

export const useMeetingCompliance = (timeRange: ComplianceTimeRange = 'this-month', customStart?: Date, customEnd?: Date) => {
  return useQuery({
    queryKey: ['meeting-compliance', timeRange, customStart, customEnd],
    queryFn: async (): Promise<ComplianceData> => {
      const { start, end } = getDateRange(timeRange, customStart, customEnd);
      
      // Get all users with manager/developer roles
      const { data: managers, error: managersError } = await supabase
        .from('users')
        .select('id, full_name, email, role')
        .in('role', ['people_manager', 'people_developer']);
      
      if (managersError) {
        console.error('Error fetching managers:', managersError);
        throw managersError;
      }
      
      if (!managers || managers.length === 0) {
        return { people_managers: [], people_developers: [] };
      }
      
      // Get scheduled meetings in the date range
      const { data: scheduledMeetings, error: scheduledError } = await supabase
        .from('scheduled_meetings')
        .select('id, manager_id, scheduled_date, status')
        .gte('scheduled_date', start.toISOString())
        .lte('scheduled_date', end.toISOString());
      
      if (scheduledError) {
        console.error('Error fetching scheduled meetings:', scheduledError);
        throw scheduledError;
      }
      
      // Get completed meetings in the date range
      const { data: completedMeetings, error: completedError } = await supabase
        .from('meetings')
        .select('id, manager_id, date')
        .gte('date', start.toISOString())
        .lte('date', end.toISOString());
      
      if (completedError) {
        console.error('Error fetching completed meetings:', completedError);
        throw completedError;
      }
      
      // Process data for each manager
      const processManagers = (role: string): ComplianceManager[] => {
        return managers
          .filter(manager => manager.role === role)
          .map(manager => {
            const scheduled = scheduledMeetings?.filter(meeting => meeting.manager_id === manager.id) || [];
            const completed = completedMeetings?.filter(meeting => meeting.manager_id === manager.id) || [];
            
            const scheduled_count = scheduled.length;
            const completed_count = completed.length;
            const completion_rate = scheduled_count > 0 ? Math.round((completed_count / scheduled_count) * 100) : 0;
            
            return {
              id: manager.id,
              full_name: manager.full_name || manager.email,
              email: manager.email,
              role: manager.role,
              scheduled_count,
              completed_count,
              completion_rate
            };
          })
          .sort((a, b) => b.completion_rate - a.completion_rate); // Sort by completion rate descending
      };
      
      return {
        people_managers: processManagers('people_manager'),
        people_developers: processManagers('people_developer')
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const getTimeRangeLabel = (timeRange: ComplianceTimeRange, customStart?: Date, customEnd?: Date): string => {
  switch (timeRange) {
    case 'this-week':
      return 'This Week';
    case 'last-week': {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      const weekNum = getWeekNumber(lastWeek);
      return `Last Week (Week ${weekNum})`;
    }
    case 'this-month':
      return 'This Month';
    case 'last-month': {
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      return `Last Month (${lastMonth.toLocaleDateString('en-US', { month: 'long' })})`;
    }
    case 'custom':
      if (customStart && customEnd) {
        return `${customStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${customEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      }
      return 'Custom Period';
    default:
      return 'This Month';
  }
}; 