import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../integrations/supabase/client'
import { useAuth } from './useAuth'
import { useToast } from './use-toast'
import type { 
  ActionPoint, 
  ActionPointInsert, 
  ActionPointUpdate, 
  ActionPointWithRelations,
  ActionPointStatus,
  PriorityLevel 
} from '../integrations/supabase/types'

interface UseActionPointsOptions {
  meetingId?: string
  ownerId?: string
  assignedById?: string
  status?: ActionPointStatus[]
  priority?: PriorityLevel[]
  includeCompleted?: boolean
  sortBy?: 'created_at' | 'due_date' | 'priority' | 'status'
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
}

interface CreateActionPointData {
  meetingId: string
  title: string
  description?: string
  ownerId?: string
  priority?: PriorityLevel
  dueDate?: string
  estimatedHours?: number
  tags?: string[]
  impactedParticipants?: string[]
  dependsOnActionIds?: string[]
  comments?: string
}

interface UpdateActionPointData {
  title?: string
  description?: string
  ownerId?: string
  priority?: PriorityLevel
  dueDate?: string
  estimatedHours?: number
  status?: ActionPointStatus
  completionPercentage?: number
  tags?: string[]
  impactedParticipants?: string[]
  dependsOnActionIds?: string[]
  blocksActionIds?: string[]
  comments?: string
  reason?: string
}

export const useActionPoints = (options: UseActionPointsOptions = {}) => {
  const { getEffectiveUserId } = useAuth()

  return useQuery({
    queryKey: ['actionPoints', options],
    queryFn: async (): Promise<{ data: ActionPointWithRelations[], count: number }> => {
      const effectiveUserId = getEffectiveUserId()
      
      const page = options.page || 1
      const limit = options.limit || 20
      const from = (page - 1) * limit
      const to = from + limit - 1

      let query = supabase
        .from('action_points')
        .select(`
          *,
          meeting:meetings!action_points_meeting_id_fkey(
            id,
            summary,
            date,
            agenda,
            meeting_type_id,
            meeting_types:meeting_types!meetings_meeting_type_id_fkey(
              id,
              name,
              description
            ),
            organizer:users!meetings_manager_id_fkey(id, email, full_name),
            participant:employees!meetings_employee_id_fkey(id, first_name, last_name, email, department)
          ),
          owner:users!action_points_owner_id_fkey(*),
          assigned_by:users!action_points_assigned_by_id_fkey(*),
          created_by:users!action_points_created_by_id_fkey(*),
          last_updated_by:users!action_points_last_updated_by_id_fkey(*),
          original_assigned_by:users!action_points_original_assigned_by_id_fkey(*),
          reassigned_by:users!action_points_reassigned_by_id_fkey(*)
        `, { count: 'exact' })

      // Apply filters
      if (options.meetingId) {
        query = query.eq('meeting_id', options.meetingId)
      }

      if (options.ownerId && options.assignedById) {
        query = query.or(`owner_id.eq.${options.ownerId},assigned_by_id.eq.${options.assignedById}`)
      } else if (options.ownerId) {
        query = query.eq('owner_id', options.ownerId)
      } else if (options.assignedById) {
        query = query.eq('assigned_by_id', options.assignedById)
      }

      if (options.status && options.status.length > 0) {
        query = query.in('status', options.status)
      } else if (!options.includeCompleted) {
        query = query.neq('status', 'completed')
      }

      if (options.priority && options.priority.length > 0) {
        query = query.in('priority', options.priority)
      }

      // Apply sorting
      const sortBy = options.sortBy || 'created_at'
      const sortOrder = options.sortOrder || 'desc'
      
      if (sortBy === 'priority') {
        // Custom priority sorting: critical > high > medium > low
        query = query.order('priority', { 
          ascending: sortOrder === 'asc',
          foreignTable: undefined,
          nullsFirst: false 
        })
      } else {
        query = query.order(sortBy, { ascending: sortOrder === 'asc' })
      }

      // Apply pagination
      query = query.range(from, to)

      const { data, error, count } = await query

      if (error) {
        console.error('Error fetching action points:', error)
        throw error
      }

      return { data: (data || []) as ActionPointWithRelations[], count: count || 0 }
    },
    enabled: !!getEffectiveUserId(),
  })
}

