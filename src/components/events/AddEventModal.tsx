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
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEmployees } from '@/hooks/useEmployees';
import { useCreateEvent } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { useMeetingTypes } from '@/hooks/useMeetingTypes';
import { useCreateGoogleCalendarEvent, useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { useCreateScheduledMeeting, useUpdateScheduledMeeting, type ScheduledMeeting } from '@/hooks/useScheduledMeetings';
import { useUpdateGoogleCalendarEvent, useGetGoogleCalendarEvent } from '@/hooks/useGoogleCalendar';
import OneOnOneSchedulingForm from '../meetings/forms/scheduling/OneOnOneSchedulingForm';
import PerformanceEvaluationSchedulingForm from '../meetings/forms/scheduling/PerformanceEvaluationSchedulingForm';
import TrainingSchedulingForm from '../meetings/forms/scheduling/TrainingSchedulingForm';
import CompanyEventSchedulingForm from '../meetings/forms/scheduling/CompanyEventSchedulingForm';
import GenericSchedulingForm from '../meetings/forms/scheduling/GenericSchedulingForm';

import { supabase } from '@/integrations/supabase/client';

// Step 1: Meeting Type Selection Schema
const meetingTypeSelectionSchema = z.object({
  meeting_type_id: z.string().min(1, 'Please select a meeting type'),
});

// Step 2: Event Details Schema
const eventSchema = z.object({
  employee_id: z.string().min(1, 'Please select an employee'),
  additional_participants: z.array(z.string()).optional(),
  location: z.enum(['online', 'in_person']),
  meeting_date: z.date({
    required_error: 'Please select a meeting date',
  }),
  meeting_time: z.string().min(1, 'Please select a meeting time'),
  duration: z.number().min(15, 'Duration must be at least 15 minutes').max(480, 'Duration cannot exceed 8 hours').optional(),
  title: z.string().min(1, 'Please enter a title'),
  agenda: z.string().optional(),
  description: z.string().optional(),
  // Additional fields for different meeting types
  event_type: z.string().optional(),
  event_location: z.string().optional(),
  attendance_required: z.boolean().optional(),
  evaluation_period: z.string().optional(),
  training_topic: z.string().optional(),
  learning_objectives: z.string().optional(),
  certification_required: z.boolean().optional(),
  meeting_objectives: z.string().optional(),
  expected_outcomes: z.string().optional(),
});

type MeetingTypeSelectionData = z.infer<typeof meetingTypeSelectionSchema>;
type EventFormData = z.infer<typeof eventSchema>;

interface AddEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedEmployeeId?: string;
  editingScheduledMeeting?: ScheduledMeeting;
  onMeetingUpdated?: () => void;
}

