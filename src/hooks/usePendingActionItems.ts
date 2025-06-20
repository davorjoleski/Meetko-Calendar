import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface PendingActionItem {
  id: string;
  meetingId: string;
  type: 'topic' | 'action_item' | 'followup';
  description: string;
  notes?: string;
  priority: 'low' | 'medium' | 'high';
  urgency: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
  completed_at?: string;
  status_of_completion?: string;
  employeeName: string;
  meetingDate: string;
}

const usePendingActionItems = () => {
  const { getEffectiveUserId, user } = useAuth();

  return useQuery({
    queryKey: ['pendingActionItems', getEffectiveUserId()],
    queryFn: async () => {
      const effectiveUserId = getEffectiveUserId();
      if (!effectiveUserId) {
        throw new Error('User not authenticated');
      }

      // Fetch meetings based on user role
      let query = supabase
        .from('meetings')
        .select(`
          id,
          date,
          action_points,
          followups,
          employee:employees!meetings_employee_id_fkey(
            first_name,
            last_name
          )
        `);

      // Filter meetings based on user role
      if (user?.role === 'people_developer') {
        // People developers see meetings they personally conducted
        query = query.eq('manager_id', effectiveUserId);
      } else if (user?.role === 'people_manager') {
        // People managers see meetings they conducted
        query = query.eq('manager_id', effectiveUserId);
      } else if (user?.role === 'general_manager') {
        // General managers see all meetings
        // No additional filter needed
      } else if (user?.role === 'employee') {
        // Employees see meetings where they were the employee
        query = query.eq('employee_id', effectiveUserId);
      } else {
        // Default: see meetings they conducted
        query = query.eq('manager_id', effectiveUserId);
      }

      const { data: meetings, error } = await query;

      if (error) {
        console.error('Error fetching meetings for action items:', error);
        throw error;
      }

      const pendingItems: PendingActionItem[] = [];

      meetings?.forEach((meeting) => {
        const employeeName = meeting.employee 
          ? `${meeting.employee.first_name} ${meeting.employee.last_name}`
          : 'Unknown Employee';

        // Parse action_points (topics and action items)
        if (meeting.action_points) {
          let actionPoints: any[] = [];
          
          try {
            if (Array.isArray(meeting.action_points)) {
              actionPoints = meeting.action_points;
            } else if (typeof meeting.action_points === 'string') {
              actionPoints = JSON.parse(meeting.action_points);
            } else {
              actionPoints = [];
            }
          } catch (e) {
            console.warn('Failed to parse action_points for meeting:', meeting.id);
            actionPoints = [];
          }

          actionPoints.forEach((item) => {
            if (item.status === 'pending' || !item.status) {
              pendingItems.push({
                id: item.id || `${meeting.id}-${Math.random()}`,
                meetingId: meeting.id,
                type: item.type || 'topic',
                description: item.description || '',
                notes: item.notes || '',
                priority: item.priority || 'medium',
                urgency: item.urgency || 'medium',
                status: item.status || 'pending',
                created_at: item.created_at || meeting.date,
                completed_at: item.completed_at,
                status_of_completion: item.status_of_completion || '',
                employeeName,
                meetingDate: meeting.date
              });
            }
          });
        }

        // Parse followups
        if (meeting.followups && Array.isArray(meeting.followups)) {
          meeting.followups.forEach((item: any) => {
            if (item.status === 'pending' || !item.status) {
              pendingItems.push({
                id: item.id || `${meeting.id}-followup-${Math.random()}`,
                meetingId: meeting.id,
                type: 'followup',
                description: item.description || '',
                notes: '',
                priority: item.priority || 'medium',
                urgency: item.urgency || 'medium',
                status: item.status || 'pending',
                created_at: item.created_at || meeting.date,
                completed_at: item.completed_at,
                status_of_completion: item.status_of_completion || '',
                employeeName,
                meetingDate: meeting.date
              });
            }
          });
        }
      });

      // Sort by urgency and priority
      pendingItems.sort((a, b) => {
        const urgencyOrder = { high: 3, medium: 2, low: 1 };
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        
        const aScore = urgencyOrder[a.urgency] + priorityOrder[a.priority];
        const bScore = urgencyOrder[b.urgency] + priorityOrder[b.priority];
        
        if (aScore !== bScore) {
          return bScore - aScore; // Higher score first
        }
        
        // If same score, sort by date (newer first)
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      return pendingItems;
    },
    enabled: !!getEffectiveUserId(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
  });
};

export default usePendingActionItems; 