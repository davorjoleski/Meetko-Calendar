import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Toggle } from '@/components/ui/toggle';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Monitor, Users, Calendar, Clock } from 'lucide-react';
import { useEmployees } from '@/hooks/useEmployees';
import { useAuth } from '@/hooks/useAuth';
import { useMeetingTypes } from '@/hooks/useMeetingTypes';
import { createActionPointsFromMeetingData, convertActionPointsToTopics, updateActionPointsFromTopics } from '../../utils/actionPointsUtils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useCompleteScheduledMeeting, useConnectScheduledMeeting } from '@/hooks/useScheduledMeetings';
import { useMeetingsByEmployee } from '@/hooks/useMeetings';
import MoodSelector from './MoodSelector';
import StatusSelector from './StatusSelector';
import TopicManager from './TopicManager';
import TranscriptUploadSection from './TranscriptUploadSection';
import DateTimeSelector from './DateTimeSelector';
import { EmployeeAutocomplete } from '../employees/EmployeeAutocomplete';


const topicSchema = z.object({
  id: z.string().optional(), // Action point ID for updates
  topic: z.string().min(1, 'Topic is required'),
  notes: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  urgency: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  status: z.enum(['pending', 'completed', 'cancelled']).optional(),
});

const formSchema = z.object({
  employee_id: z.string().min(1, 'Please select an employee'),
  meeting_type_id: z.string().min(1, 'Please select a meeting type'),
  location: z.enum(['online', 'in_person']),
  meeting_date: z.date({
    required_error: 'Please select a meeting date',
  }),
  meeting_time: z.string().min(1, 'Please select a meeting time'),
  agenda: z.string().optional(),
  topics: z.array(topicSchema).optional(),
  follow_up: z.string().optional(),
  mood_score: z.number().min(1).max(5),
  status: z.enum(['healthy', 'action_needed', 'critical']),
  status_reason: z.string().optional(),
  action_items: z.string().optional(),
  personal_message: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface Register11ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedEmployeeId?: string;
  scheduledMeetingId?: string;
  existingMeetingId?: string;
  preFilledData?: {
    agenda?: string;
    meeting_date?: Date;
    meeting_time?: string;
    topics?: Array<{
      topic: string;
      notes?: string;
      priority?: 'low' | 'medium' | 'high' | 'critical';
      status?: 'pending' | 'completed' | 'cancelled';
    }>;
    follow_up?: string;
    mood_score?: number;
    status?: 'healthy' | 'action_needed' | 'critical';
    status_reason?: string;
    action_items?: string;
    location?: 'online' | 'in_person';
    meeting_type_id?: string;
    personal_message?: string;
  };
  isReadOnly?: boolean;
  isEditMode?: boolean;
}

const Register11Modal: React.FC<Register11ModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId,
  scheduledMeetingId,
  existingMeetingId,
  preFilledData,
  isReadOnly = false,
  isEditMode = false,
}) => {
  console.log('🏗️ Register11Modal rendered with:', {
    open,
    existingMeetingId,
    isReadOnly,
    preFilledData: !!preFilledData
  });
  const { data: employees = [], isLoading: employeesLoading } = useEmployees();
  const { data: meetingTypes = [], isLoading: meetingTypesLoading } = useMeetingTypes();
  const { user, getEffectiveUserId } = useAuth();
  const { toast } = useToast();
  const completeScheduledMeeting = useCompleteScheduledMeeting();
  const connectScheduledMeeting = useConnectScheduledMeeting();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<any>(null);
  const [isAIVisible, setIsAIVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('register');

  const handleToggleAI = () => {
    setIsAIVisible(!isAIVisible);
  };
  const [selectedExistingMeeting, setSelectedExistingMeeting] = useState<string | null>(null);

  const isCompletingScheduledMeeting = !!scheduledMeetingId;

  // Get existing meetings for the employee when in connect mode
  const { data: existingMeetings = [] } = useMeetingsByEmployee(
    isCompletingScheduledMeeting ? preSelectedEmployeeId : undefined
  );

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      meeting_type_id: preFilledData?.meeting_type_id || '',
      location: preFilledData?.location || 'online',
      mood_score: preFilledData?.mood_score || 3,
      status: preFilledData?.status || 'healthy',
      meeting_time: preFilledData?.meeting_time || '10:00',
      agenda: preFilledData?.agenda || '',
      meeting_date: preFilledData?.meeting_date,
      topics: preFilledData?.topics || [],
      follow_up: preFilledData?.follow_up || '',
      status_reason: preFilledData?.status_reason || '',
      action_items: preFilledData?.action_items || '',
      personal_message: preFilledData?.personal_message || '',
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'topics',
  });

  // Fetch existing meeting data and action points
  useEffect(() => {
    const fetchMeetingData = async () => {
      if (existingMeetingId && open) {
        console.log('🔍 Fetching meeting data for ID:', existingMeetingId);
        try {
          // Fetch meeting data
          const { data: meeting, error } = await supabase
            .from('meetings')
            .select('*, employee:employees!meetings_employee_id_fkey(*)')
            .eq('id', existingMeetingId)
            .single();

          if (error) {
            console.error('❌ Error fetching meeting:', error);
            return;
          }

          console.log('✅ Meeting data fetched:', meeting);

          // Fetch action points for this meeting
          const { data: actionPoints, error: actionPointsError } = await supabase
            .from('action_points')
            .select('*')
            .eq('meeting_id', existingMeetingId)
            .order('created_at', { ascending: true });

          if (actionPointsError) {
            console.error('❌ Error fetching action points:', actionPointsError);
          } else {
            console.log('✅ Action points fetched:', actionPoints?.length || 0, 'items');
            console.log('📋 Action points data:', actionPoints);
          }

          if (meeting) {
            setSelectedMeeting(meeting);
            // Set the employee_id from the meeting data
            form.setValue('employee_id', meeting.employee_id);

            // Convert action points to topics and update field array
            if (actionPoints && actionPoints.length > 0) {
              console.log('🔄 Converting action points to topics...');
              const topicsFromActionPoints = convertActionPointsToTopics(actionPoints);
              console.log('✅ Converted topics:', topicsFromActionPoints);
              console.log('🔄 About to replace field array with topics...');
              replace(topicsFromActionPoints);
              console.log('✅ Field array replaced. Current fields length:', fields.length);
            } else {
              console.log('ℹ️ No action points found, adding empty topic');
              // If no action points, ensure at least one empty topic
              replace([{ topic: '', notes: '', priority: 'medium', urgency: 'medium', status: 'pending' }]);
              console.log('✅ Empty topic added. Current fields length:', fields.length);
            }
          }
        } catch (error) {
          console.error('💥 Error fetching meeting data:', error);
        }
      }
    };

    fetchMeetingData();
  }, [existingMeetingId, open, replace, form]);

  // Debug: Track fields array changes
  useEffect(() => {
    console.log('🎯 Register11Modal fields array updated:', fields?.length || 0, 'fields:', fields);
  }, [fields]);

  // Set pre-selected employee when modal opens
  useEffect(() => {
    if (preSelectedEmployeeId && open && !existingMeetingId) {
      form.setValue('employee_id', preSelectedEmployeeId);
    }
  }, [preSelectedEmployeeId, open, existingMeetingId]);

  // Reset tab state when modal opens
  useEffect(() => {
    if (open) {
      setActiveTab('register');
      setSelectedExistingMeeting(null);
    }
  }, [open]);

  // Update form when preFilledData changes (skip in edit mode to avoid overwriting fetched action points)
  useEffect(() => {
    if (isEditMode) return;
    if (preFilledData && open) {
      // Set default meeting type to "1:1 Meeting" if none provided
      const defaultMeetingTypeId = preFilledData.meeting_type_id || 
        (meetingTypes.find(mt => mt.name === '1:1 Meeting')?.id) || 
        (meetingTypes.length > 0 ? meetingTypes[0].id : '');
      
      form.reset({
        employee_id: selectedMeeting?.employee_id || preSelectedEmployeeId || '',
        meeting_type_id: defaultMeetingTypeId,
        location: preFilledData.location || 'online',
        mood_score: preFilledData.mood_score || 3,
        status: preFilledData.status || 'healthy',
        meeting_time: preFilledData.meeting_time || '10:00',
        agenda: preFilledData.agenda || '',
        meeting_date: preFilledData.meeting_date,
        topics: preFilledData.topics || [],
        follow_up: preFilledData.follow_up || '',
        status_reason: preFilledData.status_reason || '',
        action_items: preFilledData.action_items || '',
        personal_message: preFilledData.personal_message || '',
      });
    }
  }, [preFilledData, open, preSelectedEmployeeId, selectedMeeting, isEditMode, meetingTypes]);

  // Set default meeting type when meeting types are loaded and no preFilledData
  useEffect(() => {
    if (meetingTypes.length > 0 && open && !preFilledData && !form.getValues('meeting_type_id')) {
      const defaultMeetingTypeId = meetingTypes.find(mt => mt.name === '1:1 Meeting')?.id || 
        meetingTypes[0].id;
      form.setValue('meeting_type_id', defaultMeetingTypeId);
    }
  }, [meetingTypes, open, preFilledData]);

  const moodScore = form.watch('mood_score');
  const selectedStatus = form.watch('status');
  const selectedLocation = form.watch('location');

  const onSubmit = async (data: FormData) => {
    if (isReadOnly) return;

    const effectiveUserId = getEffectiveUserId();
    if (!effectiveUserId) {
      toast({
        title: 'Error',
        description: 'You must be logged in to register a meeting.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Combine date and time into a single datetime
      const [hours, minutes] = data.meeting_time.split(':').map(Number);
      const meetingDateTime = new Date(data.meeting_date);
      meetingDateTime.setHours(hours, minutes, 0, 0);

      // Legacy action points and followups for backward compatibility
      const actionPoints = [];
      const followups = [];

      if (isEditMode && existingMeetingId) {
        // Update existing meeting
        const meetingData = {
          employee_id: data.employee_id,
          date: meetingDateTime.toISOString(),
          mood_score: data.mood_score,
          status: data.status,
          status_reason: data.status_reason || null,
          agenda: data.agenda || null,
          meeting_type_id: data.meeting_type_id,
          location: data.location,
          personal_message: data.personal_message || null,
          followups: followups,
        };

        const { error: updateError } = await supabase
          .from('meetings')
          .update(meetingData)
          .eq('id', existingMeetingId);

        if (updateError) {
          console.error('Error updating meeting:', updateError);
          throw updateError;
        }

        // Update action points from topics data
        await updateActionPointsFromTopics({
          meetingId: existingMeetingId,
          topics: (data.topics || []).map(topic => ({
            id: topic.id,
            topic: topic.topic || '',
            notes: topic.notes,
            priority: topic.priority,
            urgency: topic.urgency,
            status: topic.status,
          })),
          assignedById: effectiveUserId,
          updatedById: effectiveUserId,
          employeeId: data.employee_id, // Pass employee ID for new action points
        });

        toast({
          title: 'Meeting Updated',
          description: 'Meeting and action points have been updated successfully.',
        });
      } else if (isCompletingScheduledMeeting && scheduledMeetingId) {
        // Complete a scheduled meeting
        const meetingData = {
          manager_id: effectiveUserId,
          employee_id: data.employee_id,
          date: meetingDateTime.toISOString(),
          summary: `Meeting completed on ${format(meetingDateTime, 'PPP')}`,
          mood_score: data.mood_score,
          status: data.status,
          status_reason: data.status_reason || null,
          agenda: data.agenda || null,
          location: data.location,
          meeting_type_id: data.meeting_type_id || meetingTypes.find(mt => mt.name === '1:1 Meeting')?.id,
          personal_message: data.personal_message || null,

          followups: followups,
        };

        const completedMeeting = await completeScheduledMeeting.mutateAsync({
          scheduledMeetingId,
          meetingData,
        });

        // Create action points using new system
        console.log('💾 About to save action points for completed scheduled meeting:', {
          meetingId: completedMeeting.id,
          topicsCount: data.topics?.length || 0,
          topics: data.topics,
          actionItems: data.action_items,
          followUp: data.follow_up
        });
        
        if (completedMeeting) {
          try {
            console.log('🎯 Starting action points creation for completed meeting:', {
              meetingId: completedMeeting.id,
              employeeId: data.employee_id,
              topicsCount: data.topics?.length || 0,
              hasActionItems: !!data.action_items,
              hasFollowUp: !!data.follow_up,
              status: data.status
            });

            await createActionPointsFromMeetingData({
              meetingId: completedMeeting.id,
              topics: (data.topics || []).map(topic => ({
                topic: topic.topic || '',
                notes: topic.notes,
                priority: topic.priority,
                urgency: topic.urgency,
                status: topic.status,
              })),
              actionItems: data.action_items,
              followUp: data.follow_up,
              status: data.status,
              assignedById: effectiveUserId,
              createdById: effectiveUserId,
              ownerId: data.employee_id, // Pass employee ID - will be resolved server-side
            });
            console.log('✅ Action points saved successfully for completed meeting:', completedMeeting.id);
          } catch (actionPointError) {
            console.error('❌ Error saving action points:', actionPointError);
            // Don't throw the error to prevent meeting creation from failing
          }
        }
      } else {
        // Create a new meeting record
        const meetingData = {
          employee_id: data.employee_id,
          manager_id: effectiveUserId,
          date: meetingDateTime.toISOString(),
          mood_score: data.mood_score,
          status: data.status,
          status_reason: data.status_reason || null,
          agenda: data.agenda || null,
          meeting_type_id: data.meeting_type_id,
          location: data.location,
          personal_message: data.personal_message || null,
          summary: '', // Will be filled later when meeting is completed

          followups: followups,
        };

        const { data: createdMeeting, error: meetingError } = await supabase
          .from('meetings')
          .insert(meetingData)
          .select()
          .single();

        if (meetingError) {
          console.error('Error creating meeting:', meetingError);
          throw meetingError;
        }

        // Create action points using new system
        console.log('💾 About to save action points for new meeting:', {
          meetingId: createdMeeting.id,
          topicsCount: data.topics?.length || 0,
          topics: data.topics,
          actionItems: data.action_items,
          followUp: data.follow_up
        });
        
        if (createdMeeting) {
          try {
            console.log('🎯 Starting action points creation for new meeting:', {
              meetingId: createdMeeting.id,
              employeeId: data.employee_id,
              topicsCount: data.topics?.length || 0,
              hasActionItems: !!data.action_items,
              hasFollowUp: !!data.follow_up,
              status: data.status
            });

            await createActionPointsFromMeetingData({
              meetingId: createdMeeting.id,
              topics: (data.topics || []).map(topic => ({
                topic: topic.topic || '',
                notes: topic.notes,
                priority: topic.priority,
                urgency: topic.urgency,
                status: topic.status,
              })),
              actionItems: data.action_items,
              followUp: data.follow_up,
              status: data.status,
              assignedById: effectiveUserId,
              createdById: effectiveUserId,
              ownerId: data.employee_id, // Pass employee ID - will be resolved server-side
            });
            console.log('✅ Action points saved successfully for meeting:', createdMeeting.id);
          } catch (actionPointError) {
            console.error('❌ Error saving action points:', actionPointError);
            // Don't throw the error to prevent meeting creation from failing
          }
        }
      }

      toast({
        title: isEditMode ? 'Meeting Updated' : isCompletingScheduledMeeting ? 'Meeting Completed' : 'Meeting Registered',
        description: isEditMode
          ? 'Meeting has been updated successfully.'
          : isCompletingScheduledMeeting
            ? 'Scheduled meeting has been completed successfully.'
            : `One-on-one meeting has been successfully scheduled for ${format(meetingDateTime, 'PPP')} at ${format(meetingDateTime, 'p')}.`,
      });

      // Reset form and close modal
      if (!isEditMode) {
        form.reset({
          meeting_type_id: '',
          location: 'online',
          mood_score: 3,
          status: 'healthy',
          meeting_time: '10:00',
          topics: [],
          personal_message: '',
        });
      }
      onOpenChange(false);

      // Refresh the page to show updates
      window.location.reload();

    } catch (error) {
      console.error('Error with meeting:', error);
      toast({
        title: 'Error',
        description: `Failed to ${isEditMode ? 'update' : 'register'} the meeting. Please try again.`,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConnectMeeting = async () => {
    if (!selectedExistingMeeting || !scheduledMeetingId) {
      toast({
        title: 'Error',
        description: 'Please select a meeting to connect.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await connectScheduledMeeting.mutateAsync({
        scheduledMeetingId,
        existingMeetingId: selectedExistingMeeting,
      });

      toast({
        title: 'Meeting Connected',
        description: 'The scheduled meeting has been successfully connected to the existing meeting.',
      });

      onOpenChange(false);
      window.location.reload();
    } catch (error) {
      console.error('Error connecting meeting:', error);
      toast({
        title: 'Error',
        description: 'Failed to connect the meeting. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (!isEditMode) {
      form.reset({
        meeting_type_id: '',
        location: 'online',
        mood_score: 3,
        status: 'healthy',
        meeting_time: '10:00',
        topics: [],
        personal_message: '',
      });
    }
    setActiveTab('register');
    setSelectedExistingMeeting(null);
    onOpenChange(false);
  };

  const getModalTitle = () => {
    if (isReadOnly) return 'View Meeting Details';
    if (isEditMode) return 'Edit Meeting';
    if (isCompletingScheduledMeeting) return 'Complete Scheduled Meeting';
    return 'Register 1:1 Meeting';
  };

  const getModalDescription = () => {
    if (isReadOnly) return 'View the details of this completed meeting.';
    if (isEditMode) return 'Edit the details of this completed meeting.';
    if (isCompletingScheduledMeeting) return 'Complete your scheduled meeting by either registering a new meeting or connecting to an existing one.';
    return 'Record a completed one-on-one meeting with an employee, including discussion topics, mood assessment, and action items.';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>

        {isCompletingScheduledMeeting && !isReadOnly ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="register">Register New 1:1</TabsTrigger>
              <TabsTrigger value="connect">Connect to Existing 1:1</TabsTrigger>
            </TabsList>

            <TabsContent value="register" className="mt-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="employee_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employee *</FormLabel>
                        <EmployeeAutocomplete
                          employees={employees}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder="Select an employee"
                          disabled={employeesLoading || isReadOnly}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="meeting_type_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meeting Type *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={isReadOnly || meetingTypesLoading}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={
                                meetingTypesLoading ? "Loading meeting types..." : 
                                "Select meeting type"
                              } />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {meetingTypes.map((type) => (
                              <SelectItem key={type.id} value={type.id}>
                                {type.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location *</FormLabel>
                        <FormControl>
                          <div className="flex items-center space-x-2">
                            <Toggle
                              pressed={field.value === 'online'}
                              onPressedChange={(pressed) => field.onChange(pressed ? 'online' : 'in_person')}
                              disabled={isReadOnly}
                              className="flex items-center space-x-2 px-4 py-2"
                              variant="outline"
                            >
                              <Monitor className="w-4 h-4" />
                              <span>Online</span>
                            </Toggle>
                            <Toggle
                              pressed={field.value === 'in_person'}
                              onPressedChange={(pressed) => field.onChange(pressed ? 'in_person' : 'online')}
                              disabled={isReadOnly}
                              className="flex items-center space-x-2 px-4 py-2"
                              variant="outline"
                            >
                              <Users className="w-4 h-4" />
                              <span>In Person</span>
                            </Toggle>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DateTimeSelector control={form.control} disabled={isReadOnly} />

                  <FormField
                    control={form.control}
                    name="agenda"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Agenda</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Meeting agenda and objectives..."
                            className="min-h-[80px]"
                            disabled={isReadOnly}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* AI-Powered Transcript Upload Section */}
                  <TranscriptUploadSection
                    control={form.control}
                    append={append}
                    disabled={isReadOnly}
                    isVisible={isAIVisible && !isReadOnly}
                  />

                  <TopicManager
                    control={form.control}
                    fields={fields}
                    append={append}
                    remove={remove}
                    disabled={isReadOnly}
                    userRole={user?.role}
                    showAIToggle={!isReadOnly}
                    isAIVisible={isAIVisible}
                    onToggleAI={handleToggleAI}
                  />

                  <FormField
                    control={form.control}
                    name="follow_up"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Follow Up</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Follow-up items and next steps..."
                            className="min-h-[80px]"
                            disabled={isReadOnly}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Personal Message - Only show if user is the meeting creator or not in read-only mode */}
                  {(!isReadOnly || (selectedMeeting && selectedMeeting.manager_id === user?.id)) && (
                    <FormField
                      control={form.control}
                      name="personal_message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Personal message (will not be visible to other than the meeting owner)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Private notes for the meeting owner only..."
                              className="min-h-[80px]"
                              disabled={isReadOnly}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <MoodSelector control={form.control} moodScore={moodScore} disabled={isReadOnly} />

                  <StatusSelector control={form.control} selectedStatus={selectedStatus} disabled={isReadOnly} />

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
                      {isSubmitting ? 'Registering...' : 'Register Meeting'}
                    </Button>
                  </div>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="connect" className="mt-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-4">Select an existing meeting to connect</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Choose from previously registered 1:1 meetings with this employee that haven't been linked to a scheduled meeting yet.
                  </p>
                </div>

                {existingMeetings.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No existing meetings found for this employee.</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Switch to the "Register New 1:1" tab to create a new meeting record.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {existingMeetings.map((meeting) => (
                      <div
                        key={meeting.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${selectedExistingMeeting === meeting.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                          }`}
                        onClick={() => setSelectedExistingMeeting(meeting.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">
                              {format(new Date(meeting.date), 'PPP')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">
                              {format(new Date(meeting.date), 'p')}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 mb-2">
                          <Badge variant="secondary">
                            Mood: {meeting.mood_score}/5
                          </Badge>
                          <Badge
                            variant={meeting.status === 'healthy' ? 'default' :
                              meeting.status === 'action_needed' ? 'secondary' : 'destructive'}
                          >
                            {meeting.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline">
                            {meeting.location === 'online' ? 'Online' : 'In Person'}
                          </Badge>
                        </div>

                        {meeting.agenda && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            <span className="font-medium">Agenda:</span> {meeting.agenda}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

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
                    onClick={handleConnectMeeting}
                    className="flex-1"
                    disabled={isSubmitting || !selectedExistingMeeting}
                  >
                    {isSubmitting ? 'Connecting...' : 'Connect Meeting'}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="employee_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Employee *</FormLabel>
                    <FormControl>
                      <EmployeeAutocomplete
                        employees={employees}
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder="Select an employee"
                        disabled={employeesLoading || isReadOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location *</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Toggle
                          pressed={field.value === 'online'}
                          onPressedChange={(pressed) => field.onChange(pressed ? 'online' : 'in_person')}
                          disabled={isReadOnly}
                          className="flex items-center space-x-2 px-4 py-2"
                          variant="outline"
                        >
                          <Monitor className="w-4 h-4" />
                          <span>Online</span>
                        </Toggle>
                        <Toggle
                          pressed={field.value === 'in_person'}
                          onPressedChange={(pressed) => field.onChange(pressed ? 'in_person' : 'online')}
                          disabled={isReadOnly}
                          className="flex items-center space-x-2 px-4 py-2"
                          variant="outline"
                        >
                          <Users className="w-4 h-4" />
                          <span>In Person</span>
                        </Toggle>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DateTimeSelector control={form.control} disabled={isReadOnly} />

              <FormField
                control={form.control}
                name="agenda"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agenda</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Meeting agenda and objectives..."
                        className="min-h-[80px]"
                        disabled={isReadOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* AI-Powered Transcript Upload Section */}
              <TranscriptUploadSection
                control={form.control}
                append={append}
                disabled={isReadOnly}
                isVisible={isAIVisible && !isReadOnly}
              />

              <TopicManager
                control={form.control}
                fields={fields}
                append={append}
                remove={remove}
                disabled={isReadOnly}
                userRole={user?.role}
                showAIToggle={!isReadOnly}
                isAIVisible={isAIVisible}
                onToggleAI={handleToggleAI}
              />

              <FormField
                control={form.control}
                name="follow_up"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Follow Up</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Follow-up items and next steps..."
                        className="min-h-[80px]"
                        disabled={isReadOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Personal Message - Only show if user is the meeting creator or not in read-only mode */}
              {(!isReadOnly || (selectedMeeting && selectedMeeting.manager_id === user?.id)) && (
                <FormField
                  control={form.control}
                  name="personal_message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Personal message (will not be visible to other than the meeting owner)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Private notes for the meeting owner only..."
                          className="min-h-[80px]"
                          disabled={isReadOnly}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <MoodSelector control={form.control} moodScore={moodScore} disabled={isReadOnly} />

              <StatusSelector control={form.control} selectedStatus={selectedStatus} disabled={isReadOnly} />

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  {isReadOnly ? 'Close' : 'Cancel'}
                </Button>
                {!isReadOnly && (
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? (isEditMode ? 'Updating...' : 'Registering...')
                      : (isEditMode ? 'Update Meeting' : 'Register Meeting')
                    }
                  </Button>
                )}
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Register11Modal;
