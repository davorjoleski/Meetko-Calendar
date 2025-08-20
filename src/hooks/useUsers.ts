
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, full_name, role, department, position, phone, avatar_url, theme_preference, notification_settings, dashboard_layout, status, slack_user_id, slack_workspace_id, created_at, updated_at')
        .order('full_name', { ascending: true });
      
      if (error) {
        console.error('Error fetching users:', error);
        throw error;
      }
      
      return data || [];
    },
  });
};
