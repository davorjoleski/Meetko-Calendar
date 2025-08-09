import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import { Calendar, Clock, MapPin, Users, X, Plus, Loader2, AlertCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useEmployees } from '@/hooks/useEmployees'
import { useCreateGoogleCalendarEvent } from '@/hooks/useGoogleCalendar'

interface CalendarEventCreatorProps {
  onEventCreated?: (eventData: any) => void
  defaultAttendees?: string[]
}

const CalendarEventCreator = ({ onEventCreated, defaultAttendees = [] }: CalendarEventCreatorProps) => {
  const { user } = useAuth()
  const { toast } = useToast()
  const { data: employees = [], isLoading: employeesLoading } = useEmployees()
  const createEvent = useCreateGoogleCalendarEvent()

  const [eventTitle, setEventTitle] = useState('')
  const [eventDescription, setEventDescription] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')
  const [attendees, setAttendees] = useState<string[]>(defaultAttendees)
  const [customEmail, setCustomEmail] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState('')

  const handleAddEmployee = () => {
    if (!selectedEmployee) return
    
    const employee = employees.find(emp => emp.id === selectedEmployee)
    if (employee?.email && !attendees.includes(employee.email)) {
      setAttendees(prev => [...prev, employee.email])
      setSelectedEmployee('')
    }
  }

  const handleAddCustomEmail = () => {
    const email = customEmail.trim()
    if (email && isValidEmail(email) && !attendees.includes(email)) {
      setAttendees(prev => [...prev, email])
      setCustomEmail('')
    }
  }

  const handleRemoveAttendee = (email: string) => {
    setAttendees(prev => prev.filter(e => e !== email))
  }

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleCreateEvent = async () => {
    if (!eventTitle.trim()) {
      toast({
        title: 'Missing Title',
        description: 'Please enter an event title',
        variant: 'destructive',
      })
      return
    }

    if (!startDate || !startTime) {
      toast({
        title: 'Missing Date/Time',
        description: 'Please select start date and time',
        variant: 'destructive',
      })
      return
    }

    if (!endDate || !endTime) {
      toast({
        title: 'Missing End Date/Time',
        description: 'Please select end date and time',
        variant: 'destructive',
      })
      return
    }

    try {
      const startDateTime = new Date(`${startDate}T${startTime}`).toISOString()
      const endDateTime = new Date(`${endDate}T${endTime}`).toISOString()

      if (new Date(startDateTime) >= new Date(endDateTime)) {
        toast({
          title: 'Invalid Time Range',
          description: 'End time must be after start time',
          variant: 'destructive',
        })
        return
      }

      const eventData = {
        summary: eventTitle,
        description: eventDescription,
        startDateTime,
        endDateTime,
        attendeeEmails: attendees,
        location: eventLocation
      }

      const result = await createEvent.mutateAsync({
        userId: user!.id,
        eventData
      })

      if (result.success) {
        toast({
          title: 'Event Created Successfully! 📅',
          description: `"${eventTitle}" has been scheduled${attendees.length > 0 ? ` with ${attendees.length} attendee${attendees.length > 1 ? 's' : ''}` : ''}`,
        })

        // Reset form
        setEventTitle('')
        setEventDescription('')
        setEventLocation('')
        setStartDate('')
        setStartTime('')
        setEndDate('')
        setEndTime('')
        setAttendees(defaultAttendees)

        // Notify parent component
        onEventCreated?.(result)
      } else {
        throw new Error(result.error || 'Failed to create calendar event')
      }
    } catch (error) {
      toast({
        title: 'Failed to Create Event',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      })
    }
  }

  const getEmployeeName = (email: string) => {
    const employee = employees.find(emp => emp.email === email)
    return employee ? `${employee.first_name} ${employee.last_name}` : email
  }

  // Auto-fill end date when start date changes
  const handleStartDateChange = (date: string) => {
    setStartDate(date)
    if (!endDate) {
      setEndDate(date)
    }
  }

  // Auto-suggest end time when start time changes
  const handleStartTimeChange = (time: string) => {
    setStartTime(time)
    if (!endTime && time) {
      const [hours, minutes] = time.split(':')
      const startHour = parseInt(hours)
      const endHour = startHour + 1
      setEndTime(`${endHour.toString().padStart(2, '0')}:${minutes}`)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Create Calendar Event
        </CardTitle>
        <CardDescription>
          Schedule a new meeting or event with automatic calendar invitations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Event Title */}
        <div>
          <Label htmlFor="event-title" className="text-sm font-medium">
            Event Title *
          </Label>
          <Input
            id="event-title"
            placeholder="Enter event title..."
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Event Description */}
        <div>
          <Label htmlFor="event-description" className="text-sm font-medium">
            Description
          </Label>
          <Textarea
            id="event-description"
            placeholder="Add event description, agenda, or notes..."
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
            className="mt-1"
            rows={3}
          />
        </div>

        {/* Date and Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Start Date & Time *
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
              <Input
                type="time"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              End Date & Time *
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || new Date().toISOString().split('T')[0]}
              />
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div>
          <Label htmlFor="event-location" className="text-sm font-medium flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Location
          </Label>
          <Input
            id="event-location"
            placeholder="Meeting room, video link, or address..."
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Attendees Section */}
        <div>
          <Label className="text-sm font-medium flex items-center gap-2 mb-3">
            <Users className="h-4 w-4" />
            Attendees ({attendees.length})
          </Label>

          {/* Current Attendees */}
          {attendees.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {attendees.map((email) => (
                <Badge key={email} variant="secondary" className="pr-1">
                  {getEmployeeName(email)}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 ml-1 hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => handleRemoveAttendee(email)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}

          {/* Add Employee */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={employeesLoading ? "Loading employees..." : "Select employee"} />
                </SelectTrigger>
                <SelectContent>
                  {employees
                    .filter(emp => emp.email && !attendees.includes(emp.email))
                    .map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.first_name} {employee.last_name} ({employee.email})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddEmployee}
                disabled={!selectedEmployee}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Add Custom Email */}
            <div className="flex gap-2">
              <Input
                placeholder="Add external email..."
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddCustomEmail()}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddCustomEmail}
                disabled={!customEmail.trim() || !isValidEmail(customEmail)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Connection Warning */}
        {!user?.id && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please log in to create calendar events
            </AlertDescription>
          </Alert>
        )}

        {/* Create Event Button */}
        <Button
          onClick={handleCreateEvent}
          disabled={createEvent.isPending || !eventTitle.trim() || !startDate || !startTime || !endDate || !endTime}
          className="w-full"
          size="lg"
        >
          {createEvent.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating Event...
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4 mr-2" />
              Create Calendar Event
            </>
          )}
        </Button>

        {attendees.length > 0 && (
          <p className="text-xs text-muted-foreground text-center">
            Calendar invitations will be sent to all attendees
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default CalendarEventCreator
