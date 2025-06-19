import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export type TimeRange = 'this-month' | 'last-month' | 'last-3-months' | 'last-6-months' | 'last-year' | 'this-year' | 'this-quarter-last-year';

interface MoodDataPoint {
  period: string;
  mood: number;
  count: number;
}

const getDateRange = (timeRange: TimeRange) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  switch (timeRange) {
    case 'this-month':
      return {
        start: new Date(currentYear, currentMonth, 1),
        end: new Date(currentYear, currentMonth + 1, 0)
      };
    
    case 'last-month':
      return {
        start: new Date(currentYear, currentMonth - 1, 1),
        end: new Date(currentYear, currentMonth, 0)
      };
    
    case 'last-3-months':
      return {
        start: new Date(currentYear, currentMonth - 3, 1),
        end: now
      };
    
    case 'last-6-months':
      return {
        start: new Date(currentYear, currentMonth - 6, 1),
        end: now
      };
    
    case 'last-year':
      return {
        start: new Date(currentYear - 1, 0, 1),
        end: new Date(currentYear - 1, 11, 31)
      };
    
    case 'this-year':
      return {
        start: new Date(currentYear, 0, 1),
        end: now
      };
    
    case 'this-quarter-last-year':
      const currentQuarter = Math.floor(currentMonth / 3);
      const quarterStartMonth = currentQuarter * 3;
      return {
        start: new Date(currentYear - 1, quarterStartMonth, 1),
        end: new Date(currentYear - 1, quarterStartMonth + 3, 0)
      };
    
    default:
      return {
        start: new Date(currentYear, currentMonth - 6, 1),
        end: now
      };
  }
};

const formatPeriodLabel = (date: Date, timeRange: TimeRange) => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  switch (timeRange) {
    case 'this-month':
    case 'last-month':
      return `Week ${Math.ceil(date.getDate() / 7)}`;
    
    case 'last-3-months':
    case 'last-6-months':
    case 'this-quarter-last-year':
      return monthNames[date.getMonth()];
    
    case 'last-year':
      return `Q${Math.floor(date.getMonth() / 3) + 1}`;
    
    default:
      return monthNames[date.getMonth()];
  }
};

