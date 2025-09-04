import { useState } from 'react'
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
import { useCreateActionPoint } from '../../hooks/useActionPoints'
import { useUsers } from '../../hooks/useUsers'
import { useAuth } from '../../hooks/useAuth'
import { useMeeting } from '../../hooks/useMeetings'
import type { PriorityLevel } from '../../integrations/supabase/types'

interface CreateActionPointModalProps {
  meetingId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  preSelectedOwnerId?: string
}

export const CreateActionPointModal = ({
  meetingId,
  open,
  onOpenChange,
  preSelectedOwnerId,
}: CreateActionPointModalProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ownerId: preSelectedOwnerId || '',
    priority: 'medium' as PriorityLevel,
    estimatedHours: '',
    comments: '',
  })
  const [dueDate, setDueDate] = useState<Date | undefined>()
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')
  const [impactedParticipants, setImpactedParticipants] = useState<string[]>([])

  const createActionPoint = useCreateActionPoint()
  const { data: users = [] } = useUsers()
  const { getEffectiveUserId } = useAuth()
  const { data: meeting } = useMeeting(meetingId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim()) return

    try {
      // Auto-assign to meeting creator if no owner is selected
      const assignToId = formData.ownerId || meeting?.manager_id || getEffectiveUserId()
      
      await createActionPoint.mutateAsync({
        meetingId,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        ownerId: assignToId,
        priority: formData.priority,
        dueDate: dueDate?.toISOString(),
        estimatedHours: formData.estimatedHours ? parseInt(formData.estimatedHours) : undefined,
        tags,
        impactedParticipants,
        comments: formData.comments.trim() || undefined,
      })

      // Reset form
      setFormData({
        title: '',
        description: '',
        ownerId: preSelectedOwnerId || '',
        priority: 'medium',
        estimatedHours: '',
        comments: '',
      })
      setDueDate(undefined)
      setTags([])
      setImpactedParticipants([])
      onOpenChange(false)
    } catch (error) {
      console.error('Error creating action point:', error)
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

  const availableUsers = users.filter(user => user.id !== getEffectiveUserId())

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Action Point</DialogTitle>
          <DialogDescription>
            Create a new action point with proper tracking and assignment.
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
                placeholder="Enter action point title..."
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description of what needs to be done..."
                rows={3}
              />
            </div>
          </div>

          {/* Assignment and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="owner">Assign To</Label>
              <Select value={formData.ownerId} onValueChange={(value) => setFormData({ ...formData, ownerId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={meeting?.manager?.full_name ? `Assign to ${meeting.manager.full_name} (Meeting Creator)` : "Select owner..."} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">
                    {meeting?.manager?.full_name ? `${meeting.manager.full_name} (Meeting Creator)` : "Meeting Creator"}
                  </SelectItem>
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
                placeholder="Hours needed..."
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add tag..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddTag()
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={handleAddTag}>
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => handleRemoveTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Impacted Participants */}
          <div>
            <Label>Impacted Participants</Label>
            <div className="space-y-2">
              <Select onValueChange={handleAddParticipant}>
                <SelectTrigger>
                  <SelectValue placeholder="Add participant..." />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers
                    .filter(user => !impactedParticipants.includes(user.id))
                    .map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name || user.email}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              
              {impactedParticipants.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {impactedParticipants.map((userId) => {
                    const user = users.find(u => u.id === userId)
                    return (
                      <Badge key={userId} variant="outline" className="flex items-center gap-1">
                        {user?.full_name || user?.email || 'Unknown User'}
                        <X 
                          className="h-3 w-3 cursor-pointer" 
                          onClick={() => handleRemoveParticipant(userId)}
                        />
                      </Badge>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Comments */}
          <div>
            <Label htmlFor="comments">Initial Comments</Label>
            <Textarea
              id="comments"
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              placeholder="Any additional notes or context..."
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!formData.title.trim() || createActionPoint.isPending}
            >
              {createActionPoint.isPending ? 'Creating...' : 'Create Action Point'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
