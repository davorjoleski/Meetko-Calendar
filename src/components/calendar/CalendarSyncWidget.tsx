import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { 
  RefreshCw, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowRight
} from 'lucide-react'
import { EventSyncDelta } from '@/hooks/useCalendarSync'

interface CalendarSyncWidgetProps {
  delta: EventSyncDelta | null
  isLoading: boolean
  syncStatus: 'idle' | 'syncing' | 'complete' | 'error'
  syncError: string | null
  onSync: (autoResolve?: boolean) => void
  onApplyChanges: (delta: EventSyncDelta) => void
  onClearDelta: () => void
}

const CalendarSyncWidget = ({
  delta,
  isLoading,
  syncStatus,
  syncError,
  onSync,
  onApplyChanges,
  onClearDelta
}: CalendarSyncWidgetProps) => {

  const formatEventDateTime = (event: any) => {
    const startDate = new Date(event.start?.dateTime || event.start?.date || event.start_datetime || event.start_date || '')
    
    if (event.start?.date || event.start_date) {
      // All-day event
      return startDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      })
    }
    
    return startDate.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const getSyncStatusIcon = () => {
    switch (syncStatus) {
      case 'syncing':
        return <RefreshCw className="h-4 w-4 animate-spin" />
      case 'complete':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const getSyncStatusText = () => {
    switch (syncStatus) {
      case 'syncing':
        return 'Syncing...'
      case 'complete':
        return delta ? 'Sync Complete - Review Changes' : 'All events are up to date'
      case 'error':
        return 'Sync Failed'
      default:
        return 'Calendar Sync'
    }
  }

  const getTotalChanges = () => {
    if (!delta) return 0
    return delta.newInGoogle.length + delta.updatedInGoogle.length + delta.deletedFromGoogle.length
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          {getSyncStatusIcon()}
          {getSyncStatusText()}
          {getTotalChanges() > 0 && (
            <Badge variant="secondary">{getTotalChanges()} changes</Badge>
          )}
        </CardTitle>
        <CardDescription>
          Sync your Google Calendar with database to add custom importance flags
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Sync Error */}
        {syncError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{syncError}</AlertDescription>
          </Alert>
        )}

        {/* Sync Controls */}
        <div className="flex gap-2">
          <Button 
            onClick={() => onSync(false)}
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Check for Changes
          </Button>
          
          <Button 
            onClick={() => onSync(true)}
            disabled={isLoading}
            size="sm"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Auto-Sync All
          </Button>
        </div>

        {/* Delta Display */}
        {delta && getTotalChanges() > 0 && (
          <div className="space-y-4">
            <Separator />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Detected Changes</h4>
                <div className="flex gap-2">
                  <Button
                    onClick={() => onApplyChanges(delta)}
                    size="sm"
                    variant="default"
                  >
                    Apply All Changes
                  </Button>
                  <Button
                    onClick={onClearDelta}
                    size="sm"
                    variant="outline"
                  >
                    Dismiss
                  </Button>
                </div>
              </div>

              {/* New Events */}
              {delta.newInGoogle.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Plus className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-600">
                      New Events ({delta.newInGoogle.length})
                    </span>
                  </div>
                  <div className="space-y-1 ml-6">
                    {delta.newInGoogle.slice(0, 3).map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-2 bg-green-50 rounded text-sm">
                        <div>
                          <div className="font-medium">{event.summary}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatEventDateTime(event)}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-green-600" />
                      </div>
                    ))}
                    {delta.newInGoogle.length > 3 && (
                      <div className="text-xs text-muted-foreground ml-2">
                        +{delta.newInGoogle.length - 3} more events
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Updated Events */}
              {delta.updatedInGoogle.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Edit className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-600">
                      Updated Events ({delta.updatedInGoogle.length})
                    </span>
                  </div>
                  <div className="space-y-1 ml-6">
                    {delta.updatedInGoogle.slice(0, 3).map(({ googleEvent, dbEvent }) => (
                      <div key={googleEvent.id} className="flex items-center justify-between p-2 bg-blue-50 rounded text-sm">
                        <div>
                          <div className="font-medium">{googleEvent.summary}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatEventDateTime(googleEvent)}
                          </div>
                          {dbEvent.importance_flag && (
                            <Badge variant="outline" className="text-xs mt-1">
                              {dbEvent.importance_flag}
                            </Badge>
                          )}
                        </div>
                        <ArrowRight className="h-4 w-4 text-blue-600" />
                      </div>
                    ))}
                    {delta.updatedInGoogle.length > 3 && (
                      <div className="text-xs text-muted-foreground ml-2">
                        +{delta.updatedInGoogle.length - 3} more events
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Deleted Events */}
              {delta.deletedFromGoogle.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Trash2 className="h-4 w-4 text-red-600" />
                    <span className="font-medium text-red-600">
                      Deleted Events ({delta.deletedFromGoogle.length})
                    </span>
                  </div>
                  <div className="space-y-1 ml-6">
                    {delta.deletedFromGoogle.slice(0, 3).map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-2 bg-red-50 rounded text-sm">
                        <div>
                          <div className="font-medium">{event.summary}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatEventDateTime(event)}
                          </div>
                          {event.importance_flag && (
                            <Badge variant="outline" className="text-xs mt-1">
                              {event.importance_flag}
                            </Badge>
                          )}
                        </div>
                        <ArrowRight className="h-4 w-4 text-red-600" />
                      </div>
                    ))}
                    {delta.deletedFromGoogle.length > 3 && (
                      <div className="text-xs text-muted-foreground ml-2">
                        +{delta.deletedFromGoogle.length - 3} more events
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* No Changes Message */}
        {delta && getTotalChanges() === 0 && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              All events are synchronized between Google Calendar and database.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

export default CalendarSyncWidget
