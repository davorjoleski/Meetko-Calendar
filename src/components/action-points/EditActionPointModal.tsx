import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Calendar } from '../ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Badge } from '../ui/badge'

import { CalendarIcon, X } from 'lucide-react'
import { format } from 'date-fns'
import { useActionPoint, useUpdateActionPoint } from '../../hooks/useActionPoints'
import { useUsers } from '../../hooks/useUsers'
import type { ActionPointStatus, PriorityLevel } from '../../integrations/supabase/types'

interface EditActionPointModalProps {
  actionPointId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const EditActionPointModal = ({
  actionPointId,
  open,
  onOpenChange,
}: EditActionPointModalProps) => {
  const { data: actionPoint, isLoading } = useActionPoint(actionPointId)
  const updateActionPoint = useUpdateActionPoint()
  const { data: users = [] } = useUsers()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ownerId: '',
    priority: 'medium' as PriorityLevel,
    status: 'pending' as ActionPointStatus,
    estimatedHours: '',
    comments: '',
  })
  const [dueDate, setDueDate] = useState<Date | undefined>()

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')
  const [impactedParticipants, setImpactedParticipants] = useState<string[]>([])
  const [updateReason, setUpdateReason] = useState('')

  // Initialize form data when action point loads
  useEffect(() => {
    if (actionPoint) {
      setFormData({
        title: actionPoint.title,
        description: actionPoint.description || '',
        ownerId: actionPoint.owner_id || '',
        priority: actionPoint.priority || 'medium',
        status: actionPoint.status || 'pending',
        estimatedHours: actionPoint.estimated_hours?.toString() || '',
        comments: actionPoint.comments || '',
      })
      setDueDate(actionPoint.due_date ? new Date(actionPoint.due_date) : undefined)

      setTags((actionPoint.tags as string[]) || [])
      setImpactedParticipants((actionPoint.impacted_participants as string[]) || [])
    }
  }, [actionPoint])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim()) return

    try {
      await updateActionPoint.mutateAsync({
        actionPointId,
        updates: {
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          ownerId: formData.ownerId || undefined,
          priority: formData.priority,
          status: formData.status,
          dueDate: dueDate?.toISOString(),
          estimatedHours: formData.estimatedHours ? parseInt(formData.estimatedHours) : undefined,

          tags,
          impactedParticipants,
          comments: formData.comments.trim() || undefined,
        },
        reason: updateReason.trim() || 'Action point updated',
      })

      onOpenChange(false)
    } catch (error) {
      console.error('Error updating action point:', error)
    }
  }

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleAddParticipant = (userId: string) => {
    if (!impactedParticipants.includes(userId)) {
      setImpactedParticipants([...impactedParticipants, userId])
    }
  }

  const handleRemoveParticipant = (userId: string) => {
    setImpactedParticipants(impactedParticipants.filter(id => id !== userId))
  }

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Loading Action Point</DialogTitle>
            <DialogDescription>
              Please wait while we load the action point details...
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center p-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!actionPoint) {
    return null
  }

  const availableUsers = users.filter(user => user.id !== actionPoint.created_by_id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Action Point</DialogTitle>
          <DialogDescription>
            Update the action point details and track progress.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          {/* Status and Progress */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as ActionPointStatus })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>


          </div>

          {/* Assignment and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="owner">Assign To</Label>
              <Select value={formData.ownerId || "unassigned"} onValueChange={(value) => setFormData({ ...formData, ownerId: value === "unassigned" ? "" : value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select owner..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {availableUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.full_name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value as PriorityLevel })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>


          </div>

          {/* Timing */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, 'PPP') : 'Select due date...'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="estimatedHours">Estimated Hours</Label>
              <Input
                id="estimatedHours"
                type="number"
                min="1"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
              />
            </div>
          </div>

          {/* Update Reason */}
          <div>
            <Label htmlFor="updateReason">Reason for Update</Label>
            <Input
              id="updateReason"
              value={updateReason}
              onChange={(e) => setUpdateReason(e.target.value)}
              placeholder="Brief reason for this update..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!formData.title.trim() || updateActionPoint.isPending}
            >
              {updateActionPoint.isPending ? 'Updating...' : 'Update Action Point'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
