import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../integrations/supabase/client'
import { useAuth } from './useAuth'
import { useToast } from './use-toast'
import type { 
  ActionPointComment, 
  ActionPointCommentInsert, 
  ActionPointCommentWithUser 
} from '../integrations/supabase/types'

interface CreateCommentData {
  actionPointId: string
  comment: string
  isInternal?: boolean
}

export const useActionPointComments = (actionPointId: string) => {
  return useQuery({
    queryKey: ['actionPointComments', actionPointId],
    queryFn: async (): Promise<ActionPointCommentWithUser[]> => {
      const { data, error } = await supabase
        .from('action_point_comments')
        .select(`
          *,
          user:users(id, full_name, email, avatar_url)
        `)
        .eq('action_point_id', actionPointId)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching action point comments:', error)
        throw error
      }

      return data || []
    },
    enabled: !!actionPointId,
  })
}

export const useCreateActionPointComment = () => {
  const { getEffectiveUserId } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateCommentData): Promise<ActionPointComment> => {
      const effectiveUserId = getEffectiveUserId()

      const commentData: ActionPointCommentInsert = {
        action_point_id: data.actionPointId,
        user_id: effectiveUserId,
        comment: data.comment,
        is_internal: data.isInternal || false,
      }

      const { data: comment, error } = await supabase
        .from('action_point_comments')
        .insert(commentData)
        .select()
        .single()

      if (error) {
        console.error('Error creating comment:', error)
        throw error
      }

      return comment
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: ['actionPointComments', data.action_point_id] 
      })
      queryClient.invalidateQueries({ 
        queryKey: ['actionPoint', data.action_point_id] 
      })
      
      toast({
        title: 'Comment Added',
        description: 'Your comment has been added successfully.',
      })
    },
    onError: (error) => {
      console.error('Error creating comment:', error)
      toast({
        title: 'Error',
        description: 'Failed to add comment. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useDeleteActionPointComment = () => {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (commentId: string): Promise<void> => {
      const { error } = await supabase
        .from('action_point_comments')
        .delete()
        .eq('id', commentId)

      if (error) {
        console.error('Error deleting comment:', error)
        throw error
      }
    },
    onSuccess: (_, commentId) => {
      queryClient.invalidateQueries({ queryKey: ['actionPointComments'] })
      
      toast({
        title: 'Comment Deleted',
        description: 'Comment has been deleted successfully.',
      })
    },
    onError: (error) => {
      console.error('Error deleting comment:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete comment. Please try again.',
        variant: 'destructive',
      })
    },
  })
}
