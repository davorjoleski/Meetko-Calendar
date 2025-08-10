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
import { Badge } from '@/components/ui/badge';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { CalendarIcon, Clock, X, Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useEmployees } from '@/hooks/useEmployees';
import { useCreateEvent } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { useCreateGoogleCalendarEvent, useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { useCreateScheduledMeeting } from '@/hooks/useScheduledMeetings';

import { supabase } from '@/integrations/supabase/client';

const eventSchema = z.object({
  employee_ids: z.array(z.string()).min(1, 'Please select at least one employee'),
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
  const [employeeSelectOpen, setEmployeeSelectOpen] = useState(false);

  // Filter out the logged-in user from the employees list
  const availableEmployees = employees.filter(employee => employee.email !== user?.email);
  const hasGoogleCalendar = Boolean(userCalendar?.google_calendar_email);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      employee_ids: (preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) ? [preSelectedEmployeeId] : [],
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
      form.setValue('employee_ids', [preSelectedEmployeeId]);
    }
  }, [preSelectedEmployeeId, open, form, user?.id]);

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);

    try {
      // Create events for all selected employees
      const eventPromises = data.employee_ids.map(employeeId =>
        createEvent.mutateAsync({
          employee_id: employeeId,
          event_type: data.event_type,
          event_date: data.event_date.toISOString(),
          title: data.title,
          description: data.description || null,
          category: data.category || null,
          related_person_name: null,
        })
      );

      await Promise.all(eventPromises);

      // Create meeting records if event type is 'meeting'
      let createdMeetings = [];
      if (data.event_type === 'meeting' && user?.id) {
        const startDateTime = new Date(data.event_date);
        const [startHours, startMinutes] = data.start_time.split(':').map(Number);
        startDateTime.setHours(startHours, startMinutes, 0, 0);

        // Create scheduled meeting entries for each selected employee
        const meetingPromises = data.employee_ids.map(employeeId =>
          createScheduledMeeting.mutateAsync({
            manager_id: user.id,
            employee_id: employeeId,
            scheduled_date: startDateTime.toISOString(),
            agenda: data.description || data.title,
            meeting_type: data.event_type,
          })
        );

        createdMeetings = await Promise.all(meetingPromises);
      }

      // Create Google Calendar event if user has Google Calendar connected
      if (hasGoogleCalendar && user?.id && data.start_time && data.end_time) {
        const selectedEmployees = availableEmployees.filter(emp => data.employee_ids.includes(emp.id));
        const attendeeEmails = selectedEmployees.filter(emp => emp.email).map(emp => emp.email);

        if (attendeeEmails.length > 0) {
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

          const employeeNames = selectedEmployees.map(emp => `${emp.first_name} ${emp.last_name}`).join(', ');

          try {
            const calendarEventData = {
              summary: data.title,
              description: data.description || `${data.event_type.replace('_', ' ').toUpperCase()} event with ${employeeNames}`,
              startDateTime: startDateTimeISO,
              endDateTime: endDateTimeISO,
              attendeeEmails,
              location: ''
            };

            const calendarResult = await createCalendarEvent.mutateAsync({
              userId: user.id,
              eventData: calendarEventData
            });

            // Update scheduled meeting records with Google Calendar event ID if meetings were created
            if (createdMeetings.length > 0 && calendarResult?.eventId) {
              const updatePromises = createdMeetings.map(meeting =>
                supabase
                  .from('scheduled_meetings')
                  .update({ google_calendar_event_id: calendarResult.eventId })
                  .eq('id', meeting.id)
              );
              await Promise.all(updatePromises);
            }

            const eventCount = data.employee_ids.length;
            const hasMeetings = data.event_type === 'meeting' && createdMeetings.length > 0;

            toast({
              title: 'Events Created Successfully! 📅',
              description: hasMeetings
                ? `${eventCount} employee event${eventCount > 1 ? 's' : ''} and ${createdMeetings.length} meeting${createdMeetings.length > 1 ? 's' : ''} recorded. Calendar invitations sent to all attendees.`
                : `Employee events recorded and calendar invitations sent to ${eventCount} employee${eventCount > 1 ? 's' : ''}`,
            });
          } catch (calendarError) {
            console.error('Calendar event creation failed:', calendarError);
            toast({
              title: 'Events Created with Warning',
              description: 'Employee events were recorded, but calendar event creation failed. Please create the calendar event manually if needed.',
              variant: 'destructive',
            });
          }
        }
      } else {
        const eventCount = data.employee_ids.length;
        const hasMeetings = data.event_type === 'meeting' && createdMeetings.length > 0;

        toast({
          title: 'Events Created',
          description: hasMeetings
            ? `${eventCount} employee event${eventCount > 1 ? 's' : ''} and ${createdMeetings.length} meeting${createdMeetings.length > 1 ? 's have' : ' has'} been successfully recorded.`
            : `${eventCount} employee event${eventCount > 1 ? 's have' : ' has'} been successfully recorded.`,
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
      employee_ids: (preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) ? [preSelectedEmployeeId] : [],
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
            Record a new event for one or more employees such as meetings, feedback, or other important milestones.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Employee Selection */}
            <FormField
              control={form.control}
              name="employee_ids"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Employees</FormLabel>
                  <Popover open={employeeSelectOpen} onOpenChange={setEmployeeSelectOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            'w-full justify-between min-h-10 h-auto',
                            !field.value?.length && 'text-muted-foreground'
                          )}
                        >
                          {field.value?.length ? (
                            <div className="flex flex-wrap gap-1">
                              {field.value.map((employeeId) => {
                                const employee = availableEmployees.find(emp => emp.id === employeeId);
                                return employee ? (
                                  <Badge
                                    key={employee.id}
                                    variant="secondary"
                                    className="mr-1 mb-1"
                                  >
                                    {employee.first_name} {employee.last_name || ''}
                                    <button
                                      className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          const newValue = field.value?.filter(id => id !== employee.id) || [];
                                          field.onChange(newValue);
                                        }
                                      }}
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                      }}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const newValue = field.value?.filter(id => id !== employee.id) || [];
                                        field.onChange(newValue);
                                      }}
                                    >
                                      <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                    </button>
                                  </Badge>
                                ) : null;
                              })}
                            </div>
                          ) : (
                            'Select employees...'
                          )}
                          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                      <Command>
                        <CommandInput placeholder="Search employees..." />
                        <CommandEmpty>No employees found.</CommandEmpty>
                        <CommandGroup>
                          <CommandList>
                            {availableEmployees.map((employee) => (
                              <CommandItem
                                key={employee.id}
                                value={`${employee.first_name} ${employee.last_name} ${employee.email}`}
                                onSelect={() => {
                                  const currentValue = field.value || [];
                                  const newValue = currentValue.includes(employee.id)
                                    ? currentValue.filter(id => id !== employee.id)
                                    : [...currentValue, employee.id];
                                  field.onChange(newValue);
                                }}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    field.value?.includes(employee.id) ? 'opacity-100' : 'opacity-0'
                                  )}
                                />
                                {employee.first_name} {employee.last_name || ''} ({employee.email})
                              </CommandItem>
                            ))}
                          </CommandList>
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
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
                  📅 Calendar invitation will be sent to the employee automatically
                </p>
              )}

              {!hasGoogleCalendar && (
                <div className="bg-muted/50 p-3 rounded-lg mt-3">
                  <p className="text-xs text-muted-foreground mb-2">
                    💡 <strong>Tip:</strong> Connect your Google Calendar in Settings to automatically send calendar invitations to employees.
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