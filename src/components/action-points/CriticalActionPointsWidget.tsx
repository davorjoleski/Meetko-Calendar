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
}

const CriticalActionPointsWidget = ({ userId, showViewAllButton = true }: CriticalActionPointsWidgetProps) => {
  const { data: criticalActionPoints = [], isLoading, error } = useCriticalActionPoints({ userId })
  const [editingActionPoint, setEditingActionPoint] = useState<string | null>(null)

  if (isLoading) {
    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <CardTitle className="text-lg text-red-700">Critical Action Points</CardTitle>
              <CardDescription>High priority items requiring immediate attention</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <CardTitle className="text-lg text-red-700">Critical Action Points</CardTitle>
              <CardDescription>Error loading critical action points</CardDescription>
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
  const maxGroups = 3
  const maxActionPointsPerGroup = 3
  const displayedGroups = sortedGroups.slice(0, maxGroups)
  
  const totalDisplayed = displayedGroups.reduce((sum, group) => 
    sum + Math.min(group.actionPoints.length, maxActionPointsPerGroup), 0
  )
  const remainingCount = Math.max(0, criticalActionPoints.length - totalDisplayed)

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <CardTitle className="text-lg text-red-700">Critical Action Points</CardTitle>
              <CardDescription>
                {criticalActionPoints.length === 0 
                  ? 'No critical action points at the moment'
                  : `${criticalActionPoints.length} items requiring immediate attention`
                }
              </CardDescription>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-red-600">{criticalActionPoints.length}</div>
            <div className="text-xs text-gray-500">Critical</div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {criticalActionPoints.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">No critical action points found</p>
            <p className="text-xs text-gray-400 mt-1">Great job staying on top of priorities!</p>
          </div>
        ) : (
          <>
            {displayedGroups.map((group, groupIndex) => (
              <div key={group.key} className="space-y-3">
                {/* Group Header */}
                <div className="flex items-center space-x-2 pb-2 border-b border-red-100">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {group.title}
                    </h3>
                    {group.subtitle && (
                      <p className="text-xs text-gray-500">{group.subtitle}</p>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 bg-red-50 px-2 py-1 rounded-full">
                    {group.actionPoints.length} item{group.actionPoints.length !== 1 ? 's' : ''}
                  </div>
                </div>

                {/* Action Points in this group */}
                <div className="space-y-2 ml-4">
                  {group.actionPoints.slice(0, maxActionPointsPerGroup).map((actionPoint: ActionPointWithRelations) => (
                    <div 
                      key={actionPoint.id} 
                      className="flex items-start space-x-3 p-3 rounded-lg border border-red-100 bg-red-50/30 hover:bg-red-50 transition-colors"
                    >
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-sm font-medium text-gray-900 truncate">
                              {actionPoint.title}
                            </h4>
                            
                            <div className="flex items-center space-x-3 mt-1 text-xs text-gray-600">
                              {actionPoint.owner && (
                                <div className="flex items-center space-x-1">
                                  <User className="h-3 w-3" />
                                  <span>{actionPoint.owner.full_name || actionPoint.owner.email}</span>
                                </div>
                              )}
                              
                              {actionPoint.due_date && (
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>Due {format(new Date(actionPoint.due_date), 'MMM d')}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant="secondary" 
                              className="text-xs bg-red-100 text-red-700 hover:bg-red-200"
                            >
                              {actionPoint.status?.replace('_', ' ').toUpperCase()}
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0 text-gray-500 hover:text-red-600"
                              onClick={() => setEditingActionPoint(actionPoint.id)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {group.actionPoints.length > maxActionPointsPerGroup && (
                    <div className="text-xs text-gray-500 pl-5">
                      + {group.actionPoints.length - maxActionPointsPerGroup} more in this group
                    </div>
                  )}
                </div>

                {/* Add spacing between groups */}
                {groupIndex < displayedGroups.length - 1 && (
                  <div className="h-4" />
                )}
              </div>
            ))}
            
            {remainingCount > 0 && (
              <div className="text-center py-3 border-t border-red-100 mt-4">
                <p className="text-sm text-gray-600">
                  + {remainingCount} more critical action point{remainingCount > 1 ? 's' : ''} across all groups
                </p>
              </div>
            )}
            
            {showViewAllButton && (
              <div className="pt-3 border-t border-red-100">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-red-700 border-red-200 hover:bg-red-50"
                  asChild
                >
                  <Link to="/actions">
                    View All Action Points
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
      
      {editingActionPoint && (
        <EditActionPointModal
          actionPointId={editingActionPoint}
          open={!!editingActionPoint}
          onOpenChange={(open) => !open && setEditingActionPoint(null)}
        />
      )}
    </Card>
  )
}

export default CriticalActionPointsWidget
