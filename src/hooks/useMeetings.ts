
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useMeetings = () => {
  return useQuery({
    queryKey: ['meetings'],
    queryFn: async () => {
      console.log('Fetching meetings with details...');
      
      const { data, error } = await supabase
        .from('meeting_details')
        .select('*')
        .order('date', { ascending: false });
      
      console.log('Meeting query result:', { data, error });
      console.log('Number of meetings found:', data?.length || 0);
      
      if (error) {
        console.error('Error fetching meetings:', error);
        throw error;
      }
      
      return data || [];
    },
  });
};
