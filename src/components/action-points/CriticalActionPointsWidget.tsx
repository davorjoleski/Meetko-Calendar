import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { AlertTriangle, Calendar, User, ArrowRight, Edit } from 'lucide-react'
import { useCriticalActionPoints } from '../../hooks/useActionPoints'
import { EditActionPointModal } from './EditActionPointModal'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import type { ActionPointWithRelations } from '../../integrations/supabase/types'

interface CriticalActionPointsWidgetProps {
  userId?: string
  showViewAllButton?: boolean
  compact?: boolean
  onCriticalClick?: () => void
}

const CriticalActionPointsWidget = ({ userId, showViewAllButton = true, compact = false, onCriticalClick }: CriticalActionPointsWidgetProps) => {
  const { data: criticalActionPoints = [], isLoading, error } = useCriticalActionPoints({ userId })
  const [editingActionPoint, setEditingActionPoint] = useState<string | null>(null)

  if (isLoading) {
    return (
      <Card className="hover:shadow-lg transition-shadow h-fit">
        <CardHeader className={compact ? "pb-2" : "pb-3"}>
          <div className="flex items-center space-x-2">
            <div className={`rounded-lg bg-red-50 ${compact ? "p-1.5" : "p-2"}`}>
              <AlertTriangle className={`text-red-600 ${compact ? "h-4 w-4" : "h-5 w-5"}`} />
            </div>
            <div>
              <CardTitle className={`text-red-700 ${compact ? "text-base" : "text-lg"}`}>Critical Action Points</CardTitle>
              <CardDescription className={compact ? "text-sm" : ""}>High priority items requiring immediate attention</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`bg-gray-100 rounded-lg ${compact ? "h-12" : "h-16"}`} />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="hover:shadow-lg transition-shadow h-fit">
        <CardHeader className={compact ? "pb-2" : "pb-3"}>
          <div className="flex items-center space-x-2">
            <div className={`rounded-lg bg-red-50 ${compact ? "p-1.5" : "p-2"}`}>
              <AlertTriangle className={`text-red-600 ${compact ? "h-4 w-4" : "h-5 w-5"}`} />
            </div>
            <div>
              <CardTitle className={`text-red-700 ${compact ? "text-base" : "text-lg"}`}>Critical Action Points</CardTitle>
              <CardDescription className={compact ? "text-sm" : ""}>Error loading critical action points</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    )
  }

  // Group action points by meeting/employee
  const groupedActionPoints = criticalActionPoints.reduce((groups, actionPoint) => {
    let groupKey: string
    let groupTitle: string
    let groupSubtitle: string | undefined

    if (actionPoint.meeting) {
      // Check if it's a 1:1 meeting (has participant)
      if (actionPoint.meeting.participant) {
        // For 1:1 meetings, focus on employee name
        const employeeName = `${actionPoint.meeting.participant.first_name} ${actionPoint.meeting.participant.last_name}`.trim()
        groupKey = `employee_${actionPoint.meeting.participant.id}`
        groupTitle = employeeName || actionPoint.meeting.participant.email
        groupSubtitle = '1:1 Meeting'
      } else {
        // For group meetings, focus on meeting name/type
        groupKey = `meeting_${actionPoint.meeting.id}`
        groupTitle = actionPoint.meeting.summary || 'Group Meeting'
        groupSubtitle = actionPoint.meeting.meeting_type || 'Meeting'
      }
    } else {
      // Fallback for action points without meeting context
      groupKey = 'no_meeting'
      groupTitle = 'General Action Points'
      groupSubtitle = undefined
    }

    if (!groups[groupKey]) {
      groups[groupKey] = {
        title: groupTitle,
        subtitle: groupSubtitle,
        meeting: actionPoint.meeting,
        actionPoints: []
      }
    }

    groups[groupKey].actionPoints.push(actionPoint)
    return groups
  }, {} as Record<string, {
    title: string
    subtitle?: string
    meeting?: any
    actionPoints: ActionPointWithRelations[]
  }>)

  // Convert to array and sort by number of action points (descending)
  const sortedGroups = Object.entries(groupedActionPoints)
    .map(([key, group]) => ({ key, ...group }))
    .sort((a, b) => b.actionPoints.length - a.actionPoints.length)

  // Limit to first few groups and action points for display
  const maxGroups = compact ? 2 : 3
  const maxActionPointsPerGroup = compact ? 2 : 3
  const displayedGroups = sortedGroups.slice(0, maxGroups)
  
  const totalDisplayed = displayedGroups.reduce((sum, group) => 
    sum + Math.min(group.actionPoints.length, maxActionPointsPerGroup), 0
  )
  const remainingCount = Math.max(0, criticalActionPoints.length - totalDisplayed)

  return (
    <Card 
      className={`hover:shadow-lg transition-all h-fit ${
        onCriticalClick && criticalActionPoints.length > 0 
          ? 'cursor-pointer hover:bg-red-50 hover:border-red-200' 
          : ''
      }`}
      onClick={onCriticalClick && criticalActionPoints.length > 0 ? onCriticalClick : undefined}
    >
      <CardHeader className={compact ? "pb-2" : "pb-3"}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`rounded-lg bg-red-50 ${compact ? "p-1.5" : "p-2"}`}>
              <AlertTriangle className={`text-red-600 ${compact ? "h-4 w-4" : "h-5 w-5"}`} />
            </div>
            <div>
              <CardTitle className={`text-red-700 ${compact ? "text-base" : "text-lg"}`}>Critical Action Points</CardTitle>
              <CardDescription className={compact ? "text-sm" : ""}>
                {criticalActionPoints.length === 0 
                  ? 'No critical action points at the moment'
                  : onCriticalClick 
                    ? 'Click to view all critical action points'
                    : `${criticalActionPoints.length} items requiring immediate attention`
                }
              </CardDescription>
            </div>
          </div>
          <div className="text-right">
            <div className={`font-bold text-red-600 ${compact ? "text-xl" : "text-2xl"}`}>{criticalActionPoints.length}</div>
            <div className="text-xs text-gray-500">Critical</div>
          </div>
        </div>
      </CardHeader>
      
      {criticalActionPoints.length === 0 && (
        <CardContent className={compact ? "pt-0" : ""}>
          <div className={`text-center text-gray-500 ${compact ? "py-4" : "py-6"}`}>
            <AlertTriangle className={`mx-auto mb-2 text-gray-400 ${compact ? "h-6 w-6" : "h-8 w-8"}`} />
            <p className={compact ? "text-xs" : "text-sm"}>No critical action points found</p>
            <p className="text-xs text-gray-400 mt-1">Great job staying on top of priorities!</p>
          </div>
        </CardContent>
      )}

      {onCriticalClick && criticalActionPoints.length > 0 && (
        <CardContent className={compact ? "pt-0" : ""}>
          <div className="text-center py-4">
            <div className="flex items-center justify-center space-x-2 text-red-600">
              <span className="text-sm font-medium">Click to filter critical items</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export default CriticalActionPointsWidget
