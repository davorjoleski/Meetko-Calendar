import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { 
  ChevronDown, 
  ChevronRight, 
  Calendar, 
  User, 
  Building, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  Play,
  Square,
  RotateCcw,
  UserX,
  Edit
} from 'lucide-react'
import { format } from 'date-fns'
import { useActionPoints, useUpdateActionPoint, useReassignActionPoint } from '../../hooks/useActionPoints'
import { ReassignActionPointModal } from './ReassignActionPointModal'
import { EditActionPointModal } from './EditActionPointModal'
import type { ActionPointWithRelations, ActionPointStatus, PriorityLevel } from '../../integrations/supabase/types'

interface ActionPointsTableProps {
  ownerId?: string
  assignedById?: string
  title?: string
  employeeSearchTerm?: string
  selectedPriority?: string
  selectedDueDate?: string
  expandAll?: boolean
}

interface StatusGroup {
  status: ActionPointStatus
  label: string
  count: number
  icon: React.ReactNode
  bgColor: string
  textColor: string
}

const priorityColors: Record<PriorityLevel, string> = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-blue-100 text-blue-800 border-blue-200', 
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200'
}

const priorityLabels: Record<PriorityLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High', 
  critical: 'Critical'
}

export const ActionPointsTable = ({ 
  ownerId, 
  assignedById, 
  title = 'Action Points',
  employeeSearchTerm = '',
  selectedPriority = 'all',
  selectedDueDate = 'all',
  expandAll = false
}: ActionPointsTableProps) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<ActionPointStatus>>(
    new Set(['pending', 'in_progress'])
  )
  const [reassignModalOpen, setReassignModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedActionPoint, setSelectedActionPoint] = useState<ActionPointWithRelations | null>(null)

  // Handle expandAll prop
  useEffect(() => {
    if (expandAll) {
      setExpandedGroups(new Set(['pending', 'in_progress', 'completed']))
    }
  }, [expandAll])

  const { data: actionPointsResponse, isLoading } = useActionPoints({
    ownerId,
    assignedById,
    includeCompleted: true,
    sortBy: 'created_at',
    sortOrder: 'desc',
    limit: 1000
  })

  const updateActionPointMutation = useUpdateActionPoint()
  const reassignActionPointMutation = useReassignActionPoint()

  const actionPoints = actionPointsResponse?.data || []

  // Helper functions (moved up to be available for filtering)
  const getEmployeeName = (actionPoint: ActionPointWithRelations) => {
    if (actionPoint.meeting?.participant) {
      const { first_name, last_name } = actionPoint.meeting.participant
      return `${first_name} ${last_name || ''}`.trim()
    }
    return 'N/A'
  }

  const getMeetingType = (actionPoint: ActionPointWithRelations) => {
    return actionPoint.meeting?.meeting_types?.name || 'N/A'
  }

  const formatDueDate = (dueDate: string | null) => {
    if (!dueDate) return 'No date'
    return format(new Date(dueDate), 'MMM d, yyyy')
  }

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const due = new Date(dueDate)
    due.setHours(0, 0, 0, 0)
    return due < today
  }

  const getAssigneeName = (actionPoint: ActionPointWithRelations) => {
    return actionPoint.assigned_by?.full_name || actionPoint.assigned_by?.email || 'N/A'
  }

  const getAssigneeInitials = (name: string) => {
    if (name === 'N/A') return 'NA'
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  }

  // Apply filters to action points
  const filteredActionPoints = actionPoints.filter((actionPoint) => {
    // Employee search filter
    if (employeeSearchTerm) {
      const employeeName = getEmployeeName(actionPoint).toLowerCase();
      const searchLower = employeeSearchTerm.toLowerCase();
      if (!employeeName.includes(searchLower)) return false;
    }

    // Priority filter
    if (selectedPriority !== 'all') {
      const priority = actionPoint.priority || 'medium';
      if (priority !== selectedPriority) return false;
    }

    // Due date filter
    if (selectedDueDate !== 'all') {
      const dueDate = actionPoint.due_date ? new Date(actionPoint.due_date) : null;
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      switch (selectedDueDate) {
        case 'overdue':
          if (!dueDate || dueDate >= today) return false;
          break;
        case 'this-week':
          if (!dueDate) return false;
          const startOfWeek = new Date(today);
          startOfWeek.setDate(today.getDate() - today.getDay());
          const endOfWeek = new Date(startOfWeek);
          endOfWeek.setDate(startOfWeek.getDate() + 6);
          endOfWeek.setHours(23, 59, 59, 999);
          if (dueDate < startOfWeek || dueDate > endOfWeek) return false;
          break;
        case 'next-week':
          if (!dueDate) return false;
          const nextWeekStart = new Date(today);
          nextWeekStart.setDate(today.getDate() - today.getDay() + 7);
          const nextWeekEnd = new Date(nextWeekStart);
          nextWeekEnd.setDate(nextWeekStart.getDate() + 6);
          nextWeekEnd.setHours(23, 59, 59, 999);
          if (dueDate < nextWeekStart || dueDate > nextWeekEnd) return false;
          break;
        case 'this-month':
          if (!dueDate) return false;
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          endOfMonth.setHours(23, 59, 59, 999);
          if (dueDate < startOfMonth || dueDate > endOfMonth) return false;
          break;
        case 'next-month':
          if (!dueDate) return false;
          const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
          const nextMonthEnd = new Date(now.getFullYear(), now.getMonth() + 2, 0);
          nextMonthEnd.setHours(23, 59, 59, 999);
          if (dueDate < nextMonthStart || dueDate > nextMonthEnd) return false;
          break;
        default:
          break;
      }
    }

    return true;
  });

  // Group action points by status
  const groupedActionPoints = filteredActionPoints.reduce((groups, actionPoint) => {
    const status = actionPoint.status || 'pending'
    if (!groups[status]) {
      groups[status] = []
    }
    groups[status].push(actionPoint)
    return groups
  }, {} as Record<ActionPointStatus, ActionPointWithRelations[]>)

  // Map status to display groups (only show groups that have action points)
  const statusGroups: StatusGroup[] = [
    {
      status: 'in_progress', 
      label: 'In progress',
      count: groupedActionPoints.in_progress?.length || 0,
      icon: <div className="w-3 h-3 rounded-full bg-orange-500" />,
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700'
    },
    {
      status: 'pending',
      label: 'Backlog',
      count: groupedActionPoints.pending?.length || 0,
      icon: <div className="w-3 h-3 rounded-full bg-gray-400" />,
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700'
    },
    {
      status: 'completed',
      label: 'Completed', 
      count: groupedActionPoints.completed?.length || 0,
      icon: <div className="w-3 h-3 rounded-full bg-green-500" />,
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    }
  ].filter(group => group.count > 0 || ['pending', 'in_progress'].includes(group.status))

  const toggleGroup = (status: ActionPointStatus) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(status)) {
      newExpanded.delete(status)
    } else {
      newExpanded.add(status)
    }
    setExpandedGroups(newExpanded)
  }

  const handleStatusChange = async (actionPointId: string, newStatus: ActionPointStatus) => {
    try {
      await updateActionPointMutation.mutateAsync({
        actionPointId: actionPointId,
        updates: {
          status: newStatus,
          completionPercentage: newStatus === 'completed' ? 100 : newStatus === 'in_progress' ? 50 : 0
        }
      })
    } catch (error) {
      // Error handling is already done by the useUpdateActionPoint hook
      console.error('Error updating action point:', error)
    }
  }

  const handleReassignClick = (actionPoint: ActionPointWithRelations) => {
    setSelectedActionPoint(actionPoint)
    setReassignModalOpen(true)
  }

  const handleReassignClose = () => {
    setReassignModalOpen(false)
    setSelectedActionPoint(null)
  }

  const handleEditClick = (actionPoint: ActionPointWithRelations) => {
    setSelectedActionPoint(actionPoint)
    setEditModalOpen(true)
  }

  const handleEditClose = (open: boolean) => {
    setEditModalOpen(open)
    if (!open) {
      setSelectedActionPoint(null)
    }
  }

  const handleReassignConfirm = async (managerId: string, reason: string) => {
    if (!selectedActionPoint) return

    try {
      await reassignActionPointMutation.mutateAsync({
        actionPointId: selectedActionPoint.id,
        newManagerId: managerId,
        reason
      })
    } catch (error) {
      // Error handling is already done by the useReassignActionPoint hook
      console.error('Error reassigning action point:', error)
    }
  }

  const getActionButton = (actionPoint: ActionPointWithRelations) => {
    const status = actionPoint.status || 'pending'
    
    switch (status) {
      case 'pending':
        return (
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-3 text-xs"
            onClick={() => handleStatusChange(actionPoint.id, 'in_progress')}
            disabled={updateActionPointMutation.isPending}
          >
            <Play className="h-3 w-3 mr-1" />
            Start
          </Button>
        )
      case 'in_progress':
        return (
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-3 text-xs"
            onClick={() => handleStatusChange(actionPoint.id, 'completed')}
            disabled={updateActionPointMutation.isPending}
          >
            <Square className="h-3 w-3 mr-1" />
            Finish
          </Button>
        )
      case 'completed':
        return (
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-3 text-xs"
            onClick={() => handleStatusChange(actionPoint.id, 'in_progress')}
            disabled={updateActionPointMutation.isPending}
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Re-Open
          </Button>
        )
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-10 bg-gray-100 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {statusGroups.map((group) => {
        const groupActionPoints = groupedActionPoints[group.status] || []
        const isExpanded = expandedGroups.has(group.status)
        
        return (
          <Card key={group.status} className="overflow-hidden">
            <CardHeader 
              className={`cursor-pointer transition-colors hover:bg-gray-50 ${group.bgColor} p-3`}
              onClick={() => toggleGroup(group.status)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                  <div className="flex items-center space-x-2">
                    {group.icon}
                    <span className={`font-semibold ${group.textColor}`}>
                      {group.label}
                    </span>
                    <Badge variant="secondary" className="ml-1">
                      {group.count}
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>

            {isExpanded && (
              <CardContent className="p-0">
                {groupActionPoints.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No action points in {group.label.toLowerCase()}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-gray-50/50">
                          <th className="text-left p-3 text-sm font-medium text-gray-600 w-8">
                            {/* Status indicator column */}
                          </th>
                          <th className="text-left p-3 text-sm font-medium text-gray-600">
                            Name
                          </th>
                          <th className="text-left p-3 text-sm font-medium text-gray-600">
                            Priority
                          </th>
                          <th className="text-left p-3 text-sm font-medium text-gray-600">
                            Employee
                          </th>
                          <th className="text-left p-3 text-sm font-medium text-gray-600">
                            Meeting Type
                          </th>
                          <th className="text-left p-3 text-sm font-medium text-gray-600">
                            Due date
                          </th>
                          <th className="text-left p-3 text-sm font-medium text-gray-600">
                            Assignee
                          </th>
                          <th className="text-right p-3 text-sm font-medium text-gray-600">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {groupActionPoints.map((actionPoint, index) => {
                          const employeeName = getEmployeeName(actionPoint)
                          const meetingType = getMeetingType(actionPoint)
                          const assigneeName = getAssigneeName(actionPoint)
                          const priority = actionPoint.priority || 'medium'
                          const overdueStatus = isOverdue(actionPoint.due_date)
                          
                          return (
                            <tr 
                              key={actionPoint.id} 
                              className={`border-b transition-colors ${
                                overdueStatus 
                                  ? 'bg-red-50 hover:bg-red-100 border-red-200' 
                                  : 'hover:bg-gray-50/50'
                              }`}
                            >
                              <td className="p-3">
                                <div className="flex items-center space-x-2">
                                  {group.status === 'completed' && (
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  )}
                                  {group.status === 'in_progress' && (
                                    <Clock className="h-4 w-4 text-orange-500" />
                                  )}
                                  {group.status === 'pending' && (
                                    <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                                  )}
                                </div>
                              </td>
                              <td className="p-3">
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {actionPoint.title}
                                  </div>
                                  {actionPoint.description && (
                                    <div className="text-sm text-gray-500 mt-1 line-clamp-2">
                                      {actionPoint.description}
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="p-3">
                                <Badge 
                                  variant="outline" 
                                  className={`${priorityColors[priority]} border`}
                                >
                                  {priorityLabels[priority]}
                                </Badge>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center space-x-2">
                                  <User className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm text-gray-700">
                                    {employeeName}
                                  </span>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center space-x-2">
                                  <Building className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm text-gray-700">
                                    {meetingType}
                                  </span>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center space-x-2">
                                  <Calendar className={`h-4 w-4 ${
                                    overdueStatus ? 'text-red-500' : 'text-gray-400'
                                  }`} />
                                  <span className={`text-sm ${
                                    overdueStatus ? 'text-red-700 font-medium' : 'text-gray-700'
                                  }`}>
                                    {formatDueDate(actionPoint.due_date)}
                                    {overdueStatus && (
                                      <span className="ml-1 text-xs text-red-600 font-medium">
                                        (OVERDUE)
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center space-x-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarFallback className="text-xs">
                                      {getAssigneeInitials(assigneeName)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm text-gray-700">
                                    {assigneeName}
                                  </span>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex justify-end space-x-2">
                                  {getActionButton(actionPoint)}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-3 text-xs"
                                    onClick={() => handleEditClick(actionPoint)}
                                    disabled={updateActionPointMutation.isPending}
                                  >
                                    <Edit className="h-3 w-3 mr-1" />
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-3 text-xs"
                                    onClick={() => handleReassignClick(actionPoint)}
                                    disabled={updateActionPointMutation.isPending || reassignActionPointMutation.isPending}
                                  >
                                    <UserX className="h-3 w-3 mr-1" />
                                    Reassign
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )
      })}

      {/* Reassign Modal */}
      <ReassignActionPointModal
        actionPoint={selectedActionPoint}
        isOpen={reassignModalOpen}
        onClose={handleReassignClose}
        onReassign={handleReassignConfirm}
      />

      {/* Edit Modal */}
      {selectedActionPoint && (
        <EditActionPointModal
          actionPointId={selectedActionPoint.id}
          open={editModalOpen}
          onOpenChange={handleEditClose}
        />
      )}
    </div>
  )
}
