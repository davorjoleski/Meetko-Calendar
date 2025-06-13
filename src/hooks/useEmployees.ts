
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useEmployees = () => {
  return useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      console.log('Fetching employees...');
      
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('first_name', { ascending: true });
      
      console.log('Employee query result:', { data, error });
      console.log('Number of employees found:', data?.length || 0);
      
      if (error) {
        console.error('Error fetching employees:', error);
        throw error;
      }
      
      return data || [];
    },
  });
};
