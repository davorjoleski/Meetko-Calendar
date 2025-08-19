import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const usePendingActionItems = () => {
  const { user, getEffectiveUserId } = useAuth();
  
  return useQuery({
    queryKey: ['pendingActionItems', user?.id],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) {
        return [];
      }

      // Query the dedicated action_points table for pending items
      const { data: actionPoints, error } = await supabase
        .from('action_points')
        .select(`
          id,
          title,
          description,
          status,
          priority,
          urgency,
          due_date,
          created_at,
          meeting_id,
          owner_id,
          meetings!inner(
            id,
            date,
            manager_id,
            employee_id,
            employee:employees!meetings_employee_id_fkey(
              first_name,
              last_name,
              email
            )
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pending action items:', error);
        throw error;
      }

      // Filter based on user role and permissions
      const filteredActionPoints = actionPoints?.filter(actionPoint => {
        const meeting = actionPoint.meetings;
        if (!meeting) return false;

        // User can see action points if they are:
        // 1. The owner of the action point
        // 2. The manager who conducted the meeting
        // 3. The employee who was in the meeting
        return (
          actionPoint.owner_id === effectiveUserId ||
          meeting.manager_id === effectiveUserId ||
          meeting.employee_id === effectiveUserId
        );
      }) || [];

      // Transform the data to match the expected format
      const transformedItems = filteredActionPoints.map(actionPoint => {
        const meeting = actionPoint.meetings;
        const employee = meeting?.employee;
        
        return {
          id: actionPoint.id,
          description: actionPoint.title,
          notes: actionPoint.description || '',
          status: actionPoint.status,
          priority: actionPoint.priority || 'medium',
          urgency: actionPoint.urgency || 'medium',
          due_date: actionPoint.due_date,
          created_at: actionPoint.created_at,
          meeting_id: actionPoint.meeting_id,
          meeting_date: meeting?.date,
          employee_name: employee ? `${employee.first_name} ${employee.last_name}`.trim() : 'Unknown Employee',
          employee_email: employee?.email || '',
        };
      });

      return transformedItems;
    },
    enabled: !!user,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export default usePendingActionItems;