export const useActionPoint = (actionPointId: string) => {
  return useQuery({
    queryKey: ['actionPoint', actionPointId],
    queryFn: async (): Promise<ActionPointWithRelations | null> => {
      const { data, error } = await supabase
        .from('action_points')
        .select(`
          *,
          meeting:meetings!action_points_meeting_id_fkey(
            id,
            summary,
            date,
            agenda,
            meeting_type_id,
            meeting_types:meeting_types!meetings_meeting_type_id_fkey(
              id,
              name,
              description
            ),
            organizer:users!meetings_manager_id_fkey(id, email, full_name),
            participant:employees!meetings_employee_id_fkey(id, first_name, last_name, email, department)
          ),
          owner:users!action_points_owner_id_fkey(*),
          assigned_by:users!action_points_assigned_by_id_fkey(*),
          created_by:users!action_points_created_by_id_fkey(*),
          last_updated_by:users!action_points_last_updated_by_id_fkey(*),
          original_assigned_by:users!action_points_original_assigned_by_id_fkey(*),
          reassigned_by:users!action_points_reassigned_by_id_fkey(*),

          action_point_status_history:action_point_status_history(
            *,
            changed_by:users(*)
          )
        `)
        .eq('id', actionPointId)
        .single()

      if (error) {
        console.error('Error fetching action point:', error)
        throw error
      }

      return data as ActionPointWithRelations | null
    },
    enabled: !!actionPointId,
  })
}

