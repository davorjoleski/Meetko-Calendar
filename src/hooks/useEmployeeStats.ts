
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { subMonths, startOfMonth, endOfMonth, formatISO } from 'date-fns';

interface MeetingStats {
  totalMeetingsLast3Months: number;
  lastMeetingMood: number | null;
  lastMeetingStatus: string | null;
}

interface TimelineStats {
  totalEventsLastMonth: number;
}

export const useEmployeeStats = (employeeId: string | undefined) => {
  return useQuery({
    queryKey: ['employeeStats', employeeId],
    queryFn: async (): Promise<{ meetingStats: MeetingStats; timelineStats: TimelineStats } | null> => {
      if (!employeeId) return null;

      const threeMonthsAgo = subMonths(new Date(), 3);
      const lastMonthStart = startOfMonth(subMonths(new Date(), 1));
      const lastMonthEnd = endOfMonth(subMonths(new Date(), 1));

      // Fetch meeting stats
      const { data: meetingsData, error: meetingsError } = await supabase
        .from('meetings')
        .select('date, mood_score, status')
        .eq('employee_id', employeeId)
        .order('date', { ascending: false });

      if (meetingsError) {
        console.error('Error fetching meeting stats:', meetingsError);
        throw meetingsError;
      }

      const meetingsLast3Months = meetingsData?.filter(
        (m) => new Date(m.date) >= threeMonthsAgo
      ) || [];
      
      const lastMeeting = meetingsData && meetingsData.length > 0 ? meetingsData[0] : null;

      const meetingStats: MeetingStats = {
        totalMeetingsLast3Months: meetingsLast3Months.length,
        lastMeetingMood: lastMeeting?.mood_score ?? null,
        lastMeetingStatus: lastMeeting?.status ?? null,
      };

      // Fetch timeline event stats
      const { count: timelineEventsCount, error: timelineError } = await supabase
        .from('employee_timeline_events')
        .select('*', { count: 'exact', head: true })
        .eq('employee_id', employeeId)
        .gte('event_date', formatISO(lastMonthStart))
        .lte('event_date', formatISO(lastMonthEnd));

      if (timelineError) {
        console.error('Error fetching timeline event stats:', timelineError);
        throw timelineError;
      }

      const timelineStats: TimelineStats = {
        totalEventsLastMonth: timelineEventsCount ?? 0,
      };

      return { meetingStats, timelineStats };
    },
    enabled: !!employeeId,
  });
};
