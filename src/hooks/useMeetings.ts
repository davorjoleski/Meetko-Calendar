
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

      // Query the meetings table and join with users and employees tables
      let query = supabase
        .from('meetings')
        .select(`
          *,
          manager:manager_id(full_name, email, role),
          employee:employee_id(first_name, last_name, email, position, department),
          meeting_topics(topic, notes),
          action_items(id, description, status, due_date)
        `)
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
      
      const { data, error } = await query;
      
      console.log('Meeting query result:', { data, error });
      console.log('Number of meetings found:', data?.length || 0);
      
      if (error) {
        console.error('Error fetching meetings:', error);
        throw error;
      }
      
      // Transform the data to match the expected format
      const transformedData = data?.map(meeting => ({
        id: meeting.id,
        date: meeting.date,
        summary: meeting.summary,
        mood_score: meeting.mood_score,
        manager_name: meeting.manager?.full_name,
        manager_email: meeting.manager?.email,
        employee_name: meeting.employee ? `${meeting.employee.first_name} ${meeting.employee.last_name || ''}`.trim() : '',
        employee_email: meeting.employee?.email,
        position: meeting.employee?.position,
        department: meeting.employee?.department,
        topic_count: meeting.meeting_topics?.length || 0,
        action_item_count: meeting.action_items?.length || 0,
        completed_action_items: meeting.action_items?.filter(item => item.status === 'completed').length || 0,
        pending_action_items: meeting.action_items?.filter(item => item.status === 'pending').length || 0,
        overdue_action_items: meeting.action_items?.filter(item => item.status === 'overdue').length || 0,
      })) || [];
      
      console.log('Transformed meetings data:', transformedData);
      return transformedData;
    },
    enabled: !!user, // Only run query when user is available
  });
};
