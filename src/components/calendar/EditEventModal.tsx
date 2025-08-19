import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CalendarIcon, Clock, MapPin, Users, Save, X } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import ImportanceSelector, { ImportanceType } from './ImportanceSelector'
import { useUpdateGoogleCalendarEvent } from '@/hooks/useGoogleCalendar'
import { useCalendarSync } from '@/hooks/useCalendarSync'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/useAuth'

interface CalendarEvent {
  id: string
  google_event_id: string
  summary: string
  description?: string | null
  location?: string | null
  start_datetime?: string | null
  end_datetime?: string | null
  start_date?: string | null
  end_date?: string | null
  timezone?: string | null
  status?: string | null
  importance_flag?: ImportanceType | null
  attendees?: any[] | null
  html_link?: string | null
}

interface EditEventModalProps {
  event: CalendarEvent | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEventUpdated: () => void
}

const EditEventModal = ({ event, open, onOpenChange, onEventUpdated }: EditEventModalProps) => {
  const { user } = useAuth()
  const { toast } = useToast()
  const updateGoogleEvent = useUpdateGoogleCalendarEvent()
  const { updateImportance, updateDatabaseEvent } = useCalendarSync()
  
  const [formData, setFormData] = useState({
    summary: '',
    description: '',
    location: '',
    startDate: new Date(),
    endDate: new Date(),
    startTime: '',
    endTime: '',
    isAllDay: false,
    status: 'confirmed' as 'confirmed' | 'tentative' | 'cancelled',
    importance_flag: null as ImportanceType | null
  })

  const [isLoading, setIsLoading] = useState(false)

  // Initialize form data when event changes
  useEffect(() => {
    if (event) {
      const isAllDay = Boolean(event.start_date && !event.start_datetime)
      const startDateTime = event.start_datetime ? new Date(event.start_datetime) : 
                           event.start_date ? new Date(event.start_date) : new Date()
      const endDateTime = event.end_datetime ? new Date(event.end_datetime) : 
                         event.end_date ? new Date(event.end_date) : new Date()

      setFormData({
        summary: event.summary || '',
        description: event.description || '',
        location: event.location || '',
        startDate: startDateTime,
        endDate: endDateTime,
        startTime: isAllDay ? '' : format(startDateTime, 'HH:mm'),
        endTime: isAllDay ? '' : format(endDateTime, 'HH:mm'),
        isAllDay,
        status: (event.status as any) || 'confirmed',
        importance_flag: event.importance_flag || null
      })
    }
  }, [event])

  const handleSave = async () => {
    if (!event) return

    setIsLoading(true)
    try {
      // Prepare event data for Google Calendar
      let startDateTime: string
      let endDateTime: string

      if (formData.isAllDay) {
        // All-day event - use date format
        startDateTime = format(formData.startDate, 'yyyy-MM-dd')
        endDateTime = format(formData.endDate, 'yyyy-MM-dd')
      } else {
        // Timed event - combine date and time
        const [startHour, startMinute] = formData.startTime.split(':').map(Number)
        const [endHour, endMinute] = formData.endTime.split(':').map(Number)
        
        const startDateWithTime = new Date(formData.startDate)
        startDateWithTime.setHours(startHour, startMinute, 0, 0)
        
        const endDateWithTime = new Date(formData.endDate)
        endDateWithTime.setHours(endHour, endMinute, 0, 0)
        
        startDateTime = startDateWithTime.toISOString()
        endDateTime = endDateWithTime.toISOString()
      }

      const eventData = {
        summary: formData.summary,
        description: formData.description,
        location: formData.location,
        start: formData.isAllDay ? 
          { date: startDateTime } : 
          { dateTime: startDateTime, timeZone: event.timezone || 'UTC' },
        end: formData.isAllDay ? 
          { date: endDateTime } : 
          { dateTime: endDateTime, timeZone: event.timezone || 'UTC' },
        status: formData.status
      }

      // Update event in Google Calendar
      const result = await updateGoogleEvent.mutateAsync({
        userId: user?.id || '',
        eventId: event.google_event_id,
        eventData
      })

      if (result.success) {
        // Update the database event with the Google Calendar response
        if (result.event) {
          updateDatabaseEvent({
            eventId: event.id,
            googleEventData: result.event
          })
        }

        // Update importance flag in database if changed
        if (formData.importance_flag !== event.importance_flag) {
          updateImportance({
            eventId: event.id,
            importance: formData.importance_flag as string
          })
        }

        toast({
          title: 'Event Updated',
          description: 'The event has been successfully updated in Google Calendar and synchronized with the database.',
        })

        onEventUpdated()
        onOpenChange(false)
      } else {
        throw new Error(result.error || 'Failed to update event')
      }
    } catch (error) {
      console.error('Failed to update event:', error)
      toast({
        title: 'Update Failed',
        description: error instanceof Error ? error.message : 'Failed to update event',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  if (!event) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Edit Event
          </DialogTitle>
          <DialogDescription>
            Update the event details. Changes will be synced to Google Calendar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Event Title */}
          <div className="space-y-2">
            <Label htmlFor="summary">Event Title *</Label>
            <Input
              id="summary"
              value={formData.summary}
              onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="Enter event title"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter event description"
              rows={3}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder="Enter event location"
            />
          </div>

          {/* Date and Time */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="allDay"
                checked={formData.isAllDay}
                onChange={(e) => setFormData(prev => ({ ...prev, isAllDay: e.target.checked }))}
                className="rounded"
              />
              <Label htmlFor="allDay">All-day event</Label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Start Date */}
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate ? format(formData.startDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => date && setFormData(prev => ({ ...prev, startDate: date }))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* End Date */}
              <div className="space-y-2">
                <Label>End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.endDate ? format(formData.endDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => date && setFormData(prev => ({ ...prev, endDate: date }))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Time inputs for non-all-day events */}
            {!formData.isAllDay && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime" className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Start Time
                  </Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime" className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    End Time
                  </Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label>Event Status</Label>
            <Select value={formData.status} onValueChange={(value: any) => setFormData(prev => ({ ...prev, status: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="tentative">Tentative</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Importance Flag */}
          <div className="space-y-2">
            <Label>Priority Level</Label>
            <ImportanceSelector
              value={formData.importance_flag}
              onChange={(importance) => setFormData(prev => ({ ...prev, importance_flag: importance }))}
            />
          </div>

          {/* Event Info */}
          <div className="space-y-2">
            <Label>Additional Info</Label>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">
                Google Event ID: {event.google_event_id}
              </Badge>
              {event.attendees && Array.isArray(event.attendees) && event.attendees.length > 0 && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {event.attendees.length} attendees
                </Badge>
              )}
              {event.html_link && (
                <a href={event.html_link} target="_blank" rel="noopener noreferrer">
                  <Badge variant="outline" className="hover:bg-blue-100 cursor-pointer">
                    View in Google Calendar
                  </Badge>
                </a>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isLoading}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isLoading || !formData.summary.trim()}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </div>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default EditEventModal
