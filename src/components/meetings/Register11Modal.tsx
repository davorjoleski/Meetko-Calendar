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
import { useEmployees } from '@/hooks/useEmployees';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useCompleteScheduledMeeting } from '@/hooks/useScheduledMeetings';
import MoodSelector from './MoodSelector';
import StatusSelector from './StatusSelector';
import TopicManager from './TopicManager';
import DateTimeSelector from './DateTimeSelector';

const topicSchema = z.object({
  topic: z.string().min(1, 'Topic is required'),
  notes: z.string().optional(),
});

const formSchema = z.object({
  employee_id: z.string().min(1, 'Please select an employee'),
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
});

type FormData = z.infer<typeof formSchema>;

interface Register11ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedEmployeeId?: string;
  scheduledMeetingId?: string;
  preFilledData?: {
    agenda?: string;
    meeting_date?: Date;
    meeting_time?: string;
  };
}

const Register11Modal: React.FC<Register11ModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId,
  scheduledMeetingId,
  preFilledData,
}) => {
  const { data: employees = [], isLoading: employeesLoading } = useEmployees();
  const { user, getEffectiveUserId } = useAuth();
  const { toast } = useToast();
  const completeScheduledMeeting = useCompleteScheduledMeeting();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const isCompletingScheduledMeeting = !!scheduledMeetingId;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mood_score: 3,
      status: 'healthy',
      meeting_time: preFilledData?.meeting_time || '10:00',
      agenda: preFilledData?.agenda || '',
      meeting_date: preFilledData?.meeting_date,
      topics: [{ topic: '', notes: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'topics',
  });

  // Set pre-selected employee when modal opens
  useEffect(() => {
    if (preSelectedEmployeeId && open) {
      form.setValue('employee_id', preSelectedEmployeeId);
    }
  }, [preSelectedEmployeeId, open, form]);

  const moodScore = form.watch('mood_score');
  const selectedStatus = form.watch('status');

  const onSubmit = async (data: FormData) => {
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

      // Create action points from topics and other inputs
      const actionPoints = [];
      
      // Add topics as action points
      if (data.topics && data.topics.length > 0) {
        const validTopics = data.topics.filter(topic => topic.topic.trim() !== '');
        
        validTopics.forEach((topic, index) => {
          actionPoints.push({
            id: `topic-${Date.now()}-${index}`,
            type: 'topic',
            description: topic.topic,
            notes: topic.notes || '',
            status: 'pending',
            priority: 'medium',
            created_at: new Date().toISOString()
          });
        });
      }

      // Add follow-up items
      const followups = [];
      if (data.follow_up && data.follow_up.trim()) {
        followups.push({
          id: `followup-${Date.now()}`,
          description: data.follow_up,
          status: 'pending',
          created_at: new Date().toISOString()
        });
      }

      // Add action items if status requires action
      if (selectedStatus === 'action_needed' && data.action_items && data.action_items.trim()) {
        actionPoints.push({
          id: `action-${Date.now()}`,
          type: 'action_item',
          description: data.action_items,
          status: 'pending',
          priority: 'high',
          created_at: new Date().toISOString(),
          notes: 'Action needed item'
        });
      }

      if (isCompletingScheduledMeeting && scheduledMeetingId) {
        // Complete a scheduled meeting
        const meetingData = {
          manager_id: effectiveUserId,
          employee_id: data.employee_id,
          date: meetingDateTime.toISOString(),
          summary: `Meeting completed on ${format(meetingDateTime, 'PPP')}`,
          mood_score: data.mood_score,
          status: data.status,
          status_reason: data.status_reason || null,
          action_points: actionPoints,
          followups: followups,
        };

        await completeScheduledMeeting.mutateAsync({
          scheduledMeetingId,
          meetingData,
        });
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
          summary: '', // Will be filled later when meeting is completed
          action_points: actionPoints,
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
      }

      toast({
        title: isCompletingScheduledMeeting ? 'Meeting Completed' : 'Meeting Registered',
        description: isCompletingScheduledMeeting 
          ? 'Scheduled meeting has been completed successfully.'
          : `One-on-one meeting has been successfully scheduled for ${format(meetingDateTime, 'PPP')} at ${format(meetingDateTime, 'p')}.`,
      });

      // Reset form
      form.reset({
        mood_score: 3,
        status: 'healthy',
        meeting_time: '10:00',
        topics: [{ topic: '', notes: '' }],
      });
      onOpenChange(false);

      // Refresh the page to show the new meeting
      window.location.reload();

    } catch (error) {
      console.error('Error registering meeting:', error);
      toast({
        title: 'Error',
        description: 'Failed to register the meeting. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.reset({
      mood_score: 3,
      status: 'healthy',
      meeting_time: '10:00',
      topics: [{ topic: '', notes: '' }],
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isCompletingScheduledMeeting ? 'Complete Scheduled Meeting' : 'Register 1:1 Meeting'}
          </DialogTitle>
          <DialogDescription>
            {isCompletingScheduledMeeting 
              ? 'Complete your scheduled meeting by recording the discussion topics, mood, and follow-up actions.'
              : 'Record a completed one-on-one meeting with an employee, including discussion topics, mood assessment, and action items.'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="employee_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={employeesLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an employee" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee.id} value={employee.id}>
                          {employee.first_name} {employee.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DateTimeSelector control={form.control} />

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
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <TopicManager
              control={form.control}
              fields={fields}
              append={append}
              remove={remove}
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
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <MoodSelector control={form.control} moodScore={moodScore} />

            <StatusSelector control={form.control} selectedStatus={selectedStatus} />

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
      </DialogContent>
    </Dialog>
  );
};

export default Register11Modal;
