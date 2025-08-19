import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { useActionPoint, useAssignActionPoint } from '../../hooks/useActionPoints'
import { useUsers } from '../../hooks/useUsers'
import { useAuth } from '../../hooks/useAuth'

interface AssignActionPointModalProps {
  actionPointId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const AssignActionPointModal = ({
  actionPointId,
  open,
  onOpenChange,
}: AssignActionPointModalProps) => {
  const { data: actionPoint, isLoading } = useActionPoint(actionPointId)
  const assignActionPoint = useAssignActionPoint()
  const { data: users = [] } = useUsers()
  const { getEffectiveUserId } = useAuth()

  const [selectedUserId, setSelectedUserId] = useState('')
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (actionPoint) {
      setSelectedUserId(actionPoint.owner_id || '')
    }
  }, [actionPoint])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedUserId) return

    try {
      await assignActionPoint.mutateAsync({
        actionPointId,
        ownerId: selectedUserId,
        reason: reason.trim() || `Assigned to new owner`,
      })

      onOpenChange(false)
    } catch (error) {
      console.error('Error assigning action point:', error)
    }
  }

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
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

  const availableUsers = users.filter(user => user.id !== getEffectiveUserId())
  const selectedUser = users.find(user => user.id === selectedUserId)
  const currentOwner = actionPoint.owner

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Action Point</DialogTitle>
          <DialogDescription>
            Assign "{actionPoint.title}" to a team member.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Assignment */}
          {currentOwner && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <Label className="text-sm font-medium text-gray-700">Currently Assigned To</Label>
              <div className="flex items-center gap-3 mt-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentOwner.avatar_url || ''} />
                  <AvatarFallback>
                    {currentOwner.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{currentOwner.full_name || currentOwner.email}</div>
                  <div className="text-sm text-gray-600">{currentOwner.position || currentOwner.department}</div>
                </div>
              </div>
            </div>
          )}

          {/* New Assignment */}
          <div>
            <Label htmlFor="assignee">Assign To</Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Select team member..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Unassigned</SelectItem>
                {availableUsers.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={user.avatar_url || ''} />
                        <AvatarFallback className="text-xs">
                          {user.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div>{user.full_name || user.email}</div>
                        {user.position && (
                          <div className="text-xs text-gray-500">{user.position}</div>
                        )}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Selected User Preview */}
          {selectedUser && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <Label className="text-sm font-medium text-blue-700">New Assignment</Label>
              <div className="flex items-center gap-3 mt-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={selectedUser.avatar_url || ''} />
                  <AvatarFallback>
                    {selectedUser.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{selectedUser.full_name || selectedUser.email}</div>
                  <div className="text-sm text-gray-600">{selectedUser.position || selectedUser.department}</div>
                </div>
              </div>
            </div>
          )}

          {/* Reason */}
          <div>
            <Label htmlFor="reason">Reason for Assignment Change</Label>
            <Input
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why is this being reassigned?"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!selectedUserId || assignActionPoint.isPending}
            >
              {assignActionPoint.isPending ? 'Assigning...' : 'Assign Action Point'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
