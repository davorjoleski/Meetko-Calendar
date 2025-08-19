import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar, List, BarChart3, AlertCircle, Settings, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar'

import CalendarEventsList from './CalendarEventsList'
import DatabaseEventsList from './DatabaseEventsList'
import CalendarSyncWidget from './CalendarSyncWidget'
import { useCalendarSync } from '@/hooks/useCalendarSync'

interface CalendarManagerProps {
  defaultTab?: 'list' | 'stats'
  showSettings?: boolean
}

const CalendarManager = ({ defaultTab = 'list', showSettings = true }: CalendarManagerProps) => {
  const { user } = useAuth()
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '')
  const {
    dbEvents,
    delta,
    isLoading,
    syncStatus,
    syncError,
    performSync,
    applySyncChanges,
    clearDelta
  } = useCalendarSync()
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [isTodayEventsExpanded, setIsTodayEventsExpanded] = useState(false)
  
  const isConnected = userCalendar?.google_calendar_email && userCalendar?.google_calendar_token_expires_at

  // Compute stats and event lists from database events
  const { stats, todayEvents, upcomingEvents } = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    // Convert database events to a format similar to Google Calendar events
    const formattedEvents = dbEvents.map(event => ({
      id: event.google_event_id,
      summary: event.summary,
      description: event.description,
      start: {
        dateTime: event.start_datetime,
        date: event.start_date,
        timeZone: event.timezone
      },
      end: {
        dateTime: event.end_datetime,
        date: event.end_date,
        timeZone: event.timezone
      },
      attendees: event.attendees ? JSON.parse(JSON.stringify(event.attendees)) : [],
      location: event.location,
      htmlLink: event.html_link,
      status: event.status || 'confirmed',
      created: event.google_created_at || event.created_at,
      updated: event.google_updated_at || event.updated_at,
      organizer: event.organizer ? JSON.parse(JSON.stringify(event.organizer)) : null,
      importance_flag: event.importance_flag
    }))

    // Get today's events
    const todayEventsFiltered = formattedEvents.filter(event => {
      const eventDate = new Date(event.start.dateTime || event.start.date || '')
      return eventDate >= today && eventDate < tomorrow
    }).sort((a, b) => {
      const dateA = new Date(a.start.dateTime || a.start.date || '')
      const dateB = new Date(b.start.dateTime || b.start.date || '')
      return dateA.getTime() - dateB.getTime()
    })

    // Get upcoming events (next 7 days)
    const upcomingEventsFiltered = formattedEvents.filter(event => {
      const eventDate = new Date(event.start.dateTime || event.start.date || '')
      return eventDate >= now && eventDate <= nextWeek
    }).sort((a, b) => {
      const dateA = new Date(a.start.dateTime || a.start.date || '')
      const dateB = new Date(b.start.dateTime || b.start.date || '')
      return dateA.getTime() - dateB.getTime()
    })

    // Calculate stats
    const totalEvents = formattedEvents.length
    const upcomingCount = formattedEvents.filter(event => {
      const eventDate = new Date(event.start.dateTime || event.start.date || '')
      return eventDate > now
    }).length
    const pastCount = formattedEvents.filter(event => {
      const eventDate = new Date(event.start.dateTime || event.start.date || '')
      return eventDate <= now
    }).length
    const confirmedCount = formattedEvents.filter(e => e.status === 'confirmed').length
    const tentativeCount = formattedEvents.filter(e => e.status === 'tentative').length
    const cancelledCount = formattedEvents.filter(e => e.status === 'cancelled').length

    const statsData = {
      total: totalEvents,
      upcoming: upcomingCount,
      past: pastCount,
      today: todayEventsFiltered.length,
      confirmed: confirmedCount,
      tentative: tentativeCount,
      cancelled: cancelledCount
    }

    return {
      stats: statsData,
      todayEvents: todayEventsFiltered,
      upcomingEvents: upcomingEventsFiltered
    }
  }, [dbEvents])

  const handleEventUpdated = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const handleToggleTodayEvents = () => {
    setIsTodayEventsExpanded(prev => !prev)
  }

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Calendar Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>
                Google Calendar integration is not set up. Please connect your calendar to create and manage events.
              </span>
              {showSettings && (
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/settings'}>
                  <Settings className="h-4 w-4 mr-2" />
                  Go to Settings
                </Button>
              )}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Calendar Management
          </CardTitle>
          <CardDescription>
            Connected to: {userCalendar?.google_calendar_email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total Events</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.upcoming}</div>
              <div className="text-sm text-muted-foreground">Upcoming</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
              <div className="text-sm text-muted-foreground">Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.confirmed}</div>
              <div className="text-sm text-muted-foreground">Confirmed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Sync Widget */}
      <CalendarSyncWidget
        delta={delta}
        isLoading={isLoading}
        syncStatus={syncStatus}
        syncError={syncError}
        onSync={performSync}
        onApplyChanges={applySyncChanges}
        onClearDelta={clearDelta}
      />

      {/* Quick Stats */}
      {(todayEvents.length > 0 || upcomingEvents.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Today's Events */}
          {todayEvents.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Today's Events
                  <Badge variant="secondary">{todayEvents.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {(isTodayEventsExpanded ? todayEvents : todayEvents.slice(0, 3)).map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                    <div>
                      <div className="font-medium text-sm">{event.summary}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(event.start.dateTime || event.start.date || '').toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {event.status}
                    </Badge>
                  </div>
                ))}
                {todayEvents.length > 3 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleToggleTodayEvents}
                    className="w-full mt-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    {isTodayEventsExpanded ? (
                      <>
                        Show Less
                        <ChevronUp className="h-4 w-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Show {todayEvents.length - 3} More Events
                        <ChevronDown className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Upcoming Events */}
          {upcomingEvents.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Next 7 Days
                  <Badge variant="secondary">{upcomingEvents.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {upcomingEvents.slice(0, 3).map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                    <div>
                      <div className="font-medium text-sm">{event.summary}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(event.start.dateTime || event.start.date || '').toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {event.attendees?.length || 0} attendees
                    </Badge>
                  </div>
                ))}
                {upcomingEvents.length > 3 && (
                  <div className="text-center text-sm text-muted-foreground">
                    +{upcomingEvents.length - 3} more events
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            All Events
            {stats.total > 0 && (
              <Badge variant="secondary" className="ml-1">
                {stats.total}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Statistics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <DatabaseEventsList onEventUpdated={handleEventUpdated} />
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Event Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Event Status</CardTitle>
                <CardDescription>Distribution of event statuses</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Confirmed</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${stats.total > 0 ? (stats.confirmed / stats.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{stats.confirmed}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Tentative</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div
                        className="bg-yellow-600 h-2 rounded-full"
                        style={{ width: `${stats.total > 0 ? (stats.tentative / stats.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{stats.tentative}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Cancelled</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div
                        className="bg-red-600 h-2 rounded-full"
                        style={{ width: `${stats.total > 0 ? (stats.cancelled / stats.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{stats.cancelled}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Time Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Time Distribution</CardTitle>
                <CardDescription>Events by time period</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Past Events</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div
                        className="bg-gray-600 h-2 rounded-full"
                        style={{ width: `${stats.total > 0 ? (stats.past / stats.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{stats.past}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Today</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${stats.total > 0 ? (stats.today / stats.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{stats.today}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Upcoming</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${stats.total > 0 ? (stats.upcoming / stats.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{stats.upcoming}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Calendar Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">{stats.total}</div>
                  <div className="text-sm text-muted-foreground">Total Events</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-1">{stats.upcoming}</div>
                  <div className="text-sm text-muted-foreground">Upcoming</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">{stats.today}</div>
                  <div className="text-sm text-muted-foreground">Today</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-600 mb-1">{stats.past}</div>
                  <div className="text-sm text-muted-foreground">Past</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default CalendarManager
