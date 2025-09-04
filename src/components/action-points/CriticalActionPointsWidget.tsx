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
}

const CriticalActionPointsWidget = ({ userId, showViewAllButton = true, compact = false }: CriticalActionPointsWidgetProps) => {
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
    <Card className="hover:shadow-lg transition-shadow h-fit">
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
      
      <CardContent className={compact ? "space-y-2 pt-0" : "space-y-3"}>
        {criticalActionPoints.length === 0 ? (
          <div className={`text-center text-gray-500 ${compact ? "py-4" : "py-6"}`}>
            <AlertTriangle className={`mx-auto mb-2 text-gray-400 ${compact ? "h-6 w-6" : "h-8 w-8"}`} />
            <p className={compact ? "text-xs" : "text-sm"}>No critical action points found</p>
            <p className="text-xs text-gray-400 mt-1">Great job staying on top of priorities!</p>
          </div>
        ) : (
          <>
            {displayedGroups.map((group, groupIndex) => (
              <div key={group.key} className={compact ? "space-y-2" : "space-y-3"}>
                {/* Group Header */}
                <div className={`flex items-center space-x-2 border-b border-red-100 ${compact ? "pb-1" : "pb-2"}`}>
                  <div className="flex-1">
                    <h3 className={`font-semibold text-gray-900 ${compact ? "text-xs" : "text-sm"}`}>
                      {group.title}
                    </h3>
                    {group.subtitle && (
                      <p className="text-xs text-gray-500">{group.subtitle}</p>
                    )}
                  </div>
                  <div className={`text-xs text-gray-500 bg-red-50 rounded-full ${compact ? "px-1.5 py-0.5" : "px-2 py-1"}`}>
                    {group.actionPoints.length} item{group.actionPoints.length !== 1 ? 's' : ''}
                  </div>
                </div>

                {/* Action Points in this group */}
                <div className={`ml-4 ${compact ? "space-y-1.5" : "space-y-2"}`}>
                  {group.actionPoints.slice(0, maxActionPointsPerGroup).map((actionPoint: ActionPointWithRelations) => (
                    <div 
                      key={actionPoint.id} 
                      className={`flex items-start space-x-3 rounded-lg border border-red-100 bg-red-50/30 hover:bg-red-50 transition-colors ${compact ? "p-2" : "p-3"}`}
                    >
                      <div className={`flex-shrink-0 ${compact ? "mt-0.5" : "mt-1"}`}>
                        <div className={`rounded-full bg-red-500 ${compact ? "w-1.5 h-1.5" : "w-2 h-2"}`} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className={`font-medium text-gray-900 truncate ${compact ? "text-xs" : "text-sm"}`}>
                              {actionPoint.title}
                            </h4>
                            
                            <div className={`flex items-center space-x-3 text-xs text-gray-600 ${compact ? "mt-0.5" : "mt-1"}`}>
                              {actionPoint.owner && (
                                <div className="flex items-center space-x-1">
                                  <User className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
                                  <span className={compact ? "text-xs" : ""}>{actionPoint.owner.full_name || actionPoint.owner.email}</span>
                                </div>
                              )}
                              
                              {actionPoint.due_date && (
                                <div className="flex items-center space-x-1">
                                  <Calendar className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
                                  <span className={compact ? "text-xs" : ""}>Due {format(new Date(actionPoint.due_date), 'MMM d')}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant="secondary" 
                              className={`bg-red-100 text-red-700 hover:bg-red-200 ${compact ? "text-xs px-1.5 py-0.5" : "text-xs"}`}
                            >
                              {actionPoint.status?.replace('_', ' ').toUpperCase()}
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              className={`p-0 text-gray-500 hover:text-red-600 ${compact ? "h-5 w-5" : "h-6 w-6"}`}
                              onClick={() => setEditingActionPoint(actionPoint.id)}
                            >
                              <Edit className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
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
