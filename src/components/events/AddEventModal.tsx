import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useEmployees } from '@/hooks/useEmployees';
import { useCreateEvent } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { useCreateGoogleCalendarEvent, useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { useCreateScheduledMeeting } from '@/hooks/useScheduledMeetings';

import { supabase } from '@/integrations/supabase/client';

const eventSchema = z.object({
  employee_id: z.string().min(1, 'Please select an employee'),
  event_type: z.string().min(1, 'Please select an event type'),
  event_date: z.date({
    required_error: 'Please select an event date',
  }),
  title: z.string().min(1, 'Please enter a title'),
  description: z.string().optional(),
  category: z.string().optional(),
  start_time: z.string().min(1, 'Please select start time'),
  end_time: z.string().min(1, 'Please select end time'),
});

type EventFormData = z.infer<typeof eventSchema>;

interface AddEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedEmployeeId?: string;
}

const eventTypes = [
  { value: 'meeting', label: 'Meeting 1:1' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'performance_evaluation', label: 'Performance Evaluation' },
  { value: 'salary_change', label: 'Salary Change' },
  { value: 'bonus', label: 'Bonus' },
  { value: 'training', label: 'Training' },
  { value: 'promotion', label: 'Promotion' },
  { value: 'warning', label: 'Warning' },
  { value: 'recognition', label: 'Recognition' },
  { value: 'other', label: 'Other' },
];

