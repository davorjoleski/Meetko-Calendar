import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Plus, Search, Filter, SortAsc, SortDesc, ChevronLeft, ChevronRight } from 'lucide-react'
import { ActionPointCard } from './ActionPointCard'
import { CreateActionPointModal } from './CreateActionPointModal'
import { EditActionPointModal } from './EditActionPointModal'

import { useActionPoints } from '../../hooks/useActionPoints'
import type { ActionPointStatus, PriorityLevel } from '../../integrations/supabase/types'

interface ActionPointsListProps {
  meetingId?: string
  ownerId?: string
  title?: string
  showCreateButton?: boolean
  showMeetingInfo?: boolean
  compact?: boolean
  enablePagination?: boolean
  forceIncludeCompleted?: boolean
  hideTabs?: boolean
  assignedById?: string
}

export const ActionPointsList = ({
  meetingId,
  ownerId,
  assignedById,
  title = 'Action Points',
  showCreateButton = true,
  showMeetingInfo = false,
  compact = false,
  enablePagination = false,
  forceIncludeCompleted = false,
  hideTabs = false,
}: ActionPointsListProps) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<ActionPointStatus | 'all'>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'all'>('all')
  const [sortBy, setSortBy] = useState<'created_at' | 'due_date' | 'priority'>('created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [activeTab, setActiveTab] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingActionPoint, setEditingActionPoint] = useState<string | null>(null)


  const { data: actionPointsResponse, isLoading, error } = useActionPoints({
    meetingId,
    ownerId,
    assignedById,
    status: statusFilter === 'all' ? undefined : [statusFilter],
    priority: priorityFilter === 'all' ? undefined : [priorityFilter],
    includeCompleted: forceIncludeCompleted || activeTab === 'all' || activeTab === 'completed',
    sortBy,
    sortOrder,
    ...(enablePagination ? { page: currentPage, limit: 20 } : { limit: 1000 }),
  })



  const actionPoints = enablePagination ? actionPointsResponse?.data || [] : actionPointsResponse?.data || []
  const totalCount = actionPointsResponse?.count || 0
  const totalPages = enablePagination ? Math.ceil(totalCount / 20) : 1

  const filteredActionPoints = actionPoints.filter(ap => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        ap.title.toLowerCase().includes(searchLower) ||
        ap.description?.toLowerCase().includes(searchLower) ||
        ap.owner?.full_name?.toLowerCase().includes(searchLower)
      )
    }
    return true
  }).filter(ap => {
    // Skip tab filtering when in meeting context with forceIncludeCompleted
    if (meetingId && forceIncludeCompleted) {
      return true
    }
    
    switch (activeTab) {
      case 'pending': return ap.status === 'pending'
      case 'in_progress': return ap.status === 'in_progress'
      case 'completed': return ap.status === 'completed'
      case 'overdue': 
        return ap.due_date && 
               new Date(ap.due_date) < new Date() && 
               !['completed', 'cancelled'].includes(ap.status || '')
      default: return true
    }
  })

  const getTabCounts = () => {
    return {
      all: actionPoints.length,
      pending: actionPoints.filter(ap => ap.status === 'pending').length,
      in_progress: actionPoints.filter(ap => ap.status === 'in_progress').length,
      completed: actionPoints.filter(ap => ap.status === 'completed').length,
      overdue: actionPoints.filter(ap => 
        ap.due_date && 
        new Date(ap.due_date) < new Date() && 
        !['completed', 'cancelled'].includes(ap.status || '')
      ).length,
    }
  }

  const tabCounts = getTabCounts()

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            Error loading action points: {error.message}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{title}</CardTitle>
            {showCreateButton && meetingId && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Action Point
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search action points..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ActionPointStatus | 'all')}>
                <SelectTrigger className="w-32">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as PriorityLevel | 'all')}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => {
                const [field, order] = value.split('-')
                setSortBy(field as typeof sortBy)
                setSortOrder(order as typeof sortOrder)
              }}>
                <SelectTrigger className="w-40">
                  {sortOrder === 'asc' ? <SortAsc className="h-4 w-4 mr-2" /> : <SortDesc className="h-4 w-4 mr-2" />}
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at-desc">Newest First</SelectItem>
                  <SelectItem value="created_at-asc">Oldest First</SelectItem>
                  <SelectItem value="due_date-asc">Due Date (Soon)</SelectItem>
                  <SelectItem value="due_date-desc">Due Date (Late)</SelectItem>
                  <SelectItem value="priority-desc">High Priority</SelectItem>
                  <SelectItem value="priority-asc">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Conditional Tabs or Direct Content */}
          {enablePagination || hideTabs ? (
            <div className="space-y-4">
              {/* Pagination Info - only show when pagination is enabled */}
              {enablePagination && (
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>
                    Showing {filteredActionPoints.length > 0 ? ((currentPage - 1) * 20 + 1) : 0} to {Math.min(currentPage * 20, totalCount)} of {totalCount} action points
                  </span>
                </div>
              )}

              {/* Action Points List */}
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredActionPoints.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm ? 'No action points match your search.' : 'No action points found.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredActionPoints.map((actionPoint) => (
                    <ActionPointCard
                      key={actionPoint.id}
                      actionPoint={actionPoint}
                      showMeetingInfo={showMeetingInfo}
                      compact={compact}
                      onEdit={() => setEditingActionPoint(actionPoint.id)}
                    />
                  ))}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      const pageNum = currentPage <= 3 ? i + 1 : 
                                     currentPage >= totalPages - 2 ? totalPages - 4 + i :
                                     currentPage - 2 + i
                      
                      if (pageNum < 1 || pageNum > totalPages) return null
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className="w-8 h-8 p-0"
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all" className="relative">
                  All
                  {tabCounts.all > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 text-xs">
                      {tabCounts.all}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="pending" className="relative">
                  Pending
                  {tabCounts.pending > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 text-xs">
                      {tabCounts.pending}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="in_progress" className="relative">
                  In Progress
                  {tabCounts.in_progress > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 text-xs">
                      {tabCounts.in_progress}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="completed" className="relative">
                  Completed
                  {tabCounts.completed > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 text-xs">
                      {tabCounts.completed}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="overdue" className="relative">
                  Overdue
                  {tabCounts.overdue > 0 && (
                    <Badge variant="destructive" className="ml-2 h-5 min-w-5 text-xs">
                      {tabCounts.overdue}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredActionPoints.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {searchTerm ? 'No action points match your search.' : 'No action points found.'}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredActionPoints.map((actionPoint) => (
                      <ActionPointCard
                        key={actionPoint.id}
                        actionPoint={actionPoint}
                        showMeetingInfo={showMeetingInfo}
                        compact={compact}
                        onEdit={() => setEditingActionPoint(actionPoint.id)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {isCreateModalOpen && meetingId && (
        <CreateActionPointModal
          meetingId={meetingId}
          open={isCreateModalOpen}
          onOpenChange={setIsCreateModalOpen}
        />
      )}

      {editingActionPoint && (
        <EditActionPointModal
          actionPointId={editingActionPoint}
          open={!!editingActionPoint}
          onOpenChange={(open) => !open && setEditingActionPoint(null)}
        />
      )}


    </div>
  )
}
