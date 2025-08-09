import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  RefreshCw,
  Search,
  Filter,
  ExternalLink,
  Loader2,
  AlertCircle,
  Eye,
  Edit,
  Trash2
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import {
  useListGoogleCalendarEvents,
  useDeleteGoogleCalendarEvent,
  useGetUserGoogleCalendar
} from '@/hooks/useGoogleCalendar'

interface CalendarEvent {
  id: string
  summary: string
  description?: string
  start: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  end: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  attendees?: Array<{
    email: string
    displayName?: string
    responseStatus: 'needsAction' | 'declined' | 'tentative' | 'accepted'
  }>
  location?: string
  htmlLink: string
  status: 'confirmed' | 'tentative' | 'cancelled'
  created: string
  updated: string
  organizer: {
    email: string
    displayName?: string
  }
}

interface CalendarEventsListProps {
  onEventUpdated?: () => void
  refreshTrigger?: number
}

const CalendarEventsList = ({ onEventUpdated, refreshTrigger }: CalendarEventsListProps) => {
  const { user } = useAuth()
  const { toast } = useToast()
  const listEvents = useListGoogleCalendarEvents()
  const deleteEvent = useDeleteGoogleCalendarEvent()
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '')

  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [filteredEvents, setFilteredEvents] = useState<CalendarEvent[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(false)

  const isConnected = userCalendar?.google_calendar_email && userCalendar?.google_calendar_token_expires_at

  const fetchEvents = async () => {
    if (!user?.id || !isConnected) return

    setIsLoading(true)
    try {
      const result = await listEvents.mutateAsync(user.id)
      
      if (result.success && result.events) {
        setEvents(result.events)
        toast({
          title: 'Events Loaded',
          description: `Found ${result.events.length} calendar events`,
        })
      } else {
        throw new Error(result.error || 'Failed to fetch calendar events')
      }
    } catch (error) {
      toast({
        title: 'Failed to Load Events',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteEvent = async (eventId: string, eventTitle: string) => {
    if (!user?.id) return

    const confirmed = window.confirm(`Are you sure you want to delete "${eventTitle}"?`)
    if (!confirmed) return

    try {
      const result = await deleteEvent.mutateAsync({
        userId: user.id,
        eventId
      })

      if (result.success) {
        setEvents(prev => prev.filter(event => event.id !== eventId))
        toast({
          title: 'Event Deleted',
          description: `"${eventTitle}" has been deleted from your calendar`,
        })
        onEventUpdated?.()
      } else {
        throw new Error(result.error || 'Failed to delete event')
      }
    } catch (error) {
      toast({
        title: 'Failed to Delete Event',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      })
    }
  }

  const formatDateTime = (dateTime: string | undefined, date: string | undefined) => {
    if (!dateTime && !date) return 'No date'
    
    const eventDate = new Date(dateTime || date || '')
    
    if (date && !dateTime) {
      // All-day event
      return eventDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) + ' (All day)'
    }
    
    return eventDate.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const getStatusBadgeVariant = (status: string) => {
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

  const getAttendeeStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'text-green-600'
      case 'declined':
        return 'text-red-600'
      case 'tentative':
        return 'text-yellow-600'
      default:
        return 'text-gray-600'
    }
  }

  const isUpcoming = (event: CalendarEvent) => {
    const eventDate = new Date(event.start.dateTime || event.start.date || '')
    return eventDate > new Date()
  }

  // Filter events based on search and status
  useEffect(() => {
    let filtered = events

    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      if (statusFilter === 'upcoming') {
        filtered = filtered.filter(isUpcoming)
      } else if (statusFilter === 'past') {
        filtered = filtered.filter(event => !isUpcoming(event))
      } else {
        filtered = filtered.filter(event => event.status === statusFilter)
      }
    }

    // Sort by start time (upcoming first)
    filtered.sort((a, b) => {
      const dateA = new Date(a.start.dateTime || a.start.date || '')
      const dateB = new Date(b.start.dateTime || b.start.date || '')
      return dateA.getTime() - dateB.getTime()
    })

    setFilteredEvents(filtered)
  }, [events, searchTerm, statusFilter])

  // Refresh events when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger && isConnected) {
      fetchEvents()
    }
  }, [refreshTrigger])

  // Initial load
  useEffect(() => {
    if (isConnected) {
      fetchEvents()
    }
  }, [isConnected])

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Calendar Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please connect your Google Calendar in Settings to view and manage events.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Calendar Events
          <Badge variant="outline">{filteredEvents.length}</Badge>
        </CardTitle>
        <CardDescription>
          View and manage your Google Calendar events
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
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
          <Button
            onClick={fetchEvents}
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Events List */}
        {isLoading && events.length === 0 ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Loading calendar events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {events.length === 0 ? 'No calendar events found' : 'No events match your filters'}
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
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{event.summary}</h3>
                        <Badge variant={getStatusBadgeVariant(event.status)}>
                          {event.status}
                        </Badge>
                        {isUpcoming(event) && (
                          <Badge variant="outline" className="text-xs">
                            Upcoming
                          </Badge>
                        )}
                      </div>

                      {/* Date and Time */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>
                          {formatDateTime(event.start.dateTime, event.start.date)}
                          {event.end.dateTime !== event.start.dateTime && (
                            <span> - {formatDateTime(event.end.dateTime, event.end.date)}</span>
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
                      {event.attendees && event.attendees.length > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <div className="flex flex-wrap gap-1">
                            {event.attendees.slice(0, 3).map((attendee, index) => (
                              <Badge
                                key={index}
                                variant="outline"
                                className={`text-xs ${getAttendeeStatusColor(attendee.responseStatus)}`}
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
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(event.htmlLink, '_blank')}
                        title="View in Google Calendar"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      {event.organizer.email === userCalendar?.google_calendar_email && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteEvent(event.id, event.summary)}
                          disabled={deleteEvent.isPending}
                          title="Delete event"
                          className="text-destructive hover:text-destructive"
                        >
                          {deleteEvent.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      )}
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
            Showing {filteredEvents.length} of {events.length} events
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default CalendarEventsList
