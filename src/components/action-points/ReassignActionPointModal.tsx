import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Badge } from '../ui/badge'
import { User2, AlertCircle } from 'lucide-react'
import { useUsers } from '../../hooks/useUsers'
import { useToast } from '../../hooks/use-toast'
import type { ActionPointWithRelations } from '../../integrations/supabase/types'

interface ReassignActionPointModalProps {
  actionPoint: ActionPointWithRelations | null
  isOpen: boolean
  onClose: () => void
  onReassign: (managerId: string, reason: string) => Promise<void>
}

export const ReassignActionPointModal = ({
  actionPoint,
  isOpen,
  onClose,
  onReassign
}: ReassignActionPointModalProps) => {
  const [selectedManagerId, setSelectedManagerId] = useState<string>('')
  const [reason, setReason] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: users, isLoading: usersLoading } = useUsers()
  const { toast } = useToast()

  // Filter users to only show managers (people_developer, people_manager, general_manager)
  const managers = users?.filter(user => 
    user.role && ['people_developer', 'people_manager', 'general_manager'].includes(user.role)
  ) || []

  const handleReassign = async () => {
    if (!selectedManagerId) {
      toast({
        title: 'Manager Required',
        description: 'Please select a manager to reassign this action point to.',
        variant: 'destructive'
      })
      return
    }

    if (!reason.trim()) {
      toast({
        title: 'Reason Required',
        description: 'Please provide a reason for the reassignment.',
        variant: 'destructive'
      })
      return
    }

    try {
      setIsSubmitting(true)
      await onReassign(selectedManagerId, reason.trim())
      
      // Reset form
      setSelectedManagerId('')
      setReason('')
      onClose()
      
      toast({
        title: 'Action Point Reassigned',
        description: 'The action point has been successfully reassigned.',
      })
    } catch (error) {
      console.error('Error reassigning action point:', error)
      toast({
        title: 'Reassignment Failed',
        description: 'Failed to reassign the action point. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (isSubmitting) return
    setSelectedManagerId('')
    setReason('')
    onClose()
  }

  const getManagerInitials = (user: any) => {
    if (user.full_name) {
      return user.full_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
    }
    return user.email.substring(0, 2).toUpperCase()
  }

  const getManagerName = (user: any) => {
    return user.full_name || user.email
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'general_manager':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'people_manager':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'people_developer':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'general_manager':
        return 'General Manager'
      case 'people_manager':
        return 'People Manager'
      case 'people_developer':
        return 'People Developer'
      default:
        return role
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <User2 className="h-5 w-5" />
            <span>Reassign Action Point</span>
          </DialogTitle>
          <DialogDescription>
            Reassign this action point to a different manager who will take ownership.
          </DialogDescription>
        </DialogHeader>

        {actionPoint && (
          <div className="space-y-6">
            {/* Action Point Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Action Point Details</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Title:</span> {actionPoint.title}
                </div>
                {actionPoint.description && (
                  <div>
                    <span className="font-medium">Description:</span> {actionPoint.description}
                  </div>
                )}
                <div>
                  <span className="font-medium">Current Assignee:</span>{' '}
                  {actionPoint.assigned_by?.full_name || actionPoint.assigned_by?.email || 'N/A'}
                </div>
              </div>
            </div>

            {/* Manager Selection */}
            <div className="space-y-2">
              <Label htmlFor="manager-select">Select New Manager</Label>
              {usersLoading ? (
                <div className="h-10 bg-gray-100 rounded animate-pulse" />
              ) : (
                <Select value={selectedManagerId} onValueChange={setSelectedManagerId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a manager..." />
                  </SelectTrigger>
                  <SelectContent>
                    {managers.map((manager) => (
                      <SelectItem 
                        key={manager.id} 
                        value={manager.id}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center space-x-3 w-full">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={manager.avatar_url} />
                            <AvatarFallback className="text-xs">
                              {getManagerInitials(manager)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">
                              {getManagerName(manager)}
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${getRoleBadgeColor(manager.role || '')}`}
                              >
                                {getRoleLabel(manager.role || '')}
                              </Badge>
                              {manager.department && (
                                <span className="text-xs text-gray-500">
                                  {manager.department}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Reassignment *</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for reassigning this action point..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                This reason will be recorded for audit purposes.
              </p>
            </div>

            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium">Important:</p>
                  <p>
                    Once reassigned, the selected manager will become responsible for this action point. 
                    The original assignment history will be preserved for audit purposes.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleReassign}
                disabled={isSubmitting || !selectedManagerId || !reason.trim()}
              >
                {isSubmitting ? 'Reassigning...' : 'Reassign Action Point'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