export const useCreateActionPoint = () => {
  const { getEffectiveUserId } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateActionPointData): Promise<ActionPoint> => {
      const effectiveUserId = getEffectiveUserId()

      const actionPointData: ActionPointInsert = {
        meeting_id: data.meetingId,
        title: data.title,
        description: data.description,
        owner_id: data.ownerId || effectiveUserId,
        assigned_by_id: effectiveUserId,
        created_by_id: effectiveUserId,
        last_updated_by_id: effectiveUserId,
        priority: data.priority || 'medium',

        due_date: data.dueDate,
        estimated_hours: data.estimatedHours,
        tags: data.tags || [],
        impacted_participants: data.impactedParticipants || [],
        depends_on_action_ids: data.dependsOnActionIds || [],
        comments: data.comments,
        status: 'pending',
        completion_percentage: 0,
      }

      const { data: actionPoint, error } = await supabase
        .from('action_points')
        .insert(actionPointData)
        .select()
        .single()

      if (error) {
        console.error('Error creating action point:', error)
        throw error
      }

      return actionPoint
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['actionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['actionPoint', data.id] })
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] })
      
      toast({
        title: 'Action Point Created',
        description: `Action point "${data.title}" has been created successfully.`,
      })
    },
    onError: (error) => {
      console.error('Error creating action point:', error)
      toast({
        title: 'Error',
        description: 'Failed to create action point. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useUpdateActionPoint = () => {
  const { getEffectiveUserId } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ 
      actionPointId, 
      updates, 
      reason 
    }: { 
      actionPointId: string
      updates: UpdateActionPointData
      reason?: string 
    }): Promise<ActionPoint> => {
      const effectiveUserId = getEffectiveUserId()

      const updateData: ActionPointUpdate = {
        title: updates.title,
        description: updates.description,
        owner_id: updates.ownerId,
        priority: updates.priority,
        due_date: updates.dueDate,
        estimated_hours: updates.estimatedHours,
        status: updates.status,
        completion_percentage: updates.completionPercentage,
        tags: updates.tags,
        impacted_participants: updates.impactedParticipants,
        depends_on_action_ids: updates.dependsOnActionIds,
        blocks_action_ids: updates.blocksActionIds,
        comments: updates.comments,
        last_updated_by_id: effectiveUserId,
      }

      // Handle status-specific updates
      if (updates.status === 'completed') {
        updateData.completed_at = new Date().toISOString()
        updateData.completion_percentage = 100
      } else if (updates.status === 'cancelled') {
        updateData.cancelled_at = new Date().toISOString()
      }

      const { data: actionPoint, error } = await supabase
        .from('action_points')
        .update(updateData)
        .eq('id', actionPointId)
        .select()
        .single()

      if (error) {
        console.error('Error updating action point:', error)
        throw error
      }

      return actionPoint
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['actionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['actionPoint', data.id] })
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] })
      
      toast({
        title: 'Action Point Updated',
        description: `Action point "${data.title}" has been updated successfully.`,
      })
    },
    onError: (error) => {
      console.error('Error updating action point:', error)
      toast({
        title: 'Error',
        description: 'Failed to update action point. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useDeleteActionPoint = () => {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (actionPointId: string): Promise<void> => {
      const { error } = await supabase
        .from('action_points')
        .delete()
        .eq('id', actionPointId)

      if (error) {
        console.error('Error deleting action point:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['actionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] })
      
      toast({
        title: 'Action Point Deleted',
        description: 'Action point has been deleted successfully.',
      })
    },
    onError: (error) => {
      console.error('Error deleting action point:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete action point. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useActionPointsByMeeting = (meetingId: string) => {
  const result = useActionPoints({ meetingId, includeCompleted: true, limit: 1000 })
  return {
    ...result,
    data: result.data?.data || []
  }
}

export const useMyActionPoints = () => {
  const { getEffectiveUserId } = useAuth()
  const result = useActionPoints({ 
    ownerId: getEffectiveUserId(), 
    includeCompleted: false,
    sortBy: 'due_date',
    sortOrder: 'asc',
    limit: 1000
  })
  return {
    ...result,
    data: result.data?.data || []
  }
}

export const useOverdueActionPoints = () => {
  const { getEffectiveUserId } = useAuth()

  return useQuery({
    queryKey: ['overdueActionPoints', getEffectiveUserId()],
    queryFn: async (): Promise<ActionPointWithRelations[]> => {
      const now = new Date().toISOString()
      
      const { data, error } = await supabase
        .from('action_points')
        .select(`
          *,
          meeting:meetings!action_points_meeting_id_fkey(
            id,
            summary,
            date,
            agenda,
            meeting_type_id,
            meeting_types:meeting_types!meetings_meeting_type_id_fkey(
              id,
              name,
              description
            ),
            organizer:users!meetings_manager_id_fkey(id, email, full_name),
            participant:employees!meetings_employee_id_fkey(id, first_name, last_name, email, department)
          ),
          owner:users!action_points_owner_id_fkey(*),
          assigned_by:users!action_points_assigned_by_id_fkey(*),
          original_assigned_by:users!action_points_original_assigned_by_id_fkey(*),
          reassigned_by:users!action_points_reassigned_by_id_fkey(*)
        `)
        .lt('due_date', now)
        .in('status', ['pending', 'in_progress'])
        .order('due_date', { ascending: true })

      if (error) {
        console.error('Error fetching overdue action points:', error)
        throw error
      }

      return (data || []) as ActionPointWithRelations[]
    },
    enabled: !!getEffectiveUserId(),
  })
}

export const useActionPointStats = (options: { userId?: string; timeRange?: 'week' | 'month' | 'quarter' } = {}) => {
  const { getEffectiveUserId } = useAuth()

  return useQuery({
    queryKey: ['actionPointStats', options],
    queryFn: async () => {
      const userId = options.userId || getEffectiveUserId()
      
      // Calculate date range
      const now = new Date()
      const startDate = new Date()
      
      switch (options.timeRange) {
        case 'week':
          startDate.setDate(now.getDate() - 7)
          break
        case 'month':
          startDate.setMonth(now.getMonth() - 1)
          break
        case 'quarter':
          startDate.setMonth(now.getMonth() - 3)
          break
        default:
          startDate.setMonth(now.getMonth() - 1) // Default to month
      }

      const { data, error } = await supabase
        .from('action_points')
        .select('status, priority, due_date, completed_at, created_at')
        .or(`owner_id.eq.${userId},assigned_by_id.eq.${userId}`)
        .gte('created_at', startDate.toISOString())

      if (error) {
        console.error('Error fetching action point stats:', error)
        throw error
      }

      const stats = {
        total: data.length,
        pending: data.filter(ap => ap.status === 'pending').length,
        inProgress: data.filter(ap => ap.status === 'in_progress').length,
        completed: data.filter(ap => ap.status === 'completed').length,
        cancelled: data.filter(ap => ap.status === 'cancelled').length,
        overdue: data.filter(ap => 
          ap.due_date && 
          new Date(ap.due_date) < now && 
          !['completed', 'cancelled'].includes(ap.status || '')
        ).length,
        byPriority: {
          critical: data.filter(ap => ap.priority === 'critical').length,
          high: data.filter(ap => ap.priority === 'high').length,
          medium: data.filter(ap => ap.priority === 'medium').length,
          low: data.filter(ap => ap.priority === 'low').length,
        },
        completionRate: data.length > 0 
          ? Math.round((data.filter(ap => ap.status === 'completed').length / data.length) * 100)
          : 0,
        avgCompletionTime: (() => {
          const completedItems = data.filter(ap => ap.status === 'completed' && ap.completed_at)
          if (completedItems.length === 0) return 0
          
          const totalDays = completedItems.reduce((sum, ap) => {
            const created = new Date(ap.created_at || '')
            const completed = new Date(ap.completed_at || '')
            const daysDiff = Math.ceil((completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
            return sum + daysDiff
          }, 0)
          
          return Math.round(totalDays / completedItems.length)
        })(),
      }

      return stats
    },
    enabled: !!getEffectiveUserId(),
  })
}

export const useCompleteActionPoint = () => {
  const updateActionPoint = useUpdateActionPoint()

  return useMutation({
    mutationFn: async ({ 
      actionPointId, 
      reason 
    }: { 
      actionPointId: string
      reason?: string 
    }) => {
      return updateActionPoint.mutateAsync({
        actionPointId,
        updates: {
          status: 'completed',
          completionPercentage: 100,
        },
        reason: reason || 'Marked as completed',
      })
    },
  })
}

export const useAssignActionPoint = () => {
  const updateActionPoint = useUpdateActionPoint()

  return useMutation({
    mutationFn: async ({ 
      actionPointId, 
      ownerId, 
      reason 
    }: { 
      actionPointId: string
      ownerId: string
      reason?: string 
    }) => {
      return updateActionPoint.mutateAsync({
        actionPointId,
        updates: { ownerId },
        reason: reason || `Assigned to new owner`,
      })
    },
  })
}

export const useCriticalActionPoints = (options: { userId?: string } = {}) => {
  const { getEffectiveUserId } = useAuth()

  return useQuery({
    queryKey: ['criticalActionPoints', options.userId],
    queryFn: async (): Promise<ActionPointWithRelations[]> => {
      const userId = options.userId
      
      let query = supabase
        .from('action_points')
        .select(`
          *,
          meeting:meetings!action_points_meeting_id_fkey(
            id,
            summary,
            date,
            agenda,
            meeting_type_id,
            meeting_types:meeting_types!meetings_meeting_type_id_fkey(
              id,
              name,
              description
            ),
            organizer:users!meetings_manager_id_fkey(id, email, full_name),
            participant:employees!meetings_employee_id_fkey(id, first_name, last_name, email, department)
          ),
          owner:users!action_points_owner_id_fkey(*),
          assigned_by:users!action_points_assigned_by_id_fkey(*),
          original_assigned_by:users!action_points_original_assigned_by_id_fkey(*),
          reassigned_by:users!action_points_reassigned_by_id_fkey(*)
        `)
        .eq('priority', 'critical')
        .in('status', ['pending', 'in_progress'])
        .order('created_at', { ascending: false })

      // If userId is provided, filter by owner or assigned_by
      if (userId) {
        query = query.or(`owner_id.eq.${userId},assigned_by_id.eq.${userId}`)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching critical action points:', error)
        throw error
      }

      return (data || []) as ActionPointWithRelations[]
    },
    enabled: !!getEffectiveUserId(),
  })
}

export const useBulkUpdateActionPoints = () => {
  const { getEffectiveUserId } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ 
      actionPointIds, 
      updates 
    }: { 
      actionPointIds: string[]
      updates: Partial<ActionPointUpdate>
    }) => {
      const effectiveUserId = getEffectiveUserId()
      
      const updateData = {
        ...updates,
        last_updated_by_id: effectiveUserId,
      }

      const { data, error } = await supabase
        .from('action_points')
        .update(updateData)
        .in('id', actionPointIds)
        .select()

      if (error) {
        console.error('Error bulk updating action points:', error)
        throw error
      }

      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['actionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] })
      
      toast({
        title: 'Action Points Updated',
        description: `${data.length} action points have been updated successfully.`,
      })
    },
    onError: (error) => {
      console.error('Error bulk updating action points:', error)
      toast({
        title: 'Error',
        description: 'Failed to update action points. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useReassignActionPoint = () => {
  const { getEffectiveUserId } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ 
      actionPointId, 
      newManagerId, 
      reason 
    }: { 
      actionPointId: string
      newManagerId: string
      reason: string 
    }): Promise<ActionPoint> => {
      const effectiveUserId = getEffectiveUserId()

      // Get the current action point to preserve original assigned_by if not already set
      const { data: currentActionPoint, error: fetchError } = await supabase
        .from('action_points')
        .select('original_assigned_by_id, assigned_by_id')
        .eq('id', actionPointId)
        .single()

      if (fetchError) {
        console.error('Error fetching action point:', fetchError)
        throw fetchError
      }

      const updateData: ActionPointUpdate = {
        assigned_by_id: newManagerId,
        original_assigned_by_id: currentActionPoint.original_assigned_by_id || currentActionPoint.assigned_by_id,
        reassigned_at: new Date().toISOString(),
        reassigned_by_id: effectiveUserId,
        reassignment_reason: reason,
        last_updated_by_id: effectiveUserId,
      }

      const { data: actionPoint, error } = await supabase
        .from('action_points')
        .update(updateData)
        .eq('id', actionPointId)
        .select()
        .single()

      if (error) {
        console.error('Error reassigning action point:', error)
        throw error
      }

      return actionPoint
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['actionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['actionPoint', data.id] })
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] })
      queryClient.invalidateQueries({ queryKey: ['reassignedActionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['criticalActionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['overdueActionPoints'] })
      queryClient.invalidateQueries({ queryKey: ['actionPointStats'] })
      
      toast({
        title: 'Action Point Reassigned',
        description: `Action point "${data.title}" has been reassigned successfully.`,
      })
    },
    onError: (error) => {
      console.error('Error reassigning action point:', error)
      toast({
        title: 'Error',
        description: 'Failed to reassign action point. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useReassignedActionPoints = (options: { userId?: string } = {}) => {
  const { getEffectiveUserId } = useAuth()

  return useQuery({
    queryKey: ['reassignedActionPoints', options.userId],
    queryFn: async (): Promise<ActionPointWithRelations[]> => {
      const userId = options.userId || getEffectiveUserId()
      
      const { data, error } = await supabase
        .from('action_points')
        .select(`
          *,
          meeting:meetings!action_points_meeting_id_fkey(
            id,
            summary,
            date,
            agenda,
            meeting_type_id,
            meeting_types:meeting_types!meetings_meeting_type_id_fkey(
              id,
              name,
              description
            ),
            organizer:users!meetings_manager_id_fkey(id, email, full_name),
            participant:employees!meetings_employee_id_fkey(id, first_name, last_name, email, department)
          ),
          owner:users!action_points_owner_id_fkey(*),
          assigned_by:users!action_points_assigned_by_id_fkey(*),
          created_by:users!action_points_created_by_id_fkey(*),
          last_updated_by:users!action_points_last_updated_by_id_fkey(*),
          original_assigned_by:users!action_points_original_assigned_by_id_fkey(*),
          reassigned_by:users!action_points_reassigned_by_id_fkey(*)
        `)
        .eq('reassigned_by_id', userId)
        .not('reassigned_at', 'is', null)
        .order('reassigned_at', { ascending: false })

      if (error) {
        console.error('Error fetching reassigned action points:', error)
        throw error
      }

      return (data || []) as ActionPointWithRelations[]
    },
    enabled: !!getEffectiveUserId(),
  })
}
