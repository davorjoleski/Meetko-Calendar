import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export type TimeRange = 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'last-3-months' | 'last-6-months' | 'last-year' | 'this-year' | 'this-quarter-last-year' | 'mom' | 'wow' | 'custom';

interface MoodDataPoint {
  period: string;
  mood: number;
  count: number;
}

const getDateRange = (timeRange: TimeRange, customStart?: Date, customEnd?: Date) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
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
    
    case 'mom': {
      // This month vs same month last year
      return {
        start: new Date(currentYear, currentMonth, 1),
        end: new Date(currentYear, currentMonth + 1, 0)
      };
    }
    
    case 'wow': {
      // This week vs previous week
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);
      return { start: startOfWeek, end: endOfWeek };
    }
    
    case 'custom':
      if (customStart && customEnd) {
        const start = new Date(customStart);
        start.setHours(0, 0, 0, 0);
        const end = new Date(customEnd);
        end.setHours(23, 59, 59, 999);
        return { start, end };
      }
      // Fallback to last 6 months if custom dates not provided
      return {
        start: new Date(currentYear, currentMonth - 6, 1),
        end: now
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
    case 'this-week':
    case 'last-week':
    case 'wow': {
      // Generate days for the week
      const targetDate = timeRange === 'last-week' ? 
        new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) : now;
      const startOfWeek = new Date(targetDate);
      startOfWeek.setDate(targetDate.getDate() - targetDate.getDay());
      
      for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek);
        day.setDate(startOfWeek.getDate() + i);
        periods.push({
          period: day.toLocaleDateString('en-US', { weekday: 'short' }),
          monthIndex: day.getMonth(),
          year: day.getFullYear()
        });
      }
      break;
    }
    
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
    
    case 'mom': {
      // Generate weeks for current month
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      for (let week = 1; week <= Math.ceil(daysInMonth / 7); week++) {
        periods.push({
          period: `Week ${week}`,
          monthIndex: now.getMonth(),
          year: now.getFullYear()
        });
      }
      break;
    }
    
    case 'custom': {
      // For custom ranges, generate appropriate periods based on the range duration
      const startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1); // fallback
      const endDate = now;
      
      // Calculate the duration to decide on period granularity
      const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 7) {
        // For week or less, show days
        for (let i = 0; i < diffDays; i++) {
          const day = new Date(startDate);
          day.setDate(startDate.getDate() + i);
          periods.push({
            period: day.toLocaleDateString('en-US', { weekday: 'short' }),
            monthIndex: day.getMonth(),
            year: day.getFullYear()
          });
        }
      } else if (diffDays <= 31) {
        // For month or less, show weeks
        for (let week = 1; week <= Math.ceil(diffDays / 7); week++) {
          periods.push({
            period: `Week ${week}`,
            monthIndex: startDate.getMonth(),
            year: startDate.getFullYear()
          });
        }
      } else {
        // For longer periods, show months
        let current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
        while (current <= endDate) {
          periods.push({
            period: monthNames[current.getMonth()],
            monthIndex: current.getMonth(),
            year: current.getFullYear()
          });
          current.setMonth(current.getMonth() + 1);
        }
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
    case 'this-week':
    case 'last-week':
    case 'wow': {
      periodKey = meetingDate.toLocaleDateString('en-US', { weekday: 'short' });
      break;
    }
    
    case 'this-month':
    case 'last-month':
    case 'mom': {
      const weekNumber = Math.ceil(meetingDate.getDate() / 7);
      periodKey = `Week ${weekNumber}`;
      break;
    }
    
    case 'last-3-months':
    case 'last-6-months':
    case 'this-year':
    case 'this-quarter-last-year':
    case 'custom': {
      // Determine period key based on the custom range duration
      // This logic should match the period generation logic
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1); // fallback
      const endDate = now;
      const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 7) {
        periodKey = meetingDate.toLocaleDateString('en-US', { weekday: 'short' });
      } else if (diffDays <= 31) {
        const weekNumber = Math.ceil(meetingDate.getDate() / 7);
        periodKey = `Week ${weekNumber}`;
      } else {
        periodKey = monthNames[meetingDate.getMonth()];
      }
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

export const useCompanyMoodData = (timeRange: TimeRange = 'last-6-months', customStart?: Date, customEnd?: Date) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['company-mood-data', timeRange, customStart, customEnd],
    queryFn: async () => {
      if (!user) throw new Error('User not authenticated');
      
      const { start, end } = getDateRange(timeRange, customStart, customEnd);
      
      // For MOM and WOW, we need to fetch comparison data too
      let comparisonData = null;
      
      if (timeRange === 'mom') {
        // Get same month last year for comparison
        const now = new Date();
        const lastYearStart = new Date(now.getFullYear() - 1, now.getMonth(), 1);
        const lastYearEnd = new Date(now.getFullYear() - 1, now.getMonth() + 1, 0);
        
        const { data: comparisonMeetings } = await supabase
          .from('meetings')
          .select('id, date, mood_score')
          .gte('date', lastYearStart.toISOString())
          .lte('date', lastYearEnd.toISOString())
          .not('mood_score', 'is', null);
        
        if (comparisonMeetings) {
          const totalMood = comparisonMeetings.reduce((sum, m) => sum + m.mood_score, 0);
          comparisonData = {
            averageMood: comparisonMeetings.length > 0 ? totalMood / comparisonMeetings.length : 0,
            count: comparisonMeetings.length,
            period: 'Same month last year'
          };
        }
      } else if (timeRange === 'wow') {
        // Get previous week for comparison
        const now = new Date();
        const startOfLastWeek = new Date(now);
        startOfLastWeek.setDate(now.getDate() - now.getDay() - 7);
        startOfLastWeek.setHours(0, 0, 0, 0);
        const endOfLastWeek = new Date(startOfLastWeek);
        endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
        endOfLastWeek.setHours(23, 59, 59, 999);
        
        const { data: comparisonMeetings } = await supabase
          .from('meetings')
          .select('id, date, mood_score')
          .gte('date', startOfLastWeek.toISOString())
          .lte('date', endOfLastWeek.toISOString())
          .not('mood_score', 'is', null);
        
        if (comparisonMeetings) {
          const totalMood = comparisonMeetings.reduce((sum, m) => sum + m.mood_score, 0);
          comparisonData = {
            averageMood: comparisonMeetings.length > 0 ? totalMood / comparisonMeetings.length : 0,
            count: comparisonMeetings.length,
            period: 'Previous week'
          };
        }
      }
      
      // Fetch all meetings for the selected period (no role-based filtering)
      const { data: meetings, error } = await supabase
        .from('meetings')
        .select('id, date, mood_score')
        .gte('date', start.toISOString())
        .lte('date', end.toISOString())
        .not('mood_score', 'is', null);
      
      if (error) {
        console.error('Error fetching company mood data:', error);
        throw error;
      }
      
      if (!meetings || meetings.length === 0) {
        return { chartData: [], comparisonData };
      }
      
      const chartData = groupMeetingsByPeriod(meetings, timeRange);
      return { chartData, comparisonData };
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}; 