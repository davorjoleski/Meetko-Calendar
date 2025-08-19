import { Navigate, useLocation } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { ActionPointsList } from '../components/action-points/ActionPointsList'
import { useActionPointStats, useOverdueActionPoints } from '../hooks/useActionPoints'
import { useAuth } from '../hooks/useAuth'
import { AlertTriangle, CheckCircle, Clock, Target, TrendingUp, Users } from 'lucide-react'
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar'
import SharedActionButtons from '../components/layout/SharedActionButtons'
import UserSwitcher from '../components/UserSwitcher'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar'

const Actions = () => {
  const { user, userRole, loading } = useAuth()
  const location = useLocation()
  
  // Determine if this is "My Actions" view
  const isMyActionsView = location.pathname === '/actions/my'
  
  // For non-General Managers, redirect to My Actions if they try to access All Actions
  if (!loading && userRole !== 'general_manager' && !isMyActionsView) {
    return <Navigate to="/actions/my" replace />
  }
  
  // Fetch data for stats
  const { data: overdueActionPoints = [] } = useOverdueActionPoints()
  const { data: stats } = useActionPointStats({ 
    timeRange: 'month',
    ...(isMyActionsView ? { userId: user?.id } : {})
  })

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const getStatCards = () => [
    {
      title: 'Total Action Points',
      value: stats?.total || 0,
      description: 'This month',
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Pending',
      value: stats?.pending || 0,
      description: 'Awaiting action',
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'In Progress',
      value: stats?.inProgress || 0,
      description: 'Being worked on',
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Completed',
      value: stats?.completed || 0,
      description: `${stats?.completionRate || 0}% completion rate`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Overdue',
      value: overdueActionPoints.length,
      description: 'Need immediate attention',
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Avg. Completion Time',
      value: `${stats?.avgCompletionTime || 0} days`,
      description: 'Time to complete',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  const priorityBreakdown = stats?.byPriority || { critical: 0, high: 0, medium: 0, low: 0 }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />

        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Header */}
              <div className="flex items-center mb-6">
                <SidebarTrigger className="mr-4" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-3xl font-bold tracking-tight">
                        {isMyActionsView ? 'My Action Points' : 'All Action Points'}
                      </h1>
                      <p className="text-muted-foreground">
                        {isMyActionsView 
                          ? 'Manage and track your personal action points from meetings'
                          : 'Manage and track all action points across the organization'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {getStatCards().map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Priority Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Priority Breakdown</CardTitle>
          <CardDescription>Distribution of action points by priority level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{priorityBreakdown.critical}</div>
              <div className="text-sm text-gray-600">Critical</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{priorityBreakdown.high}</div>
              <div className="text-sm text-gray-600">High</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{priorityBreakdown.medium}</div>
              <div className="text-sm text-gray-600">Medium</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{priorityBreakdown.low}</div>
              <div className="text-sm text-gray-600">Low</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Points List */}
      <ActionPointsList
        {...(isMyActionsView ? { ownerId: user?.id, assignedById: user?.id } : {})}
        title={isMyActionsView ? "My Action Points" : "All Action Points"}
        showCreateButton={false}
        showMeetingInfo={true}
        compact={false}
        enablePagination={true}
      />
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

export default Actions
