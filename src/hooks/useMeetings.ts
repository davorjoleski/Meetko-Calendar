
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
      
      if (!user) {
        console.log('No user found, returning empty array');
        return [];
      }

      let query = supabase
        .from('meeting_details')
        .select('*')
        .order('date', { ascending: false });

      // Filter based on user role
      if (userRole === 'people_developer' || userRole === 'people_manager') {
        // For people developers and managers, show meetings where they are the manager
        console.log('Filtering meetings for manager email:', user.email);
        query = query.eq('manager_email', user.email);
      } else if (userRole === 'employee') {
        // For employees, show meetings where they are the employee
        console.log('Filtering meetings for employee email:', user.email);
        query = query.eq('employee_email', user.email);
      }
      // For general_manager, show all meetings (no filter)
      
      const { data, error } = await query;
      
      console.log('Meeting query result:', { data, error });
      console.log('Number of meetings found:', data?.length || 0);
      
      if (error) {
        console.error('Error fetching meetings:', error);
        throw error;
      }
      
      return data || [];
    },
    enabled: !!user, // Only run query when user is available
  });
};
