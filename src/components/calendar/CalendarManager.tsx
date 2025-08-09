import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar, Plus, List, BarChart3, AlertCircle, Settings } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar'
import CalendarEventCreator from './CalendarEventCreator'
import CalendarEventsList from './CalendarEventsList'
import useCalendarEvents from '@/hooks/useCalendarEvents'

interface CalendarManagerProps {
  defaultTab?: 'create' | 'list' | 'stats'
  showSettings?: boolean
}

const CalendarManager = ({ defaultTab = 'create', showSettings = true }: CalendarManagerProps) => {
  const { user } = useAuth()
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '')
  const { stats, upcomingEvents, todayEvents, isConnected } = useCalendarEvents()
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleEventCreated = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const handleEventUpdated = () => {
    setRefreshTrigger(prev => prev + 1)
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
                {todayEvents.slice(0, 3).map((event) => (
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
                  <div className="text-center text-sm text-muted-foreground">
                    +{todayEvents.length - 3} more events
                  </div>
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="create" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Event
          </TabsTrigger>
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

        <TabsContent value="create" className="space-y-4">
          <CalendarEventCreator onEventCreated={handleEventCreated} />
        </TabsContent>

        <TabsContent value="list" className="space-y-4">
          <CalendarEventsList onEventUpdated={handleEventUpdated} refreshTrigger={refreshTrigger} />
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
