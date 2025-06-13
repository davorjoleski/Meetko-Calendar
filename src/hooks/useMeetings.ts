
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export const useMeetings = () => {
  const { user, userRole } = useAuth();
  
  return useQuery({
    queryKey: ['meetings', user?.id, userRole],
    queryFn: async () => {
      console.log('Fetching meetings with details...');
      console.log('Current user:', user);
      console.log('Current user role:', userRole);
      console.log('Current user ID:', user?.id);
      
      if (!user) {
        console.log('No user found, returning empty array');
        return [];
      }

      // First, let's try a simpler query to see if we can get basic meeting data
      let query = supabase
        .from('meetings')
        .select('*')
        .order('date', { ascending: false });

      // Filter based on user role and ID
      if (userRole === 'people_developer' || userRole === 'people_manager') {
        // For people developers and managers, show meetings where they are the manager
        console.log('Filtering meetings for manager ID:', user.id);
        query = query.eq('manager_id', user.id);
      } else if (userRole === 'employee') {
        // For employees, show meetings where they are the employee
        console.log('Filtering meetings for employee ID:', user.id);
        query = query.eq('employee_id', user.id);
      }
      // For general_manager, show all meetings (no filter)
      
      const { data: meetings, error } = await query;
      
      console.log('Basic meeting query result:', { data: meetings, error });
      console.log('Number of meetings found:', meetings?.length || 0);
      
      if (error) {
        console.error('Error fetching meetings:', error);
        throw error;
      }

      if (!meetings || meetings.length === 0) {
        console.log('No meetings found for this user');
        return [];
      }

      // Now let's get additional data for each meeting
      const enrichedMeetings = await Promise.all(
        meetings.map(async (meeting) => {
          // Get manager details
          const { data: manager } = await supabase
            .from('users')
            .select('full_name, email, role')
            .eq('id', meeting.manager_id)
            .single();

          // Get employee details  
          const { data: employee } = await supabase
            .from('employees')
            .select('first_name, last_name, email, position, department')
            .eq('id', meeting.employee_id)
            .single();

          // Get meeting topics count
          const { data: topics } = await supabase
            .from('meeting_topics')
            .select('id')
            .eq('meeting_id', meeting.id);

          // Get action items
          const { data: actionItems } = await supabase
            .from('action_items')
            .select('id, status')
            .eq('meeting_id', meeting.id);

          return {
            id: meeting.id,
            date: meeting.date,
            summary: meeting.summary,
            mood_score: meeting.mood_score,
            manager_name: manager?.full_name || 'Unknown Manager',
            manager_email: manager?.email || '',
            employee_name: employee ? `${employee.first_name} ${employee.last_name || ''}`.trim() : 'Unknown Employee',
            employee_email: employee?.email || '',
            position: employee?.position || '',
            department: employee?.department || '',
            topic_count: topics?.length || 0,
            action_item_count: actionItems?.length || 0,
            completed_action_items: actionItems?.filter(item => item.status === 'completed').length || 0,
            pending_action_items: actionItems?.filter(item => item.status === 'pending').length || 0,
            overdue_action_items: actionItems?.filter(item => item.status === 'overdue').length || 0,
          };
        })
      );
      
      console.log('Enriched meetings data:', enrichedMeetings);
      return enrichedMeetings;
    },
    enabled: !!user, // Only run query when user is available
  });
};
