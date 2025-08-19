import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Search, 
  Filter, 
  ExternalLink, 
  Edit,
  RefreshCw
} from 'lucide-react'
import { useCalendarSync } from '@/hooks/useCalendarSync'
import ImportanceSelector, { ImportanceType } from './ImportanceSelector'
import EditEventModal from './EditEventModal'

interface DatabaseEventsListProps {
  onEventUpdated?: () => void
}

const DatabaseEventsList = ({ onEventUpdated }: DatabaseEventsListProps) => {
  const {
    dbEvents,
    isLoading,
    performSync,
    updateImportance
  } = useCalendarSync()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [importanceFilter, setImportanceFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [editingEvent, setEditingEvent] = useState<any>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  // Helper functions for date filtering
  const getDateRange = (filter: string) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    switch (filter) {
      case 'today': {
        const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
        return { start: today, end: tomorrow }
      }
      case 'this_week': {
        const startOfWeek = new Date(today)
        const dayOfWeek = startOfWeek.getDay()
        const diff = startOfWeek.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1) // Start from Monday
        startOfWeek.setDate(diff)
        
        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 7)
        
        return { start: startOfWeek, end: endOfWeek }
      }
      case 'next_week': {
        const startOfThisWeek = new Date(today)
        const dayOfWeek = startOfThisWeek.getDay()
        const diff = startOfThisWeek.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1) // Start from Monday
        startOfThisWeek.setDate(diff)
        
        const startOfNextWeek = new Date(startOfThisWeek)
        startOfNextWeek.setDate(startOfThisWeek.getDate() + 7)
        
        const endOfNextWeek = new Date(startOfNextWeek)
        endOfNextWeek.setDate(startOfNextWeek.getDate() + 7)
        
        return { start: startOfNextWeek, end: endOfNextWeek }
      }
      default:
        return null
    }
  }

  const isEventInDateRange = (event: any, range: { start: Date; end: Date } | null) => {
    if (!range) return true
    
    const eventDate = new Date(event.start_datetime || event.start_date || '')
    return eventDate >= range.start && eventDate < range.end
  }

  // Filter events
  const filteredEvents = dbEvents.filter(event => {
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      const matchesSearch = 
        event.summary.toLowerCase().includes(searchLower) ||
        event.description?.toLowerCase().includes(searchLower) ||
        event.location?.toLowerCase().includes(searchLower)
      if (!matchesSearch) return false
    }

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'upcoming') {
        const eventDate = new Date(event.start_datetime || event.start_date || '')
        if (eventDate <= new Date()) return false
      } else if (statusFilter === 'past') {
        const eventDate = new Date(event.start_datetime || event.start_date || '')
        if (eventDate > new Date()) return false
      } else {
        if (event.status !== statusFilter) return false
      }
    }

    // Importance filter
    if (importanceFilter !== 'all') {
      if (event.importance_flag !== importanceFilter) return false
    }

    // Date filter
    if (dateFilter !== 'all') {
      const dateRange = getDateRange(dateFilter)
      if (!isEventInDateRange(event, dateRange)) return false
    }

    return true
  })

  const formatDateTime = (dateTime: string | null, date: string | null) => {
    const eventDate = new Date(dateTime || date || '')
    
    if (date && !dateTime) {
      // All-day event
      return eventDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      })
    }
    
    return eventDate.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'confirmed':
        return 'default'
      case 'tentative':
        return 'secondary'
      case 'cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const isUpcoming = (event: any) => {
    const eventDate = new Date(event.start_datetime || event.start_date || '')
    return eventDate > new Date()
  }

  const handleEditEvent = (event: any) => {
    setEditingEvent(event)
    setIsEditModalOpen(true)
  }

  const handleEventUpdated = () => {
    onEventUpdated?.()
    performSync(true) // Re-sync to get latest data
  }

  const handleImportanceChange = (eventId: string, importance: ImportanceType) => {
    updateImportance({ eventId, importance })
  }

  // Helper to get count for date filters
  const getDateFilterCount = (filter: string) => {
    if (filter === 'all') return dbEvents.length
    const dateRange = getDateRange(filter)
    return dbEvents.filter(event => isEventInDateRange(event, dateRange)).length
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Database Events
            <Badge variant="secondary">{filteredEvents.length}</Badge>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates ({getDateFilterCount('all')})</SelectItem>
                <SelectItem value="today">Today ({getDateFilterCount('today')})</SelectItem>
                <SelectItem value="this_week">This Week ({getDateFilterCount('this_week')})</SelectItem>
                <SelectItem value="next_week">Next Week ({getDateFilterCount('next_week')})</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="past">Past</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="tentative">Tentative</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={importanceFilter} onValueChange={setImportanceFilter}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="client">Client</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="internal">Internal</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="informative">Informative</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() => performSync()}
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          {/* Events List */}
          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Loading database events...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {dbEvents.length === 0 ? 'No database events found' : 'No events match your filters'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEvents.map((event) => (
                <Card key={event.id} className="border border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-2">
                        {/* Title and Status */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium">{event.summary}</h3>
                          <Badge variant={getStatusBadgeVariant(event.status)}>
                            {event.status || 'confirmed'}
                          </Badge>
                          {isUpcoming(event) && (
                            <Badge variant="outline" className="text-xs">
                              Upcoming
                            </Badge>
                          )}
                          {event.importance_flag && (
                            <ImportanceSelector
                              value={event.importance_flag as ImportanceType}
                              onChange={(importance) => handleImportanceChange(event.id, importance)}
                            />
                          )}
                        </div>

                        {/* Date and Time */}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>
                            {formatDateTime(event.start_datetime, event.start_date)}
                            {(event.end_datetime !== event.start_datetime || event.end_date !== event.start_date) && (
                              <span> - {formatDateTime(event.end_datetime, event.end_date)}</span>
                            )}
                          </span>
                        </div>

                        {/* Location */}
                        {event.location && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{event.location}</span>
                          </div>
                        )}

                        {/* Description */}
                        {event.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {event.description}
                          </p>
                        )}

                        {/* Attendees */}
                        {event.attendees && Array.isArray(event.attendees) && event.attendees.length > 0 && (
                          <div className="flex items-center gap-2 text-sm">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <div className="flex flex-wrap gap-1">
                              {event.attendees.slice(0, 3).map((attendee: any, index: number) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {attendee.displayName || attendee.email}
                                </Badge>
                              ))}
                              {event.attendees.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{event.attendees.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Priority Selector if no importance set */}
                        {!event.importance_flag && (
                          <div className="pt-2">
                            <ImportanceSelector
                              value={null}
                              onChange={(importance) => handleImportanceChange(event.id, importance)}
                            />
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditEvent(event)}
                          title="Edit Event"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => event.html_link && window.open(event.html_link, '_blank')}
                          title="View in Google Calendar"
                          disabled={!event.html_link}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Summary */}
          {filteredEvents.length > 0 && (
            <div className="text-xs text-muted-foreground text-center pt-4 border-t">
              Showing {filteredEvents.length} of {dbEvents.length} events
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Event Modal */}
      <EditEventModal
        event={editingEvent}
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onEventUpdated={handleEventUpdated}
      />
    </>
  )
}

export default DatabaseEventsList