const groupMeetingsByPeriod = (meetings: any[], timeRange: TimeRange): MoodDataPoint[] => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  
  // Generate all periods for the time range to ensure complete data
  const generatePeriods = (): { period: string; monthIndex: number; year: number }[] => {
    const periods: { period: string; monthIndex: number; year: number }[] = [];
    
    switch (timeRange) {
      case 'last-6-months': {
        // Generate last 6 months from current month going backwards
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          periods.push({
            period: monthNames[date.getMonth()],
            monthIndex: date.getMonth(),
            year: date.getFullYear()
          });
        }
        break;
      }
      
      case 'last-3-months': {
        // Generate last 3 months from current month going backwards
        for (let i = 2; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          periods.push({
            period: monthNames[date.getMonth()],
            monthIndex: date.getMonth(),
            year: date.getFullYear()
          });
        }
        break;
      }
      
      case 'this-month':
      case 'last-month': {
        // Generate weeks for the specific month
        const targetMonth = timeRange === 'this-month' ? now.getMonth() : now.getMonth() - 1;
        const targetYear = timeRange === 'this-month' ? now.getFullYear() : 
          (targetMonth < 0 ? now.getFullYear() - 1 : now.getFullYear());
        const adjustedMonth = targetMonth < 0 ? 11 : targetMonth;
        
        for (let week = 1; week <= 4; week++) {
          periods.push({
            period: `Week ${week}`,
            monthIndex: adjustedMonth,
            year: targetYear
          });
        }
        break;
      }
      
      case 'last-year': {
        // Generate quarters for last year
        for (let quarter = 1; quarter <= 4; quarter++) {
          periods.push({
            period: `Q${quarter}`,
            monthIndex: (quarter - 1) * 3,
            year: now.getFullYear() - 1
          });
        }
        break;
      }
      
      case 'this-year': {
        // Generate months from January to current month
        for (let i = 0; i <= now.getMonth(); i++) {
          periods.push({
            period: monthNames[i],
            monthIndex: i,
            year: now.getFullYear()
          });
        }
        break;
      }
      
      case 'this-quarter-last-year': {
        // Generate months for the same quarter last year
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const quarterStartMonth = currentQuarter * 3;
        
        for (let i = 0; i < 3; i++) {
          const monthIndex = quarterStartMonth + i;
          periods.push({
            period: monthNames[monthIndex],
            monthIndex: monthIndex,
            year: now.getFullYear() - 1
          });
        }
        break;
      }
    }
    
    return periods;
  };
  
  const periods = generatePeriods();
  const groupedData: { [key: string]: { totalMood: number; count: number; monthIndex: number; year: number } } = {};
  
  // Initialize all periods with zero data
  periods.forEach(({ period, monthIndex, year }) => {
    groupedData[period] = { totalMood: 0, count: 0, monthIndex, year };
  });
  
  // Group meetings by period
  meetings.forEach(meeting => {
    if (!meeting.mood_score || !meeting.date) return;
    
    const meetingDate = new Date(meeting.date);
    let periodKey: string;
    
    switch (timeRange) {
      case 'this-month':
      case 'last-month': {
        const weekNumber = Math.ceil(meetingDate.getDate() / 7);
        periodKey = `Week ${weekNumber}`;
        break;
      }
      
      case 'last-3-months':
      case 'last-6-months':
      case 'this-year':
      case 'this-quarter-last-year': {
        periodKey = monthNames[meetingDate.getMonth()];
        break;
      }
      
      case 'last-year': {
        const quarter = Math.floor(meetingDate.getMonth() / 3) + 1;
        periodKey = `Q${quarter}`;
        break;
      }
      
      default:
        periodKey = monthNames[meetingDate.getMonth()];
    }
    
    if (groupedData[periodKey]) {
      groupedData[periodKey].totalMood += meeting.mood_score;
      groupedData[periodKey].count += 1;
    }
  });
  
  // Convert to array and calculate averages, maintaining chronological order
  return periods.map(({ period }) => {
    const data = groupedData[period];
    return {
      period,
      mood: data.count > 0 ? Math.round((data.totalMood / data.count) * 10) / 10 : 0,
      count: data.count
    };
  });
};

export const useMoodData = (timeRange: TimeRange = 'last-6-months') => {
  const { user, userRole, getEffectiveUserId } = useAuth();
  
  return useQuery({
    queryKey: ['mood-data', timeRange, user?.id, userRole],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) throw new Error('User not authenticated');
      
      const { start, end } = getDateRange(timeRange);
      
      let query = supabase
        .from('meetings')
        .select(`
          id,
          date,
          mood_score,
          employee_id,
          manager_id,
          employees!inner(
            id,
            first_name,
            last_name,
            dedicated_people_developer
          )
        `)
        .gte('date', start.toISOString())
        .lte('date', end.toISOString())
        .not('mood_score', 'is', null);
      
      // Filter based on user role
      if (userRole === 'people_developer') {
        // People Developer sees meetings for employees under their care
        query = query.eq('employees.dedicated_people_developer', effectiveUserId);
      } else if (userRole === 'people_manager') {
        // People Manager sees meetings for their team members
        query = query.eq('manager_id', effectiveUserId);
      } else if (userRole === 'general_manager') {
        // General Manager sees all meetings (no additional filter)
      } else {
        // Employee sees only their own meetings - need to find employee record by email
        const { data: employeeRecord } = await supabase
          .from('employees')
          .select('id')
          .eq('email', user?.email)
          .single();
        
        if (employeeRecord) {
          query = query.eq('employee_id', employeeRecord.id);
        } else {
          // If no employee record found, return empty array
          return [];
        }
      }
      
      const { data: meetings, error } = await query;
      
      if (error) {
        console.error('Error fetching mood data:', error);
        throw error;
      }
      
      if (!meetings || meetings.length === 0) {
        return [];
      }
      
      return groupMeetingsByPeriod(meetings, timeRange);
    },
    enabled: !!user && !!userRole,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}; 