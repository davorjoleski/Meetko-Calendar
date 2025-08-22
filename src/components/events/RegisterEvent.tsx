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
import { Monitor, Users, Calendar, Clock, Upload, Sparkles, Plus, Trash } from 'lucide-react';
import { useEmployees } from '@/hooks/useEmployees';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useCompleteScheduledMeeting, useConnectScheduledMeeting, useCreateScheduledMeeting } from '@/hooks/useScheduledMeetings';
import { useMeetingsByEmployee } from '@/hooks/useMeetings';
import { useCreateGoogleCalendarEvent, useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { createActionPointsFromMeetingData } from '../../utils/actionPointsUtils';
import MoodSelector from '../meetings/MoodSelector';
import StatusSelector from '../meetings/StatusSelector';
import TopicManager from '../meetings/TopicManager';
import DateTimeSelector from '../meetings/DateTimeSelector';
import { EmployeeAutocomplete } from '../employees/EmployeeAutocomplete';
import { EmployeeMultiSelect } from '../employees/EmployeeMultiSelect';

const topicSchema = z.object({
    topic: z.string().min(1, 'Topic is required'),
    notes: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    urgency: z.enum(['low', 'medium', 'high']).optional(),
    status: z.enum(['pending', 'completed', 'cancelled']).optional(),
    status_of_completion: z.string().optional(),
});

const formSchema = z.object({
    employee_id: z.string().min(1, 'Please select an employee'),
    additional_participants: z.array(z.string()).optional(),
    meeting_type: z.enum(['online', 'in_person']),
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

interface RegisterEventProps {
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
            priority?: 'low' | 'medium' | 'high';
            urgency?: 'low' | 'medium' | 'high';
            status?: 'pending' | 'completed' | 'cancelled';
            status_of_completion?: string;
        }>;
        follow_up?: string;
        mood_score?: number;
        status?: 'healthy' | 'action_needed' | 'critical';
        status_reason?: string;
        action_items?: string;
        meeting_type?: 'online' | 'in_person';
        personal_message?: string;
    };
    isReadOnly?: boolean;
    isEditMode?: boolean;
}

const RegisterEvent: React.FC<RegisterEventProps> = ({
    open,
    onOpenChange,
    preSelectedEmployeeId,
    scheduledMeetingId,
    existingMeetingId,
    preFilledData,
    isReadOnly = false,
    isEditMode = false,
}) => {
    const { data: employees = [], isLoading: employeesLoading } = useEmployees();
    const { user, getEffectiveUserId } = useAuth();
    const { toast } = useToast();
    const completeScheduledMeeting = useCompleteScheduledMeeting();
    const connectScheduledMeeting = useConnectScheduledMeeting();
    const createScheduledMeeting = useCreateScheduledMeeting();
    const createGoogleCalendarEvent = useCreateGoogleCalendarEvent();
    const { data: userGoogleCalendar } = useGetUserGoogleCalendar(user?.id || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('register');
    const [selectedExistingMeeting, setSelectedExistingMeeting] = useState<string | null>(null);
    const [aiTranscript, setAiTranscript] = useState('');
    const [aiSuggestions, setAiSuggestions] = useState<Array<{
        id: string;
        topic: string;
        notes: string;
        priority: 'low' | 'medium' | 'high';
        urgency: 'low' | 'medium' | 'high';
        status: 'pending';
        status_of_completion: string;
    }>>([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const isCompletingScheduledMeeting = !!scheduledMeetingId;

    // Get existing meetings for the employee when in connect mode
    const { data: existingMeetings = [] } = useMeetingsByEmployee(
        isCompletingScheduledMeeting ? preSelectedEmployeeId : undefined
    );

    const form = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            meeting_type: preFilledData?.meeting_type || 'online',
            mood_score: preFilledData?.mood_score || 3,
            status: preFilledData?.status || 'healthy',
            meeting_time: preFilledData?.meeting_time || '10:00',
            agenda: preFilledData?.agenda || '',
            meeting_date: preFilledData?.meeting_date,
            additional_participants: [],
            topics: preFilledData?.topics || [{ topic: '', notes: '', priority: 'medium', urgency: 'medium', status: 'pending', status_of_completion: '' }],
            follow_up: preFilledData?.follow_up || '',
            status_reason: preFilledData?.status_reason || '',
            action_items: preFilledData?.action_items || '',
            personal_message: preFilledData?.personal_message || '',
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'topics',
    });

    // Fetch existing meeting data when editing
    useEffect(() => {
        const fetchMeetingData = async () => {
            if (existingMeetingId && open) {
                try {
                    const { data: meeting, error } = await supabase
                        .from('meetings')
                        .select('*, employee:employees!meetings_employee_id_fkey(*)')
                        .eq('id', existingMeetingId)
                        .single();

                    if (error) {
                        console.error('Error fetching meeting:', error);
                        return;
                    }

                    if (meeting) {
                        setSelectedMeeting(meeting);
                        // Set the employee_id from the meeting data
                        form.setValue('employee_id', meeting.employee_id);
                    }
                } catch (error) {
                    console.error('Error fetching meeting data:', error);
                }
            }
        };

        fetchMeetingData();
    }, [existingMeetingId, open, form]);

    // Set pre-selected employee when modal opens
    useEffect(() => {
        if (preSelectedEmployeeId && open && !existingMeetingId) {
            form.setValue('employee_id', preSelectedEmployeeId);
        }
    }, [preSelectedEmployeeId, open, form, existingMeetingId]);

    // Reset tab state when modal opens
    useEffect(() => {
        if (open) {
            setActiveTab('register');
            setSelectedExistingMeeting(null);
            setAiTranscript('');
            setAiSuggestions([]);
        }
    }, [open]);

    // Update form when preFilledData changes
    useEffect(() => {
        if (preFilledData && open) {
            form.reset({
                employee_id: selectedMeeting?.employee_id || preSelectedEmployeeId || '',
                meeting_type: preFilledData.meeting_type || 'online',
                mood_score: preFilledData.mood_score || 3,
                status: preFilledData.status || 'healthy',
                meeting_time: preFilledData.meeting_time || '10:00',
                agenda: preFilledData.agenda || '',
                meeting_date: preFilledData.meeting_date,
                additional_participants: [],
                topics: preFilledData.topics || [{ topic: '', notes: '', priority: 'medium', urgency: 'medium' }],
                follow_up: preFilledData.follow_up || '',
                status_reason: preFilledData.status_reason || '',
                action_items: preFilledData.action_items || '',
                personal_message: preFilledData.personal_message || '',
            });
        }
    }, [preFilledData, open, form, preSelectedEmployeeId, selectedMeeting]);

    const moodScore = form.watch('mood_score');
    const selectedStatus = form.watch('status');
    const meetingType = form.watch('meeting_type');

    const hasGoogleCalendar = userGoogleCalendar?.google_calendar_email && userGoogleCalendar?.google_calendar_token_expires_at;

    const handleRegisterEvent = async (data: FormData) => {
        if (isReadOnly) return;

        const effectiveUserId = getEffectiveUserId();
        if (!effectiveUserId) {
            toast({
                title: 'Error',
                description: 'You must be logged in to register an event.',
                variant: 'destructive',
            });
            return;
        }

        setIsSubmitting(true);

        try {
            // Step 1: Create Google Calendar event with selected date and default meeting_type as "meet"
            let googleCalendarEventId = null;
            if (hasGoogleCalendar && user?.id) {
                const selectedEmployee = employees.find(emp => emp.id === data.employee_id);

                if (selectedEmployee) {
                    // Combine date and time into a single datetime
                    const [hours, minutes] = data.meeting_time.split(':').map(Number);
                    const meetingDateTime = new Date(data.meeting_date);
                    meetingDateTime.setHours(hours, minutes, 0, 0);

                    // Set end time (1 hour later by default)
                    const endDateTime = new Date(meetingDateTime);
                    endDateTime.setHours(hours + 1, minutes, 0, 0);

                    const employeeName = `${selectedEmployee.first_name} ${selectedEmployee.last_name}`;

                    // Collect all attendee emails
                    const attendeeEmails = [];
                    if (selectedEmployee.email) {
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

                    const participantNames = data.additional_participants && data.additional_participants.length > 0
                        ? ` and ${data.additional_participants.length} other${data.additional_participants.length > 1 ? 's' : ''}`
                        : '';

                    const eventData = {
                        summary: `Event with ${employeeName}${participantNames}`,
                        description: data.agenda || `Event scheduled with ${employeeName}${participantNames}`,
                        startDateTime: meetingDateTime.toISOString(),
                        endDateTime: endDateTime.toISOString(),
                        attendeeEmails,
                        location: data.meeting_type === 'online' ? 'Google Meet' : 'In Person'
                    };

                    try {
                        const result = await createGoogleCalendarEvent.mutateAsync({
                            userId: user.id,
                            eventData
                        });

                        if (result.success && result.eventId) {
                            googleCalendarEventId = result.eventId;
                            toast({
                                title: 'Google Calendar Event Created',
                                description: `Calendar event created successfully with ${employeeName}`,
                            });
                        }
                    } catch (error) {
                        console.error('Error creating Google Calendar event:', error);
                        toast({
                            title: 'Warning',
                            description: 'Event will be registered but Google Calendar event creation failed.',
                            variant: 'destructive',
                        });
                    }
                }
            }

            // Step 2: Create scheduled_meetings record
            const [hours, minutes] = data.meeting_time.split(':').map(Number);
            const scheduledDateTime = new Date(data.meeting_date);
            scheduledDateTime.setHours(hours, minutes, 0, 0);

            const scheduledMeeting = await createScheduledMeeting.mutateAsync({
                manager_id: effectiveUserId,
                employee_id: data.employee_id,
                scheduled_date: scheduledDateTime.toISOString(),
                agenda: data.agenda || 'Event meeting',
                meeting_type: 'meet', // Default meeting_type as requested
                google_calendar_event_id: googleCalendarEventId,
            });

            // Step 3: Complete the meeting using existing onSubmit logic
            const completedMeeting = await completeScheduledMeeting.mutateAsync({
                scheduledMeetingId: scheduledMeeting.id,
                meetingData: {
                    manager_id: effectiveUserId,
                    employee_id: data.employee_id,
                    date: scheduledDateTime.toISOString(),
                    summary: `Event completed on ${format(scheduledDateTime, 'PPP')}`,
                    mood_score: data.mood_score,
                    status: data.status,
                    status_reason: data.status_reason || null,
                    agenda: data.agenda || null,
                    meeting_type: data.meeting_type,
                    personal_message: data.personal_message || null,

                    followups: createFollowups(data),
                },
            });

            // Step 4: Create action points in the new relational table
            if (completedMeeting) {
                await createActionPointsFromMeetingData({
                    meetingId: completedMeeting.id,
                    topics: (data.topics || []).filter(t => t.topic?.trim()).map(t => ({
                        topic: t.topic || '',
                        notes: t.notes || '',
                        priority: t.priority || 'medium' as const,
                        urgency: t.urgency || 'medium' as const,
                        status: t.status || 'pending' as const,
                        status_of_completion: t.status_of_completion || ''
                    })),
                    actionItems: data.action_items,
                    followUp: data.follow_up,
                    status: data.status,
                    assignedById: effectiveUserId,
                    createdById: effectiveUserId,
                });
            }

            toast({
                title: 'Event Registered & Completed',
                description: `Event has been successfully registered and completed for ${format(scheduledDateTime, 'PPP')} at ${format(scheduledDateTime, 'p')}.`,
            });

            // Reset form and close modal
            form.reset({
                meeting_type: 'online',
                mood_score: 3,
                status: 'healthy',
                meeting_time: '10:00',
                additional_participants: [],
                topics: [{ topic: '', notes: '', priority: 'medium', urgency: 'medium', status: 'pending', status_of_completion: '' }],
                personal_message: '',
            });
            onOpenChange(false);

            // Refresh the page to show updates
            window.location.reload();

        } catch (error) {
            console.error('Error registering event:', error);
            toast({
                title: 'Error',
                description: 'Failed to register the event. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const createActionPoints = (data: FormData) => {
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
                    status: topic.status || 'pending',
                    status_of_completion: topic.status_of_completion || '',
                    priority: topic.priority || 'medium',
                    urgency: topic.urgency || 'medium',
                    created_at: new Date().toISOString(),
                    completed_at: topic.status === 'completed' ? new Date().toISOString() : null
                });
            });
        }

        // Add action items if status requires action
        if (data.status === 'action_needed' && data.action_items && data.action_items.trim()) {
            actionPoints.push({
                id: `action-${Date.now()}`,
                type: 'action_item',
                description: data.action_items,
                status: 'pending',
                status_of_completion: '',
                priority: 'high',
                urgency: 'high',
                created_at: new Date().toISOString(),
                completed_at: null,
                notes: 'Action needed item'
            });
        }

        return actionPoints;
    };

    const createFollowups = (data: FormData) => {
        const followups = [];
        if (data.follow_up && data.follow_up.trim()) {
            followups.push({
                id: `followup-${Date.now()}`,
                description: data.follow_up,
                status: 'pending',
                status_of_completion: '',
                priority: 'medium',
                urgency: 'medium',
                created_at: new Date().toISOString(),
                completed_at: null
            });
        }
        return followups;
    };

    const onSubmit = async (data: FormData) => {
        if (isReadOnly) return;

        const effectiveUserId = getEffectiveUserId();
        if (!effectiveUserId) {
            toast({
                title: 'Error',
                description: 'You must be logged in to register an event.',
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
                        status: topic.status || 'pending',
                        status_of_completion: topic.status_of_completion || '',
                        priority: topic.priority || 'medium',
                        urgency: topic.urgency || 'medium',
                        created_at: new Date().toISOString(),
                        completed_at: topic.status === 'completed' ? new Date().toISOString() : null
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
                    status_of_completion: '',
                    priority: 'medium',
                    urgency: 'medium',
                    created_at: new Date().toISOString(),
                    completed_at: null
                });
            }

            // Add action items if status requires action
            if (selectedStatus === 'action_needed' && data.action_items && data.action_items.trim()) {
                actionPoints.push({
                    id: `action-${Date.now()}`,
                    type: 'action_item',
                    description: data.action_items,
                    status: 'pending',
                    status_of_completion: '',
                    priority: 'high',
                    urgency: 'high',
                    created_at: new Date().toISOString(),
                    completed_at: null,
                    notes: 'Action needed item'
                });
            }

            if (isEditMode && existingMeetingId) {
                // Update existing meeting
                const meetingData = {
                    employee_id: data.employee_id,
                    date: meetingDateTime.toISOString(),
                    mood_score: data.mood_score,
                    status: data.status,
                    status_reason: data.status_reason || null,
                    agenda: data.agenda || null,
                    meeting_type: data.meeting_type,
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

                toast({
                    title: 'Event Updated',
                    description: 'Event has been updated successfully.',
                });
            } else if (isCompletingScheduledMeeting && scheduledMeetingId) {
                // Complete a scheduled meeting
                const meetingData = {
                    manager_id: effectiveUserId,
                    employee_id: data.employee_id,
                    date: meetingDateTime.toISOString(),
                    summary: `Event completed on ${format(meetingDateTime, 'PPP')}`,
                    mood_score: data.mood_score,
                    status: data.status,
                    status_reason: data.status_reason || null,
                    agenda: data.agenda || null,
                    meeting_type: data.meeting_type,
                    personal_message: data.personal_message || null,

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
                    meeting_type: data.meeting_type,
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
            }

            toast({
                title: isEditMode ? 'Event Updated' : isCompletingScheduledMeeting ? 'Event Completed' : 'Event Registered',
                description: isEditMode
                    ? 'Event has been updated successfully.'
                    : isCompletingScheduledMeeting
                        ? 'Scheduled event has been completed successfully.'
                        : `Event has been successfully scheduled for ${format(meetingDateTime, 'PPP')} at ${format(meetingDateTime, 'p')}.`,
            });

            // Reset form and close modal
            if (!isEditMode) {
                form.reset({
                    meeting_type: 'online',
                    mood_score: 3,
                    status: 'healthy',
                    meeting_time: '10:00',
                    additional_participants: [],
                    topics: [{ topic: '', notes: '', priority: 'medium', urgency: 'medium', status: 'pending', status_of_completion: '' }],
                    personal_message: '',
                });
            }
            onOpenChange(false);

            // Refresh the page to show updates
            window.location.reload();

        } catch (error) {
            console.error('Error with event:', error);
            toast({
                title: 'Error',
                description: `Failed to ${isEditMode ? 'update' : 'register'} the event. Please try again.`,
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
                description: 'Please select an event to connect.',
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
                title: 'Event Connected',
                description: 'The scheduled event has been successfully connected to the existing event.',
            });

            onOpenChange(false);
            window.location.reload();
        } catch (error) {
            console.error('Error connecting event:', error);
            toast({
                title: 'Error',
                description: 'Failed to connect the event. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        if (!isEditMode) {
            form.reset({
                meeting_type: 'online',
                mood_score: 3,
                status: 'healthy',
                meeting_time: '10:00',
                additional_participants: [],
                topics: [{ topic: '', notes: '', priority: 'medium', urgency: 'medium', status: 'pending', status_of_completion: '' }],
                personal_message: '',
            });
        }
        setActiveTab('register');
        setSelectedExistingMeeting(null);
        onOpenChange(false);
    };

    const getModalTitle = () => {
        if (isReadOnly) return 'View Event Details';
        if (isEditMode) return 'Edit Event';
        if (isCompletingScheduledMeeting) return 'Complete Scheduled Event';
        return 'Register Event';
    };

    const getModalDescription = () => {
        if (isReadOnly) return 'View the details of this completed event.';
        if (isEditMode) return 'Edit the details of this completed event.';
        if (isCompletingScheduledMeeting) return 'Complete your scheduled event by registering a new event, connecting to an existing one, or generating action points with AI.';
        return 'Record a completed event with an employee, including discussion topics, mood assessment, and action items. Note: This will create a calendar event in the past for record-keeping purposes.';
    };

    const handleUploadTranscript: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            setAiTranscript(text);
        } catch (err) {
            toast({ title: 'Error', description: 'Failed to read transcript file.', variant: 'destructive' });
        }
    };

    const handleGenerateWithAI = async () => {
        if (!aiTranscript.trim()) {
            toast({ title: 'Transcript required', description: 'Paste or upload a transcript first.', variant: 'destructive' });
            return;
        }
        setIsGenerating(true);
        try {
            const { data, error } = await supabase.functions.invoke('action-points-ai', {
                body: { action: 'suggest', transcript: aiTranscript }
            });
            if (error || !data?.success) {
                throw new Error(data?.error || error?.message || 'Generation failed');
            }
            setAiSuggestions(data.suggestions || []);
            toast({ title: 'Suggestions ready', description: 'AI generated action point suggestions.' });
        } catch (err: any) {
            toast({ title: 'AI Error', description: err?.message || 'Failed to generate suggestions.', variant: 'destructive' });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAddSuggestionToTopics = (idx: number) => {
        const s = aiSuggestions[idx];
        if (!s) return;
        append({
            topic: s.topic,
            notes: s.notes,
            priority: s.priority,
            urgency: s.urgency,
            status: 'pending',
            status_of_completion: ''
        });
        toast({ title: 'Added', description: 'Suggestion added to topics.' });
    };

    const handleAddAllSuggestions = () => {
        if (aiSuggestions.length === 0) return;
        aiSuggestions.forEach(s => append({
            topic: s.topic,
            notes: s.notes,
            priority: s.priority,
            urgency: s.urgency,
            status: 'pending',
            status_of_completion: ''
        }));
        toast({ title: 'Added', description: 'All suggestions added to topics.' });
    };

    const updateSuggestionField = (idx: number, key: 'topic' | 'notes' | 'priority' | 'urgency', value: string) => {
        setAiSuggestions(prev => prev.map((s, i) => i === idx ? { ...s, [key]: value } as any : s));
    };

    const removeSuggestion = (idx: number) => {
        setAiSuggestions(prev => prev.filter((_, i) => i !== idx));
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
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="register">Register New Event</TabsTrigger>
                            <TabsTrigger value="connect">Connect to Existing Event</TabsTrigger>
                            <TabsTrigger value="ai">Create Action Points with AI</TabsTrigger>
                        </TabsList>

                        <TabsContent value="register" className="mt-6">
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleRegisterEvent)} className="space-y-6">
                                    <FormField
                                        control={form.control}
                                        name="employee_id"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Main Participant *</FormLabel>
                                                <FormControl>
                                                    <EmployeeAutocomplete
                                                        employees={employees}
                                                        value={field.value}
                                                        onValueChange={field.onChange}
                                                        placeholder="Select main participant"
                                                        disabled={employeesLoading || isReadOnly}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="additional_participants"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Additional Participants</FormLabel>
                                                <FormControl>
                                                    <EmployeeMultiSelect
                                                        employees={employees}
                                                        value={field.value || []}
                                                        onValueChange={field.onChange}
                                                        placeholder="Select additional participants (optional)"
                                                        disabled={employeesLoading || isReadOnly}
                                                        excludeEmployeeId={form.watch('employee_id')}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="meeting_type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Event Type *</FormLabel>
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
                                                        placeholder="Event agenda and objectives..."
                                                        className="min-h-[80px]"
                                                        disabled={isReadOnly}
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
                                        disabled={isReadOnly}
                                        userRole={user?.role}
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

                                    <FormField
                                        control={form.control}
                                        name="personal_message"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Personal message (will not be visible to other than the event owner)</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Private notes for the event owner only..."
                                                        className="min-h-[80px]"
                                                        disabled={isReadOnly}
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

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
                                            {isSubmitting ? 'Registering...' : 'Register & Complete Event'}
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </TabsContent>

                        <TabsContent value="connect" className="mt-6">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-medium mb-4">Select an existing event to connect</h3>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Choose from previously registered events with this employee that haven't been linked to a scheduled event yet.
                                    </p>
                                </div>

                                {existingMeetings.length === 0 ? (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">No existing events found for this employee.</p>
                                        <p className="text-sm text-gray-400 mt-2">
                                            Switch to the "Register New Event" tab to create a new event record.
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
                                                        {meeting.meeting_type === 'online' ? 'Online' : 'In Person'}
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
                                        {isSubmitting ? 'Connecting...' : 'Connect Event'}
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="ai" className="mt-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <label className="inline-flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50">
                                        <Upload className="w-4 h-4" />
                                        <span>Upload transcript</span>
                                        <input type="file" accept=".txt,.md,.vtt,.srt" className="hidden" onChange={handleUploadTranscript} />
                                    </label>
                                    <Button onClick={handleGenerateWithAI} disabled={isGenerating || !aiTranscript.trim()} className="ml-auto inline-flex items-center gap-2">
                                        <Sparkles className="w-4 h-4" />
                                        {isGenerating ? 'Generating…' : 'Generate Suggestions'}
                                    </Button>
                                </div>
                                <Textarea
                                    placeholder="Paste transcript here…"
                                    className="min-h-[140px]"
                                    value={aiTranscript}
                                    onChange={(e) => setAiTranscript(e.target.value)}
                                />

                                {aiSuggestions.length > 0 && (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-medium">Suggested Action Points</h4>
                                            <Button variant="secondary" onClick={handleAddAllSuggestions}>Add All to Topics</Button>
                                        </div>
                                        <div className="space-y-3">
                                            {aiSuggestions.map((s, idx) => (
                                                <div key={s.id} className="border rounded-md p-3 space-y-2">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <input
                                                            aria-label="Topic"
                                                            className="w-full border rounded px-3 py-2 text-sm"
                                                            value={s.topic}
                                                            onChange={(e) => updateSuggestionField(idx, 'topic', e.target.value)}
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <select
                                                                aria-label="Priority"
                                                                className="border rounded px-2 py-2 text-sm"
                                                                value={s.priority}
                                                                onChange={(e) => updateSuggestionField(idx, 'priority', e.target.value)}
                                                            >
                                                                <option value="low">low</option>
                                                                <option value="medium">medium</option>
                                                                <option value="high">high</option>
                                                            </select>
                                                            <select
                                                                aria-label="Urgency"
                                                                className="border rounded px-2 py-2 text-sm"
                                                                value={s.urgency}
                                                                onChange={(e) => updateSuggestionField(idx, 'urgency', e.target.value)}
                                                            >
                                                                <option value="low">low</option>
                                                                <option value="medium">medium</option>
                                                                <option value="high">high</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <textarea
                                                        aria-label="Notes"
                                                        className="w-full border rounded px-3 py-2 text-sm min-h-[60px]"
                                                        value={s.notes}
                                                        onChange={(e) => updateSuggestionField(idx, 'notes', e.target.value)}
                                                    />
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" onClick={() => removeSuggestion(idx)} className="inline-flex items-center gap-2">
                                                            <Trash className="w-4 h-4" />
                                                            Remove
                                                        </Button>
                                                        <Button onClick={() => handleAddSuggestionToTopics(idx)} className="inline-flex items-center gap-2">
                                                            <Plus className="w-4 h-4" />
                                                            Add to Topics
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="register">Register New Event</TabsTrigger>
                            <TabsTrigger value="ai">Create Action Points with AI</TabsTrigger>
                        </TabsList>

                        <TabsContent value="register" className="mt-6">
                        <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleRegisterEvent)} className="space-y-6">
                            <FormField
                                control={form.control}
                                name="employee_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Main Participant *</FormLabel>
                                        <EmployeeAutocomplete
                                            employees={employees}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            placeholder="Select main participant"
                                            disabled={employeesLoading || isReadOnly}
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="additional_participants"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Additional Participants</FormLabel>
                                        <FormControl>
                                            <EmployeeMultiSelect
                                                employees={employees}
                                                value={field.value || []}
                                                onValueChange={field.onChange}
                                                placeholder="Select additional participants (optional)"
                                                disabled={employeesLoading || isReadOnly}
                                                excludeEmployeeId={form.watch('employee_id')}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="meeting_type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Event Type *</FormLabel>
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
                                                placeholder="Event agenda and objectives..."
                                                className="min-h-[80px]"
                                                disabled={isReadOnly}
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
                                disabled={isReadOnly}
                                userRole={user?.role}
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

                            <FormField
                                control={form.control}
                                name="personal_message"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Personal message (will not be visible to other than the event owner)</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Private notes for the event owner only..."
                                                className="min-h-[80px]"
                                                disabled={isReadOnly}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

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
                                            : (isEditMode ? 'Update Event' : 'Register & Complete Event')
                                        }
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Form>
                        </TabsContent>

                        <TabsContent value="ai" className="mt-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <label className="inline-flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50">
                                        <Upload className="w-4 h-4" />
                                        <span>Upload transcript</span>
                                        <input type="file" accept=".txt,.md,.vtt,.srt" className="hidden" onChange={handleUploadTranscript} />
                                    </label>
                                    <Button onClick={handleGenerateWithAI} disabled={isGenerating || !aiTranscript.trim()} className="ml-auto inline-flex items-center gap-2">
                                        <Sparkles className="w-4 h-4" />
                                        {isGenerating ? 'Generating…' : 'Generate Suggestions'}
                                    </Button>
                                </div>
                                <Textarea
                                    placeholder="Paste transcript here…"
                                    className="min-h-[140px]"
                                    value={aiTranscript}
                                    onChange={(e) => setAiTranscript(e.target.value)}
                                />

                                {aiSuggestions.length > 0 && (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-medium">Suggested Action Points</h4>
                                            <Button variant="secondary" onClick={handleAddAllSuggestions}>Add All to Topics</Button>
                                        </div>
                                        <div className="space-y-3">
                                            {aiSuggestions.map((s, idx) => (
                                                <div key={s.id} className="border rounded-md p-3 space-y-2">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <input
                                                            aria-label="Topic"
                                                            className="w-full border rounded px-3 py-2 text-sm"
                                                            value={s.topic}
                                                            onChange={(e) => updateSuggestionField(idx, 'topic', e.target.value)}
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <select
                                                                aria-label="Priority"
                                                                className="border rounded px-2 py-2 text-sm"
                                                                value={s.priority}
                                                                onChange={(e) => updateSuggestionField(idx, 'priority', e.target.value)}
                                                            >
                                                                <option value="low">low</option>
                                                                <option value="medium">medium</option>
                                                                <option value="high">high</option>
                                                            </select>
                                                            <select
                                                                aria-label="Urgency"
                                                                className="border rounded px-2 py-2 text-sm"
                                                                value={s.urgency}
                                                                onChange={(e) => updateSuggestionField(idx, 'urgency', e.target.value)}
                                                            >
                                                                <option value="low">low</option>
                                                                <option value="medium">medium</option>
                                                                <option value="high">high</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <textarea
                                                        aria-label="Notes"
                                                        className="w-full border rounded px-3 py-2 text-sm min-h-[60px]"
                                                        value={s.notes}
                                                        onChange={(e) => updateSuggestionField(idx, 'notes', e.target.value)}
                                                    />
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" onClick={() => removeSuggestion(idx)} className="inline-flex items-center gap-2">
                                                            <Trash className="w-4 h-4" />
                                                            Remove
                                                        </Button>
                                                        <Button onClick={() => handleAddSuggestionToTopics(idx)} className="inline-flex items-center gap-2">
                                                            <Plus className="w-4 h-4" />
                                                            Add to Topics
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default RegisterEvent;