const AddEventModal: React.FC<AddEventModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId,
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '');
  const createEvent = useCreateEvent();

  const createCalendarEvent = useCreateGoogleCalendarEvent();
  const createScheduledMeeting = useCreateScheduledMeeting();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter out the logged-in user from the employees list
  const availableEmployees = employees.filter(employee => employee.email !== user?.email);
  const hasGoogleCalendar = Boolean(userCalendar?.google_calendar_email);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      employee_id: (preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) ? preSelectedEmployeeId : '',
      event_type: '',
      event_date: new Date(),
      title: '',
      description: '',
      category: '',
      start_time: '10:00',
      end_time: '11:00',
    },
  });

  // Set pre-selected employee when modal opens (exclude logged-in user)
  useEffect(() => {
    if (preSelectedEmployeeId && open && preSelectedEmployeeId !== user?.id) {
      form.setValue('employee_id', preSelectedEmployeeId);
    }
  }, [preSelectedEmployeeId, open, form, user?.id]);

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);

    try {
      // Create event for selected employee
      await createEvent.mutateAsync({
        employee_id: data.employee_id,
        event_type: data.event_type,
        event_date: data.event_date.toISOString(),
        title: data.title,
        description: data.description || null,
        category: data.category || null,
        related_person_name: null,
      });

      // Create scheduled meeting record for all event types
      let createdMeeting = null;
      if (user?.id) {
        // Create the scheduled datetime using the selected date and start time
        const selectedDate = new Date(data.event_date);
        const [startHours, startMinutes] = data.start_time.split(':').map(Number);

        // Create a new date with the selected date and start time in local timezone
        const scheduledDateTime = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate(),
          startHours,
          startMinutes,
          0,
          0
        );

        // Create scheduled meeting entry for selected employee
        createdMeeting = await createScheduledMeeting.mutateAsync({
          manager_id: user.id,
          employee_id: data.employee_id,
          scheduled_date: scheduledDateTime.toISOString(),
          agenda: data.description || data.title,
          meeting_type: data.event_type,
        });
      }

      // Create Google Calendar event if user has Google Calendar connected
      if (hasGoogleCalendar && user?.id && data.start_time && data.end_time) {
        const selectedEmployee = availableEmployees.find(emp => emp.id === data.employee_id);
        const attendeeEmail = selectedEmployee?.email;

        if (attendeeEmail) {
          const eventDate = data.event_date;

          // Create start and end datetime using the selected date and times
          const [startHours, startMinutes] = data.start_time.split(':').map(Number);
          const [endHours, endMinutes] = data.end_time.split(':').map(Number);

          const startDateTime = new Date(eventDate);
          startDateTime.setHours(startHours, startMinutes, 0, 0);

          const endDateTime = new Date(eventDate);
          endDateTime.setHours(endHours, endMinutes, 0, 0);

          const startDateTimeISO = startDateTime.toISOString();
          const endDateTimeISO = endDateTime.toISOString();

          const employeeName = `${selectedEmployee.first_name} ${selectedEmployee.last_name}`;

          try {
            const calendarEventData = {
              summary: data.title,
              description: data.description || `${data.event_type.replace('_', ' ').toUpperCase()} event with ${employeeName}`,
              startDateTime: startDateTimeISO,
              endDateTime: endDateTimeISO,
              attendeeEmails: [attendeeEmail],
              location: ''
            };

            const calendarResult = await createCalendarEvent.mutateAsync({
              userId: user.id,
              eventData: calendarEventData
            });

            // Update scheduled meeting record with Google Calendar event ID if meeting was created
            if (createdMeeting && calendarResult?.eventId) {
              await supabase
                .from('scheduled_meetings')
                .update({ google_calendar_event_id: calendarResult.eventId })
                .eq('id', createdMeeting.id);
            }

            toast({
              title: 'Event Created Successfully! 📅',
              description: `Employee event and scheduled meeting recorded. Calendar invitation sent to ${employeeName}.`,
            });
          } catch (calendarError) {
            console.error('Calendar event creation failed:', calendarError);
            toast({
              title: 'Event Created with Warning',
              description: 'Employee event was recorded, but calendar event creation failed. Please create the calendar event manually if needed.',
              variant: 'destructive',
            });
          }
        }
      } else {
        toast({
          title: 'Event Created',
          description: `Employee event and scheduled meeting have been successfully recorded.`,
        });
      }

      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: 'Error',
        description: 'Failed to create event. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.reset({
      employee_id: (preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) ? preSelectedEmployeeId : '',
      event_type: '',
      event_date: new Date(),
      title: '',
      description: '',
      category: '',
      start_time: '10:00',
      end_time: '11:00',
    });
    onOpenChange(false);
  };

  // Auto-suggest end time when start time changes
  const handleStartTimeChange = (time: string) => {
    if (time) {
      const [hours, minutes] = time.split(':');
      const startHour = parseInt(hours);
      const endHour = startHour + 1;
      form.setValue('end_time', `${endHour.toString().padStart(2, '0')}:${minutes}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Employee Event</DialogTitle>
          <DialogDescription>
            Record a new event for an employee such as meetings, feedback, or other important milestones.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Employee Selection */}
            <FormField
              control={form.control}
              name="employee_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an employee" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableEmployees.map((employee) => (
                        <SelectItem key={employee.id} value={employee.id}>
                          {employee.first_name} {employee.last_name || ''} ({employee.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Event Type */}
            <FormField
              control={form.control}
              name="event_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select event type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {eventTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Event Date */}
            <FormField
              control={form.control}
              name="event_date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Event Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={date => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <input
                      type="text"
                      placeholder="Enter event title..."
                      {...field}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any additional details about this event..."
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            {/* Meeting Time */}
            <div className="border-t pt-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="start_time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Start Time
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            handleStartTimeChange(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="end_time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        End Time
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {hasGoogleCalendar && (
                <p className="text-xs text-muted-foreground mt-2">
                  📅 Calendar invitation will be sent to the selected employee automatically
                </p>
              )}

              {!hasGoogleCalendar && (
                <div className="bg-muted/50 p-3 rounded-lg mt-3">
                  <p className="text-xs text-muted-foreground mb-2">
                    💡 <strong>Tip:</strong> Connect your Google Calendar in Settings to automatically send calendar invitations to the employee.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/settings'}
                  >
                    Go to Settings
                  </Button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Event'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddEventModal; 