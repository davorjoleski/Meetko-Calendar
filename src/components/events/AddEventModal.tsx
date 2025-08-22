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
import { useCreateScheduledMeeting, useUpdateScheduledMeeting, type ScheduledMeeting } from '@/hooks/useScheduledMeetings';
import { useUpdateGoogleCalendarEvent, useGetGoogleCalendarEvent } from '@/hooks/useGoogleCalendar';
import { EmployeeAutocomplete } from '../employees/EmployeeAutocomplete';
import { EmployeeMultiSelect } from '../employees/EmployeeMultiSelect';

import { supabase } from '@/integrations/supabase/client';

const eventSchema = z.object({
  employee_id: z.string().min(1, 'Please select an employee'),
  additional_participants: z.array(z.string()).optional(),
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
  editingScheduledMeeting?: ScheduledMeeting;
  onMeetingUpdated?: () => void;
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
  editingScheduledMeeting,
  onMeetingUpdated,
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '');
  const createEvent = useCreateEvent();

  const createCalendarEvent = useCreateGoogleCalendarEvent();
  const createScheduledMeeting = useCreateScheduledMeeting();
  const updateScheduledMeeting = useUpdateScheduledMeeting();
  const updateGoogleEvent = useUpdateGoogleCalendarEvent();
  const getGoogleEvent = useGetGoogleCalendarEvent();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!editingScheduledMeeting;

  // Filter out the logged-in user from the employees list
  const availableEmployees = employees.filter(employee => employee.email !== user?.email);
  const hasGoogleCalendar = Boolean(userCalendar?.google_calendar_email);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      employee_id: '',
      additional_participants: [],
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
    if (open) {
      if (isEditMode && editingScheduledMeeting) {
        // Pre-fill form with scheduled meeting data
        const scheduledDate = new Date(editingScheduledMeeting.scheduled_date);
        form.reset({
          employee_id: editingScheduledMeeting.employee_id,
          additional_participants: [],
          event_type: editingScheduledMeeting.meeting_type || 'meeting',
          event_date: scheduledDate,
          title: `1:1 Meeting with ${editingScheduledMeeting.employee.first_name} ${editingScheduledMeeting.employee.last_name}`,
          description: editingScheduledMeeting.agenda || '',
          category: '',
          start_time: format(scheduledDate, 'HH:mm'),
          end_time: format(new Date(scheduledDate.getTime() + 60 * 60 * 1000), 'HH:mm'),
        });
      } else if (preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) {
        form.setValue('employee_id', preSelectedEmployeeId);
      }
    }
  }, [preSelectedEmployeeId, open, form, user?.id, isEditMode, editingScheduledMeeting]);

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);

    try {
      if (isEditMode && editingScheduledMeeting) {
        // Edit mode: Update existing scheduled meeting
        const selectedDate = new Date(data.event_date);
        const [startHours, startMinutes] = data.start_time.split(':').map(Number);

        const scheduledDateTime = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate(),
          startHours,
          startMinutes,
          0,
          0
        );

        const originalDateTime = new Date(editingScheduledMeeting.scheduled_date);
        const dateTimeChanged = scheduledDateTime.getTime() !== originalDateTime.getTime();

        // Update the scheduled meeting
        await updateScheduledMeeting.mutateAsync({
          meetingId: editingScheduledMeeting.id,
          meetingData: {
            agenda: data.description || data.title,
            meeting_type: 'online', // Default meeting format
            meeting_category: data.event_type, // Event type goes to meeting_category
            scheduled_date: scheduledDateTime.toISOString(),
          }
        });

        // If there's a Google Calendar event, update it (for any changes, not just date/time)
        if (editingScheduledMeeting.google_calendar_event_id && hasGoogleCalendar) {
          try {
            const [endHours, endMinutes] = data.end_time.split(':').map(Number);
            const endDateTime = new Date(selectedDate);
            endDateTime.setHours(endHours, endMinutes, 0, 0);

            // Get the original Google Calendar event to preserve attendees
            let attendeeEmails = [];
            try {
              const originalEventResult = await getGoogleEvent.mutateAsync({
                userId: editingScheduledMeeting.manager_id,
                eventId: editingScheduledMeeting.google_calendar_event_id
              });

              if (originalEventResult.success && originalEventResult.event?.attendees) {
                // Extract email addresses from original attendees
                attendeeEmails = originalEventResult.event.attendees
                  .filter((attendee: any) => attendee.email)
                  .map((attendee: any) => attendee.email);
              }
            } catch (error) {
              console.warn('Failed to get original event attendees, using fallback:', error);
              
              // Fallback: at least include the main employee
              const selectedEmployee = availableEmployees.find(emp => emp.id === data.employee_id);
              if (selectedEmployee?.email) {
                attendeeEmails = [selectedEmployee.email];
              }
            }

            // If we didn't get any attendees from the original event, ensure we have at least the main employee
            if (attendeeEmails.length === 0) {
              const selectedEmployee = availableEmployees.find(emp => emp.id === data.employee_id);
              if (selectedEmployee?.email) {
                attendeeEmails = [selectedEmployee.email];
              }
            }

            // Use legacy format to maintain consistency with creation
            const eventData = {
              summary: data.title,
              description: data.description || data.title,
              startDateTime: scheduledDateTime.toISOString(),
              endDateTime: endDateTime.toISOString(),
              attendeeEmails,
              location: 'Meeting Room'
            };

            const result = await updateGoogleEvent.mutateAsync({
              userId: editingScheduledMeeting.manager_id,
              eventId: editingScheduledMeeting.google_calendar_event_id,
              eventData
            });

            if (!result.success) {
              console.warn('Failed to update Google Calendar event:', result.error);
              toast({
                title: 'Partial Success',
                description: 'Meeting updated in database, but Google Calendar update failed. You may need to update the calendar event manually.',
                variant: 'default',
              });
            }
          } catch (calendarError) {
            console.warn('Failed to update Google Calendar event:', calendarError);
            toast({
              title: 'Partial Success',
              description: 'Meeting updated in database, but Google Calendar update failed. You may need to update the calendar event manually.',
              variant: 'default',
            });
          }
        }

        toast({
          title: 'Meeting Updated Successfully! 📅',
          description: 'Scheduled meeting has been updated.',
        });

        onMeetingUpdated?.();
        onOpenChange(false);
      } else {
        // Create mode: Original functionality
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
            meeting_type: 'online', // Default meeting format
            meeting_category: data.event_type, // Event type goes to meeting_category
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

            // Collect all attendee emails
            const attendeeEmails = [attendeeEmail];

            // Add additional participants
            if (data.additional_participants && data.additional_participants.length > 0) {
              const additionalEmployees = availableEmployees.filter(emp => 
                data.additional_participants!.includes(emp.id) && emp.email
              );
              additionalEmployees.forEach(emp => {
                if (emp.email && !attendeeEmails.includes(emp.email)) {
                  attendeeEmails.push(emp.email);
                }
              });
            }

            const participantNames = data.additional_participants && data.additional_participants.length > 0
              ? ` and ${data.additional_participants.length} other${data.additional_participants.length > 1 ? 's' : ''}`
              : '';

            try {
              const calendarEventData = {
                summary: data.title,
                description: data.description || `${data.event_type.replace('_', ' ').toUpperCase()} event with ${employeeName}${participantNames}`,
                startDateTime: startDateTimeISO,
                endDateTime: endDateTimeISO,
                attendeeEmails,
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

              const totalParticipants = attendeeEmails.length;
              const invitationText = totalParticipants > 1 
                ? `Calendar invitations sent to ${totalParticipants} participants.`
                : `Calendar invitation sent to ${employeeName}.`;

              toast({
                title: 'Event Created Successfully! 📅',
                description: `Employee event and scheduled meeting recorded. ${invitationText}`,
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

        form.reset({
          employee_id: '',
          additional_participants: [],
          event_type: '',
          event_date: new Date(),
          title: '',
          description: '',
          category: '',
          start_time: '10:00',
          end_time: '11:00',
        });
      }

      onOpenChange(false);
    } catch (error) {
      console.error('Error with meeting:', error);
      toast({
        title: 'Error',
        description: `Failed to ${isEditMode ? 'update' : 'create'} meeting. Please try again.`,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.reset({
      employee_id: (preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) ? preSelectedEmployeeId : '',
      additional_participants: [],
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
          <DialogTitle>{isEditMode ? 'Edit Scheduled Meeting' : 'Add Employee Event'}</DialogTitle>
          <DialogDescription>
            {isEditMode 
              ? 'Update the details of this scheduled meeting. Changes to date/time will automatically update the calendar event.'
              : 'Record a new event for an employee such as meetings, feedback, or other important milestones.'
            }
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
                  <FormLabel>Main Participant</FormLabel>
                  <FormControl>
                    <EmployeeAutocomplete
                      employees={availableEmployees}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select main participant"
                      disabled={isEditMode}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Additional Participants */}
            <FormField
              control={form.control}
              name="additional_participants"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Participants</FormLabel>
                  <FormControl>
                    <EmployeeMultiSelect
                      employees={availableEmployees}
                      value={field.value || []}
                      onValueChange={field.onChange}
                      placeholder="Select additional participants (optional)"
                      excludeEmployeeId={form.watch('employee_id')}
                    />
                  </FormControl>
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
                  📅 Calendar invitations will be sent to all selected participants automatically
                </p>
              )}

              {!hasGoogleCalendar && (
                <div className="bg-muted/50 p-3 rounded-lg mt-3">
                  <p className="text-xs text-muted-foreground mb-2">
                    💡 <strong>Tip:</strong> Connect your Google Calendar in Settings to automatically send calendar invitations to all participants.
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
                {isSubmitting 
                  ? (isEditMode ? 'Updating...' : 'Creating...') 
                  : (isEditMode ? 'Update Meeting' : 'Create Event')
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddEventModal; 