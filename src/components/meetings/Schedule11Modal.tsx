import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useEmployees } from '@/hooks/useEmployees';
import { useCreateScheduledMeeting } from '@/hooks/useScheduledMeetings';
import { useToast } from '@/hooks/use-toast';
import { useCreateGoogleCalendarEvent, useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';

const scheduleFormSchema = z.object({
  employee_id: z.string().min(1, 'Employee is required'),
  meeting_date: z.date({
    required_error: 'Meeting date is required',
  }),
  meeting_time: z.string().min(1, 'Meeting time is required'),
  agenda: z.string().optional(),
});

type ScheduleFormData = z.infer<typeof scheduleFormSchema>;

interface Schedule11ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedEmployeeId?: string;
}

const Schedule11Modal: React.FC<Schedule11ModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId = '',
}) => {
  const { user, getEffectiveUserId } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '');
  const createScheduledMeeting = useCreateScheduledMeeting();
  const createCalendarEvent = useCreateGoogleCalendarEvent();
  const { toast } = useToast();

  const hasGoogleCalendar = Boolean(userCalendar?.google_calendar_email);

  const form = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      employee_id: preSelectedEmployeeId,
      meeting_date: undefined,
      meeting_time: '10:00',
      agenda: '',
    },
  });

  // Update form when modal opens with pre-selected employee
  useEffect(() => {
    if (open && preSelectedEmployeeId) {
      form.setValue('employee_id', preSelectedEmployeeId);
    }
  }, [open, preSelectedEmployeeId, form]);

  const onSubmit = async (data: ScheduleFormData) => {
    const effectiveUserId = getEffectiveUserId();
    if (!effectiveUserId) {
      toast({
        title: 'Error',
        description: 'You must be logged in to schedule a meeting.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const scheduledDateTime = new Date(data.meeting_date);
      const [hours, minutes] = data.meeting_time.split(':');
      scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));

      // Create the scheduled meeting in the database
      await createScheduledMeeting.mutateAsync({
        manager_id: effectiveUserId,
        employee_id: data.employee_id,
        scheduled_date: scheduledDateTime.toISOString(),
        agenda: data.agenda || null,
        meeting_type: 'one_on_one',
      });

      // Create Google Calendar event if user has Google Calendar connected
      if (hasGoogleCalendar && user?.id) {
        const selectedEmployee = employees.find(emp => emp.id === data.employee_id);

        if (selectedEmployee?.email) {
          const startDateTime = scheduledDateTime.toISOString();
          const endDateTime = new Date(scheduledDateTime.getTime() + 30 * 60 * 1000).toISOString(); // 30 minutes later

          try {
            const calendarEventData = {
              summary: `1:1 Meeting with ${selectedEmployee.first_name} ${selectedEmployee.last_name}`,
              description: data.agenda || 'One-on-one meeting',
              startDateTime,
              endDateTime,
              attendeeEmails: [selectedEmployee.email],
              location: ''
            };

            await createCalendarEvent.mutateAsync({
              userId: user.id,
              eventData: calendarEventData
            });

            toast({
              title: 'Meeting Scheduled Successfully! 📅',
              description: `Meeting scheduled and calendar invitation sent to ${selectedEmployee.first_name} ${selectedEmployee.last_name}`,
            });
          } catch (calendarError) {
            console.error('Calendar event creation failed:', calendarError);
            toast({
              title: 'Meeting Scheduled with Warning',
              description: 'Meeting was scheduled, but calendar event creation failed. Please create the calendar event manually if needed.',
              variant: 'destructive',
            });
          }
        }
      } else {
        toast({
          title: 'Success',
          description: 'Meeting scheduled successfully!',
        });
      }

      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error('Error scheduling meeting:', error);
      toast({
        title: 'Error',
        description: 'Failed to schedule meeting. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule 1:1 Meeting</DialogTitle>
          <DialogDescription>
            Schedule a future one-on-one meeting with an employee. Meetings are automatically set to 30 minutes.
            {hasGoogleCalendar && (
              <span className="block mt-1 text-sm text-green-600">
                📅 Calendar invitation will be sent automatically
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="employee_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select an employee</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.first_name} {employee.last_name}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="agenda"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Agenda (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Meeting agenda or topics to discuss..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <FormLabel>Date & Time</FormLabel>
              <div className="flex gap-2">
                <FormField
                  control={form.control}
                  name="meeting_date"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                'justify-start text-left font-normal w-full',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="meeting_time"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <select
                          {...field}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="09:00">09:00</option>
                          <option value="09:30">09:30</option>
                          <option value="10:00">10:00</option>
                          <option value="10:30">10:30</option>
                          <option value="11:00">11:00</option>
                          <option value="11:30">11:30</option>
                          <option value="12:00">12:00</option>
                          <option value="12:30">12:30</option>
                          <option value="13:00">13:00</option>
                          <option value="13:30">13:30</option>
                          <option value="14:00">14:00</option>
                          <option value="14:30">14:30</option>
                          <option value="15:00">15:00</option>
                          <option value="15:30">15:30</option>
                          <option value="16:00">16:00</option>
                          <option value="16:30">16:30</option>
                          <option value="17:00">17:00</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createScheduledMeeting.isPending}>
                {createScheduledMeeting.isPending ? 'Scheduling...' : 'Schedule Meeting'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default Schedule11Modal;
