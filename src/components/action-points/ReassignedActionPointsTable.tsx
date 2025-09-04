import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { 
  Calendar, 
  User, 
  Building, 
  Clock,
  CheckCircle2,
  RotateCcw,
  UserCheck
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { useReassignedActionPoints } from '../../hooks/useActionPoints'
import type { ActionPointWithRelations, PriorityLevel } from '../../integrations/supabase/types'

interface ReassignedActionPointsTableProps {
  userId?: string
  title?: string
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

const statusColors = {
  pending: 'bg-gray-100 text-gray-800 border-gray-200',
  in_progress: 'bg-orange-100 text-orange-800 border-orange-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
  on_hold: 'bg-yellow-100 text-yellow-800 border-yellow-200'
}

const statusLabels = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  on_hold: 'On Hold'
}

export const ReassignedActionPointsTable = ({ 
  userId, 
  title = 'Re-assigned Action Points' 
}: ReassignedActionPointsTableProps) => {
  const { data: reassignedActionPoints, isLoading } = useReassignedActionPoints({ userId })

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

  const getCurrentManagerName = (actionPoint: ActionPointWithRelations) => {
    return actionPoint.assigned_by?.full_name || actionPoint.assigned_by?.email || 'N/A'
  }

  const getCurrentManagerInitials = (name: string) => {
    if (name === 'N/A') return 'NA'
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  }

  const getDaysSinceReassignment = (reassignedAt: string | null) => {
    if (!reassignedAt) return 'N/A'
    return formatDistanceToNow(new Date(reassignedAt), { addSuffix: false })
  }

  const getDaysSinceCreation = (createdAt: string | null) => {
    if (!createdAt) return 'N/A'
    return formatDistanceToNow(new Date(createdAt), { addSuffix: false })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'in_progress':
        return <Clock className="h-4 w-4 text-orange-500" />
      default:
        return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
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

  if (!reassignedActionPoints || reassignedActionPoints.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserCheck className="h-5 w-5" />
            <span>{title}</span>
            <Badge variant="secondary" className="ml-2">0</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <UserCheck className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No re-assigned action points found</p>
            <p className="text-sm">Action points you have reassigned to other managers will appear here</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <UserCheck className="h-5 w-5" />
          <span>{title}</span>
          <Badge variant="secondary" className="ml-2">
            {reassignedActionPoints.length}
          </Badge>
        </CardTitle>
        <p className="text-sm text-gray-600 mt-1">
          Action points you have reassigned to other managers
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50/50">
                <th className="text-left p-3 text-sm font-medium text-gray-600 w-8">
                  {/* Status icon column */}
                </th>
                <th className="text-left p-3 text-sm font-medium text-gray-600">
                  Name
                </th>
                <th className="text-left p-3 text-sm font-medium text-gray-600">
                  Status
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
                  Due Date
                </th>
                <th className="text-left p-3 text-sm font-medium text-gray-600">
                  Current Manager
                </th>
                <th className="text-left p-3 text-sm font-medium text-gray-600">
                  Days Since Reassignment
                </th>
                <th className="text-left p-3 text-sm font-medium text-gray-600">
                  Days Since Creation
                </th>
              </tr>
            </thead>
            <tbody>
              {reassignedActionPoints.map((actionPoint) => {
                const employeeName = getEmployeeName(actionPoint)
                const meetingType = getMeetingType(actionPoint)
                const currentManagerName = getCurrentManagerName(actionPoint)
                const priority = actionPoint.priority || 'medium'
                const status = actionPoint.status || 'pending'
                
                return (
                  <tr 
                    key={actionPoint.id} 
                    className="border-b hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(status)}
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
                        className={`text-xs ${statusColors[status as keyof typeof statusColors] || statusColors.pending}`}
                      >
                        {statusLabels[status as keyof typeof statusLabels] || 'Unknown'}
                      </Badge>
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
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {formatDueDate(actionPoint.due_date)}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {getCurrentManagerInitials(currentManagerName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-700">
                          {currentManagerName}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <RotateCcw className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {getDaysSinceReassignment(actionPoint.reassigned_at)}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {getDaysSinceCreation(actionPoint.created_at)}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
