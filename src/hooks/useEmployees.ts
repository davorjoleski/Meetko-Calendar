import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useEmployees = () => {
  return useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('first_name', { ascending: true });
      
      if (error) {
        console.error('Error fetching employees:', error);
        throw error;
      }
      
      return data || [];
    },
  });
};

export const useDepartments = () => {
  return useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('department')
        .not('department', 'is', null)
        .order('department', { ascending: true });
      
      if (error) {
        console.error('Error fetching departments:', error);
        throw error;
      }
      
      // Get unique departments and format them
      const uniqueDepartments = [...new Set(data?.map(item => item.department) || [])];
      
      return uniqueDepartments.map(dept => ({
        value: dept,
        label: dept
      }));
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes since departments don't change often
  });
};
