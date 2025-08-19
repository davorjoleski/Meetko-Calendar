import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'

import { Textarea } from '../ui/textarea'
import { Calendar, Clock, MessageSquare, User, AlertTriangle, CheckCircle2, Play, Pause, X } from 'lucide-react'
import { useUpdateActionPoint } from '../../hooks/useActionPoints'
import { useActionPointComments, useCreateActionPointComment } from '../../hooks/useActionPointComments'
import type { ActionPointWithRelations, ActionPointStatus, PriorityLevel } from '../../integrations/supabase/types'
import { formatDistanceToNow } from 'date-fns'

interface ActionPointCardProps {
  actionPoint: ActionPointWithRelations
  showMeetingInfo?: boolean
  compact?: boolean
  onEdit?: () => void

}

export const ActionPointCard = ({ 
  actionPoint, 
  showMeetingInfo = false, 
  compact = false,
  onEdit,

}: ActionPointCardProps) => {
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [isAddingComment, setIsAddingComment] = useState(false)
  
  const updateActionPoint = useUpdateActionPoint()
  const createComment = useCreateActionPointComment()
  const { data: comments = [] } = useActionPointComments(actionPoint.id)

  const handleStatusChange = async (newStatus: ActionPointStatus) => {
    await updateActionPoint.mutateAsync({
      actionPointId: actionPoint.id,
      updates: { status: newStatus },
      reason: `Status changed to ${newStatus}`,
    })
  }



  const handleAddComment = async () => {
    if (!newComment.trim()) return
    
    setIsAddingComment(true)
    try {
      await createComment.mutateAsync({
        actionPointId: actionPoint.id,
        comment: newComment.trim(),
      })
      setNewComment('')
    } finally {
      setIsAddingComment(false)
    }
  }

  const getPriorityColor = (priority: PriorityLevel) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white'
      case 'high': return 'bg-orange-500 text-white'
      case 'medium': return 'bg-yellow-500 text-white'
      case 'low': return 'bg-green-500 text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  const getStatusColor = (status: ActionPointStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'pending': return 'bg-gray-100 text-gray-800'
      case 'on_hold': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: ActionPointStatus) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4" />
      case 'in_progress': return <Play className="h-4 w-4" />
      case 'on_hold': return <Pause className="h-4 w-4" />
      case 'cancelled': return <X className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const isOverdue = actionPoint.due_date && 
    new Date(actionPoint.due_date) < new Date() && 
    !['completed', 'cancelled'].includes(actionPoint.status || '')

  const daysUntilDue = actionPoint.due_date 
    ? Math.ceil((new Date(actionPoint.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <Card className={`transition-all hover:shadow-md ${isOverdue ? 'border-red-200 bg-red-50' : ''}`}>
      <CardHeader className={compact ? 'pb-3' : 'pb-4'}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              {getStatusIcon(actionPoint.status || 'pending')}
              {actionPoint.title}
              {isOverdue && <AlertTriangle className="h-4 w-4 text-red-500" />}
            </CardTitle>
            {actionPoint.description && (
              <CardDescription className="mt-1">
                {actionPoint.description}
              </CardDescription>
            )}
          </div>
          <div className="flex gap-2">
            <Badge className={getPriorityColor(actionPoint.priority || 'medium')}>
              {actionPoint.priority}
            </Badge>
            <Badge variant="outline" className={getStatusColor(actionPoint.status || 'pending')}>
              {actionPoint.status}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">


        {/* Assignment and Due Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {actionPoint.owner && (
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-500" />
              <Avatar className="h-6 w-6">
                <AvatarImage src={actionPoint.owner.avatar_url || ''} />
                <AvatarFallback>
                  {actionPoint.owner.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                </AvatarFallback>
              </Avatar>
              <span>{actionPoint.owner.full_name || actionPoint.owner.email}</span>
            </div>
          )}
          
          {actionPoint.due_date && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                Due {formatDistanceToNow(new Date(actionPoint.due_date), { addSuffix: true })}
                {daysUntilDue !== null && (
                  <span className="ml-1 text-xs text-gray-500">
                    ({daysUntilDue > 0 ? `${daysUntilDue} days` : 'overdue'})
                  </span>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Meeting Context */}
        {showMeetingInfo && actionPoint.meeting && (
          <div className="p-4 bg-gray-50 rounded-lg space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <div className="text-sm">
                <div className="font-medium">{actionPoint.meeting.summary || 'Meeting'}</div>
                <div className="text-gray-600">
                  {new Date(actionPoint.meeting.date).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            </div>

            {/* Organizer */}
            {actionPoint.meeting.organizer && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-blue-500" />
                <div className="text-sm">
                  <span className="text-gray-600">Organizer:</span>
                  <span className="ml-1 font-medium">{actionPoint.meeting.organizer.full_name}</span>
                </div>
              </div>
            )}

            {/* Participant */}
            {actionPoint.meeting.participant && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-green-500" />
                <div className="text-sm">
                  <span className="text-gray-600">Participant:</span>
                  <span className="ml-1 font-medium">
                    {actionPoint.meeting.participant.first_name} {actionPoint.meeting.participant.last_name}
                  </span>
                  {actionPoint.meeting.participant.department && (
                    <span className="ml-1 text-gray-500">({actionPoint.meeting.participant.department})</span>
                  )}
                </div>
              </div>
            )}

            {/* Agenda/Topics */}
            {actionPoint.meeting.agenda && (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-purple-500" />
                  <span className="text-sm text-gray-600">Agenda:</span>
                </div>
                <div className="text-sm text-gray-800 bg-white p-2 rounded border-l-2 border-purple-200">
                  {actionPoint.meeting.agenda}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        {actionPoint.tags && Array.isArray(actionPoint.tags) && actionPoint.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {(actionPoint.tags as string[]).map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Comments Section */}
        {comments.length > 0 && (
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="h-auto p-0 text-sm text-gray-600"
            >
              <MessageSquare className="h-4 w-4 mr-1" />
              {comments.length} comment{comments.length !== 1 ? 's' : ''}
            </Button>
            
            {showComments && (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-2 bg-gray-50 rounded text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <Avatar className="h-5 w-5">
                        <AvatarImage src={comment.user?.avatar_url || ''} />
                        <AvatarFallback className="text-xs">
                          {comment.user?.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{comment.user?.full_name}</span>
                      <span className="text-gray-500">
                        {formatDistanceToNow(new Date(comment.created_at || ''), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add Comment */}
        {showComments && (
          <div className="space-y-2">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[60px]"
            />
            <Button
              size="sm"
              onClick={handleAddComment}
              disabled={!newComment.trim() || isAddingComment}
            >
              Add Comment
            </Button>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        <div className="flex gap-2">
          {actionPoint.status === 'pending' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange('in_progress')}
              disabled={updateActionPoint.isPending}
            >
              Start
            </Button>
          )}
          
          {actionPoint.status === 'in_progress' && (
            <Button
              size="sm"
              onClick={() => handleStatusChange('completed')}
              disabled={updateActionPoint.isPending}
            >
              Complete
            </Button>
          )}

          {actionPoint.status === 'in_progress' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange('on_hold')}
              disabled={updateActionPoint.isPending}
            >
              Hold
            </Button>
          )}
        </div>

        <div className="flex gap-2">

          {onEdit && (
            <Button size="sm" variant="ghost" onClick={onEdit}>
              Edit
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
