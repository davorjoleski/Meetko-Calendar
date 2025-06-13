import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar as CalendarIcon, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useEmployees } from '@/hooks/useEmployees';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
}

const moodData = {
  1: { emoji: '😔', description: 'Very unhappy', color: 'text-red-500' },
  2: { emoji: '😟', description: 'Unhappy', color: 'text-orange-500' },
  3: { emoji: '😐', description: 'Neutral', color: 'text-yellow-500' },
  4: { emoji: '😊', description: 'Happy', color: 'text-green-400' },
  5: { emoji: '😄', description: 'Very happy', color: 'text-green-500' },
};

const statusOptions = [
  { value: 'healthy', label: 'Healthy', color: 'text-green-600' },
  { value: 'action_needed', label: 'Action Needed', color: 'text-yellow-600' },
  { value: 'critical', label: 'Critical', color: 'text-red-600' },
];

// Generate time options in 15-minute intervals
const generateTimeOptions = () => {
  const times = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const displayTime = new Date(0, 0, 0, hour, minute).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      times.push({ value: timeString, label: displayTime });
    }
  }
  return times;
};

const timeOptions = generateTimeOptions();

const Register11Modal: React.FC<Register11ModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId,
}) => {
  const { data: employees = [], isLoading: employeesLoading } = useEmployees();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mood_score: 3,
      status: 'healthy',
      meeting_time: '10:00',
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
  const currentMood = moodData[moodScore as keyof typeof moodData];

  const onSubmit = async (data: FormData) => {
    if (!user?.id) {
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

      // Create the meeting record with all data
      const meetingData = {
        employee_id: data.employee_id,
        manager_id: user.id,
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

      toast({
        title: 'Meeting Registered',
        description: `One-on-one meeting has been successfully scheduled for ${format(meetingDateTime, 'PPP')} at ${format(meetingDateTime, 'p')}.`,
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

  const addTopic = () => {
    append({ topic: '', notes: '' });
  };

  const removeTopic = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  // Filter employees based on user role
  const getAvailableEmployees = () => {
    if (!user) return [];
    
    // For now, return all employees - we can add role-based filtering later
    return employees;
  };

  const availableEmployees = getAvailableEmployees();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Register 1:1 Meeting</DialogTitle>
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
                      {availableEmployees.map((employee) => (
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

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="meeting_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Meeting Date *</FormLabel>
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
                          disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                          initialFocus
                          className="pointer-events-auto"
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
                  <FormItem>
                    <FormLabel>Meeting Time *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-60">
                        {timeOptions.map((time) => (
                          <SelectItem key={time.value} value={time.value}>
                            {time.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <FormLabel>Action Points (Topics)</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addTopic}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Topic
                </Button>
              </div>
              
              {fields.map((field, index) => (
                <div key={field.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-sm font-medium">
                      Topic {index + 1}
                    </FormLabel>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTopic(index)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  
                  <FormField
                    control={form.control}
                    name={`topics.${index}.topic`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="Enter topic title..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name={`topics.${index}.notes`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Notes and details for this topic..."
                            className="min-h-[60px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </div>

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

            <FormField
              control={form.control}
              name="mood_score"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mood *</FormLabel>
                  <div className="space-y-4">
                    <div className="flex items-center justify-center space-x-4">
                      <span className="text-4xl">{currentMood.emoji}</span>
                      <div className="text-center">
                        <div className={cn('font-medium', currentMood.color)}>
                          {currentMood.description}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Score: {moodScore}
                        </div>
                      </div>
                    </div>
                    <FormControl>
                      <Slider
                        min={1}
                        max={5}
                        step={1}
                        value={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                        className="w-full"
                      />
                    </FormControl>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Very unhappy</span>
                      <span>Very happy</span>
                    </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Status *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col space-y-2"
                    >
                      {statusOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={option.value} />
                          <label
                            htmlFor={option.value}
                            className={cn('text-sm font-medium cursor-pointer', option.color)}
                          >
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedStatus !== 'healthy' && (
              <FormField
                control={form.control}
                name="status_reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason for Status</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Explain why the status is not healthy..."
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {selectedStatus === 'action_needed' && (
              <FormField
                control={form.control}
                name="action_items"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Action Items</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Define specific action items needed..."
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
