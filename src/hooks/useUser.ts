
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useUser = (userId?: string) => {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      if (!userId) {
        return null;
      }
      
      const { data, error } = await supabase
        .from('users')
        .select('id, email, full_name, role, department, position, phone, avatar_url, theme_preference, notification_settings, dashboard_layout, status, slack_user_id, slack_workspace_id, created_at, updated_at')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.error('Error fetching user:', error);
        throw error;
      }
      
      return data;
    },
    enabled: !!userId,
  });
};
