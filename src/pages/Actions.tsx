import React, { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { ActionPointsTable } from '../components/action-points/ActionPointsTable'
import { ReassignedActionPointsTable } from '../components/action-points/ReassignedActionPointsTable'
import CriticalActionPointsWidget from '../components/action-points/CriticalActionPointsWidget'
import ActionPointsFilters from '../components/action-points/ActionPointsFilters'
import { useActionPointStats } from '../hooks/useActionPoints'
import { useAuth } from '../hooks/useAuth'
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar'
import SharedActionButtons from '../components/layout/SharedActionButtons'
import UserSwitcher from '../components/UserSwitcher'
import ErrorBoundary from '../components/ErrorBoundary'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar'

const Actions = () => {
  const { user, userRole, loading } = useAuth()
  const location = useLocation()
  
  // Filter states
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('')
  const [selectedPriority, setSelectedPriority] = useState('all')
  const [selectedDueDate, setSelectedDueDate] = useState('all')
  const [expandAllTables, setExpandAllTables] = useState(false)
  
  // Determine if this is "My Actions" view
  const isMyActionsView = location.pathname === '/actions/my'

  // Handler for critical action points widget click
  const handleCriticalClick = () => {
    setSelectedPriority('critical')
    setExpandAllTables(true)
    // Reset expand state after a short delay to allow tables to expand
    setTimeout(() => setExpandAllTables(false), 100)
  }
  
  // For non-General Managers, redirect to My Actions if they try to access All Actions
  if (!loading && userRole !== 'general_manager' && !isMyActionsView) {
    return <Navigate to="/actions/my" replace />
  }
  
  // Fetch data for stats
  const { data: stats, error: statsError } = useActionPointStats({ 
    timeRange: 'month',
    ...(isMyActionsView ? { userId: user?.id } : {})
  })

  // Handle stats error gracefully
  if (statsError) {
    console.error('Error fetching action point stats:', statsError)
  }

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

  const priorityBreakdown = stats?.byPriority || { critical: 0, high: 0, medium: 0, low: 0 }

  // If there's a stats error, show a fallback
  if (statsError && !stats) {
    return (
      <SidebarProvider defaultOpen={false}>
        <div className="flex h-screen bg-gray-50 w-full">
          <UserSwitcher />
          <SharedActionButtons />
          <RoleBasedSidebar userRole={userRole} />

          <SidebarInset className="flex-1 overflow-auto">
            <div className="p-8">
              <div className="max-w-7xl mx-auto space-y-6">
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
                
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-red-800 font-semibold mb-2">Connection Issue</h3>
                  <p className="text-red-700 text-sm">
                    Unable to load action points data. This might be due to a network connectivity issue.
                    Please check your internet connection and try refreshing the page.
                  </p>
                </div>
              </div>
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    )
  }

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

      {/* Critical Action Points & Priority Breakdown - Single Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Action Points Widget - Smaller */}
        <div>
          <ErrorBoundary>
            <CriticalActionPointsWidget
              userId={isMyActionsView ? user?.id : undefined}
              showViewAllButton={false}
              compact={true}
              onCriticalClick={handleCriticalClick}
            />
          </ErrorBoundary>
        </div>

        {/* Priority Breakdown - Smaller */}
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Priority Breakdown</CardTitle>
            <CardDescription className="text-sm">Distribution by priority level</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center">
                <div className="text-xl font-bold text-red-600">{priorityBreakdown.critical}</div>
                <div className="text-xs text-gray-600">Critical</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-orange-600">{priorityBreakdown.high}</div>
                <div className="text-xs text-gray-600">High</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-yellow-600">{priorityBreakdown.medium}</div>
                <div className="text-xs text-gray-600">Medium</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-green-600">{priorityBreakdown.low}</div>
                <div className="text-xs text-gray-600">Low</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <ActionPointsFilters
        employeeSearchTerm={employeeSearchTerm}
        selectedPriority={selectedPriority}
        selectedDueDate={selectedDueDate}
        onEmployeeSearchChange={setEmployeeSearchTerm}
        onPriorityChange={setSelectedPriority}
        onDueDateChange={setSelectedDueDate}
      />

      {/* Action Points Table */}
      <ErrorBoundary>
        <ActionPointsTable
          {...(isMyActionsView ? { ownerId: user?.id, assignedById: user?.id } : {})}
          title={isMyActionsView ? "My Action Points" : "All Action Points"}
          employeeSearchTerm={employeeSearchTerm}
          selectedPriority={selectedPriority}
          selectedDueDate={selectedDueDate}
          expandAll={expandAllTables}
        />
      </ErrorBoundary>

      {/* Re-assigned Action Points Table - Only show in My Actions view */}
      {isMyActionsView && (
        <ErrorBoundary>
          <ReassignedActionPointsTable
            userId={user?.id}
            title="Re-assigned Action Points"
          />
        </ErrorBoundary>
      )}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

export default Actions