const AddEventModal: React.FC<AddEventModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId,
  editingScheduledMeeting,
  onMeetingUpdated,
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: employees = [], isLoading: employeesLoading } = useEmployees();
  const { data: meetingTypes = [], isLoading: meetingTypesLoading, error: meetingTypesError } = useMeetingTypes();
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '');
  const createEvent = useCreateEvent();

  const createCalendarEvent = useCreateGoogleCalendarEvent();
  const createScheduledMeeting = useCreateScheduledMeeting();
  const updateScheduledMeeting = useUpdateScheduledMeeting();
  const updateGoogleEvent = useUpdateGoogleCalendarEvent();
  const getGoogleEvent = useGetGoogleCalendarEvent();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!editingScheduledMeeting;

  // Wizard state management
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedMeetingType, setSelectedMeetingType] = useState<string>('');
  const [selectedMeetingTypeName, setSelectedMeetingTypeName] = useState<string>('');

  // Filter out the logged-in user from the employees list
  const availableEmployees = employees.filter(employee => employee.email !== user?.email);
  const hasGoogleCalendar = Boolean(userCalendar?.google_calendar_email);

  // Step 1: Meeting Type Selection Form
  const meetingTypeForm = useForm<MeetingTypeSelectionData>({
    resolver: zodResolver(meetingTypeSelectionSchema),
    defaultValues: {
      meeting_type_id: '',
    },
  });

  // Step 2: Event Details Form
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      employee_id: preSelectedEmployeeId || '',
      additional_participants: [],
      location: 'online',
      meeting_date: new Date(),
      meeting_time: '10:00',
      duration: 30, // Default to 30 minutes for 1:1 meetings
      title: '',
      agenda: '',
      description: '',
    },
  });

  // Wizard navigation functions
  const nextStep = () => {
    if (currentStep < 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Reset wizard when modal closes
  useEffect(() => {
    if (!open) {
      setCurrentStep(0);
      setSelectedMeetingType('');
      setSelectedMeetingTypeName('');
      meetingTypeForm.reset();
      form.reset({
        employee_id: preSelectedEmployeeId || '',
        additional_participants: [],
        location: 'online',
        meeting_date: new Date(),
        meeting_time: '10:00',
        duration: 30, // Default to 30 minutes for 1:1 meetings
        title: '',
        agenda: '',
        description: '',
      });
    }
  }, [open, preSelectedEmployeeId]);

  // Handle edit mode initialization
  useEffect(() => {
    if (open && isEditMode && editingScheduledMeeting && meetingTypes.length > 0) {
      const meetingType = meetingTypes.find(mt => mt.id === editingScheduledMeeting.meeting_type_id);
      if (meetingType) {
        setSelectedMeetingTypeName(meetingType.name);
        setSelectedMeetingType(editingScheduledMeeting.meeting_type_id);
        setCurrentStep(1); // Skip to form step in edit mode
      }

      const scheduledDate = new Date(editingScheduledMeeting.scheduled_date);
      form.reset({
        employee_id: editingScheduledMeeting.employee_id,
        additional_participants: [],
        location: editingScheduledMeeting.location || 'online',
        meeting_date: scheduledDate,
        meeting_time: format(scheduledDate, 'HH:mm'),
        duration: 30, // Default to 30 minutes for 1:1 meetings
        title: editingScheduledMeeting.title || `Meeting with ${editingScheduledMeeting.employee?.first_name} ${editingScheduledMeeting.employee?.last_name}`,
        agenda: editingScheduledMeeting.agenda || '',
        description: editingScheduledMeeting.description || '',
        // Training-specific fields
        training_topic: editingScheduledMeeting.training_topic || '',
        learning_objectives: editingScheduledMeeting.learning_objectives || '',
        certification_required: editingScheduledMeeting.certification_required || false,
        // Performance evaluation fields
        evaluation_period: editingScheduledMeeting.evaluation_period || '',
        // Company event fields
        event_type: editingScheduledMeeting.event_type || '',
        event_location: editingScheduledMeeting.event_location || '',
        attendance_required: editingScheduledMeeting.attendance_required || false,
        // Generic meeting fields
        meeting_objectives: editingScheduledMeeting.meeting_objectives || '',
        expected_outcomes: editingScheduledMeeting.expected_outcomes || '',
      });
    }
  }, [open, isEditMode, editingScheduledMeeting, meetingTypes]);

  // Handle pre-selected employee
  useEffect(() => {
    if (open && !isEditMode && preSelectedEmployeeId && preSelectedEmployeeId !== user?.id) {
      form.setValue('employee_id', preSelectedEmployeeId);
    }
  }, [open, isEditMode, preSelectedEmployeeId, user?.id]);

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);

    try {
      if (isEditMode && editingScheduledMeeting) {
        // Edit mode: Update existing scheduled meeting
        const selectedDate = new Date(data.meeting_date);
        const [startHours, startMinutes] = data.meeting_time.split(':').map(Number);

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

        // Update the scheduled meeting with all meeting-type-specific fields
        await updateScheduledMeeting.mutateAsync({
          meetingId: editingScheduledMeeting.id,
          meetingData: {
            agenda: data.agenda || data.title,
            location: data.location,
            meeting_type_id: selectedMeetingType,
            scheduled_date: scheduledDateTime.toISOString(),
            title: data.title,
            description: data.description,
            // Training-specific fields
            training_topic: data.training_topic,
            learning_objectives: data.learning_objectives,
            certification_required: data.certification_required,
            // Performance evaluation fields
            evaluation_period: data.evaluation_period,
            // Company event fields
            event_type: data.event_type,
            event_location: data.event_location,
            attendance_required: data.attendance_required,
            // Generic meeting fields
            meeting_objectives: data.meeting_objectives,
            expected_outcomes: data.expected_outcomes,
          }
        });

        // If there's a Google Calendar event, update it (for any changes, not just date/time)
        if (editingScheduledMeeting.google_calendar_event_id && hasGoogleCalendar) {
          try {
            // Use duration from form, default to 30 minutes for 1:1 meetings
            const durationMinutes = data.duration || 30;
            const endDateTime = new Date(scheduledDateTime);
            endDateTime.setMinutes(endDateTime.getMinutes() + durationMinutes);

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
              description: data.agenda || data.description || data.title,
              startDateTime: scheduledDateTime.toISOString(),
              endDateTime: endDateTime.toISOString(),
              attendeeEmails,
              location: data.event_location || 'Meeting Room',
              visibility: selectedMeetingTypeName === '1:1 Meeting' ? 'private' : 'default'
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
        // Create mode: Create scheduled meeting
        let createdMeeting = null;

        // Create the scheduled datetime using the selected date and start time (shared by both meeting creation and calendar event)
        const selectedDate = new Date(data.meeting_date);
        const [startHours, startMinutes] = data.meeting_time.split(':').map(Number);

        if (user?.id) {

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

          // Create scheduled meeting entry for selected employee with all meeting-type-specific data
          createdMeeting = await createScheduledMeeting.mutateAsync({
            manager_id: user.id,
            employee_id: data.employee_id,
            scheduled_date: scheduledDateTime.toISOString(),
            agenda: data.agenda || data.title,
            location: data.location,
            meeting_type_id: selectedMeetingType,
            title: data.title,
            description: data.description,
            // Training-specific fields
            training_topic: data.training_topic,
            learning_objectives: data.learning_objectives,
            certification_required: data.certification_required,
            // Performance evaluation fields
            evaluation_period: data.evaluation_period,
            // Company event fields
            event_type: data.event_type,
            event_location: data.event_location,
            attendance_required: data.attendance_required,
            // Generic meeting fields
            meeting_objectives: data.meeting_objectives,
            expected_outcomes: data.expected_outcomes,
          });
        }

        // Create Google Calendar event if user has Google Calendar connected
        if (hasGoogleCalendar && user?.id && data.meeting_time) {
          const selectedEmployee = employees.find(emp => emp.id === data.employee_id);
          const attendeeEmails = [];

          // Add main employee
          if (selectedEmployee?.email) {
            attendeeEmails.push(selectedEmployee.email);
          }

          // Add additional participants
          if (data.additional_participants && data.additional_participants.length > 0) {
            const additionalEmployees = employees.filter(emp =>
              data.additional_participants!.includes(emp.id) && emp.email
            );
            additionalEmployees.forEach(emp => {
              if (emp.email && !attendeeEmails.includes(emp.email)) {
                attendeeEmails.push(emp.email);
              }
            });
          }

          if (attendeeEmails.length > 0) {
            try {
              // Create scheduled datetime and end time using duration from form
              const scheduledDateTime = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                selectedDate.getDate(),
                startHours,
                startMinutes,
                0,
                0
              );
              const durationMinutes = data.duration || 30; // Default to 30 minutes for 1:1 meetings
              const endDateTime = new Date(scheduledDateTime);
              endDateTime.setMinutes(endDateTime.getMinutes() + durationMinutes);

              const calendarEventData = {
                summary: data.title,
                description: data.agenda || data.description || `${selectedMeetingTypeName} meeting`,
                startDateTime: scheduledDateTime.toISOString(),
                endDateTime: endDateTime.toISOString(),
                attendeeEmails,
                location: '',
                visibility: selectedMeetingTypeName === '1:1 Meeting' ? 'private' : 'default'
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
                title: 'Meeting Scheduled Successfully! 📅',
                description: `${selectedMeetingTypeName} has been scheduled and calendar invitations sent to ${attendeeEmails.length} participant${attendeeEmails.length > 1 ? 's' : ''}.`,
              });
            } catch (calendarError) {
              console.error('Calendar event creation failed:', calendarError);
              toast({
                title: 'Meeting Scheduled with Warning',
                description: `${selectedMeetingTypeName} has been scheduled, but calendar invitations could not be sent. Please create calendar invitations manually.`,
                variant: "default",
              });
            }
          }
        } else {
          toast({
            title: 'Meeting Scheduled Successfully! 📅',
            description: `${selectedMeetingTypeName} has been scheduled successfully.`,
          });
        }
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

  // Meeting Type Selection Step
  const renderMeetingTypeSelection = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Select Meeting Type</h3>
        <p className="text-sm text-gray-600 mb-6">Click on the type of meeting you want to schedule</p>
      </div>

      <Form {...meetingTypeForm}>
        <div className="space-y-6">
          <FormField
            control={meetingTypeForm.control}
            name="meeting_type_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Meeting Type *</FormLabel>
                <FormControl>
                  <div className="space-y-3">
                    {meetingTypesLoading && (
                      <div className="text-center py-8 text-gray-500">
                        Loading meeting types...
                      </div>
                    )}
                    {meetingTypesError && (
                      <div className="text-center py-8 text-red-500">
                        Error loading meeting types
                      </div>
                    )}
                    {!meetingTypesLoading && !meetingTypesError && meetingTypes.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No meeting types available
                      </div>
                    )}
                    {!meetingTypesLoading && !meetingTypesError && meetingTypes.map((type) => (
                      <div
                        key={type.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-all hover:border-primary hover:shadow-md ${field.value === type.id
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-gray-200 hover:border-gray-300'
                          }`}
                        onClick={() => {
                          field.onChange(type.id);
                          const selectedType = meetingTypes.find(mt => mt.id === type.id);
                          setSelectedMeetingType(type.id);
                          setSelectedMeetingTypeName(selectedType?.name || '');
                          nextStep();
                        }}
                        tabIndex={0}
                        role="button"
                        aria-pressed={field.value === type.id}
                        aria-label={`Select ${type.name} meeting type and continue`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            field.onChange(type.id);
                            const selectedType = meetingTypes.find(mt => mt.id === type.id);
                            setSelectedMeetingType(type.id);
                            setSelectedMeetingTypeName(selectedType?.name || '');
                            nextStep();
                          }
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-gray-900">{type.name}</span>
                              <ArrowRight className="h-4 w-4 text-gray-400" />
                            </div>
                            {type.description && (
                              <p className="text-sm text-gray-500 mt-1">{type.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </Form>
    </div>
  );

  const renderCurrentStep = () => {
    if (currentStep === 0) {
      return renderMeetingTypeSelection();
    }

    // Step 2: Meeting Details Form based on selected meeting type
    const formContent = (() => {
      switch (selectedMeetingTypeName) {
        case '1:1 Meeting':
          return (
            <OneOnOneSchedulingForm
              control={form.control}
              employees={employees}
              employeesLoading={employeesLoading}
            />
          );
        case 'Performance Evaluation':
          return (
            <PerformanceEvaluationSchedulingForm
              control={form.control}
              employees={employees}
              employeesLoading={employeesLoading}
            />
          );
        case 'Training':
          return (
            <TrainingSchedulingForm
              control={form.control}
              employees={employees}
              employeesLoading={employeesLoading}
            />
          );
        case 'Company Event':
          return (
            <CompanyEventSchedulingForm
              control={form.control}
              employees={employees}
              employeesLoading={employeesLoading}
              currentUser={user}
            />
          );
        case 'Recurring Daily':
        case 'Alignment':
        case 'Accident Meeting':
        case 'Other':
        default:
          return (
            <GenericSchedulingForm
              control={form.control}
              employees={employees}
              employeesLoading={employeesLoading}
            />
          );
      }
    })();

    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {formContent}

          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={prevStep}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (isEditMode ? 'Updating...' : 'Scheduling...') : (isEditMode ? 'Update Meeting' : 'Schedule Meeting')}
              <CalendarIcon className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </Form>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode
              ? `Edit ${selectedMeetingTypeName || 'Scheduled Meeting'}`
              : currentStep === 0
                ? 'Schedule Meeting'
                : `Schedule ${selectedMeetingTypeName}`
            }
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? 'Update the details of this scheduled meeting. Changes to date/time will automatically update the calendar event.'
              : currentStep === 0
                ? 'Start by selecting the type of meeting you want to schedule'
                : `Set up the details for your ${selectedMeetingTypeName.toLowerCase()}`
            }
          </DialogDescription>

          {/* Progress indicator - only show in create mode */}
          {!isEditMode && (
            <div className="flex items-center space-x-2 mt-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= 0 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
                }`}>
                1
              </div>
              <div className={`flex-1 h-1 rounded-full ${currentStep >= 1 ? 'bg-primary' : 'bg-gray-200'
                }`} />
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
                }`}>
                2
              </div>
            </div>
          )}
        </DialogHeader>

        {renderCurrentStep()}
      </DialogContent>
    </Dialog>
  );
};

export default AddEventModal;
