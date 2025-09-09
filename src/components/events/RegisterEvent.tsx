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
import { Monitor, Users, Calendar, Clock, Upload, Sparkles, Plus, Trash, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { useEmployees } from '@/hooks/useEmployees';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useCompleteScheduledMeeting, useConnectScheduledMeeting, useCreateScheduledMeeting } from '@/hooks/useScheduledMeetings';
import { useMeetingsByEmployee } from '@/hooks/useMeetings';
import { useMeetingTypes } from '@/hooks/useMeetingTypes';
import { useCreateGoogleCalendarEvent, useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { createActionPointsFromMeetingData } from '../../utils/actionPointsUtils';
import MoodSelector from '../meetings/MoodSelector';
import StatusSelector from '../meetings/StatusSelector';
import TopicManager from '../meetings/TopicManager';
import DateTimeSelector from '../meetings/DateTimeSelector';
import { EmployeeAutocomplete } from '../employees/EmployeeAutocomplete';
import { EmployeeMultiSelect } from '../employees/EmployeeMultiSelect';
import OneOnOneMeetingForm from '../meetings/forms/OneOnOneMeetingForm';
import PerformanceEvaluationForm from '../meetings/forms/PerformanceEvaluationForm';
import TrainingForm from '../meetings/forms/TrainingForm';
import CompanyEventForm from '../meetings/forms/CompanyEventForm';
import GenericMeetingForm from '../meetings/forms/GenericMeetingForm';

const topicSchema = z.object({
    topic: z.string().min(1, 'Topic is required'),
    notes: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    urgency: z.enum(['low', 'medium', 'high']).optional(),
    status: z.enum(['pending', 'completed', 'cancelled']).optional(),
});

// Step 1: Meeting Type Selection Schema
const meetingTypeSelectionSchema = z.object({
    meeting_type_id: z.string().min(1, 'Please select a meeting type'),
});

// Base schema for all meeting types
const baseFormSchema = z.object({
    employee_id: z.string().min(1, 'Please select an employee'),
    additional_participants: z.array(z.string()).optional(),
    location: z.enum(['online', 'in_person']),
    meeting_date: z.date({
        required_error: 'Please select a meeting date',
    }),
    meeting_time: z.string().min(1, 'Please select a meeting time'),
    agenda: z.string().optional(),
    personal_message: z.string().optional(),
});

// 1:1 Meeting specific schema
const oneOnOneMeetingSchema = baseFormSchema.extend({
    topics: z.array(topicSchema).optional(),
    follow_up: z.string().optional(),
    mood_score: z.number().min(1).max(5),
    status: z.enum(['healthy', 'action_needed', 'critical']),
    status_reason: z.string().optional(),
    action_items: z.string().optional(),
});

// Performance Evaluation specific schema
const performanceEvaluationSchema = baseFormSchema.extend({
    evaluation_period: z.string().optional(),
    performance_rating: z.number().min(1).max(5).optional(),
    goals_achieved: z.string().optional(),
    areas_for_improvement: z.string().optional(),
    development_plan: z.string().optional(),
    next_review_date: z.date().optional(),
});

// Training specific schema
const trainingSchema = baseFormSchema.extend({
    training_topic: z.string().optional(),
    training_materials: z.string().optional(),
    learning_objectives: z.string().optional(),
    training_outcome: z.string().optional(),
    certification_required: z.boolean().optional(),
});

// Company Event specific schema
const companyEventSchema = baseFormSchema.extend({
    event_type: z.string().optional(),
    attendance_required: z.boolean().optional(),
    event_location: z.string().optional(),
    preparation_required: z.string().optional(),
});

// Generic schema for other meeting types
const genericMeetingSchema = baseFormSchema.extend({
    meeting_objectives: z.string().optional(),
    expected_outcomes: z.string().optional(),
    preparation_notes: z.string().optional(),
});

// Union type for all possible form data
type MeetingTypeSelectionData = z.infer<typeof meetingTypeSelectionSchema>;
type OneOnOneMeetingData = z.infer<typeof oneOnOneMeetingSchema>;
type PerformanceEvaluationData = z.infer<typeof performanceEvaluationSchema>;
type TrainingData = z.infer<typeof trainingSchema>;
type CompanyEventData = z.infer<typeof companyEventSchema>;
type GenericMeetingData = z.infer<typeof genericMeetingSchema>;

type FormData = OneOnOneMeetingData | PerformanceEvaluationData | TrainingData | CompanyEventData | GenericMeetingData;

interface RegisterEventProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    preSelectedEmployeeId?: string;
    scheduledMeetingId?: string;
    existingMeetingId?: string;
    onCompleted?: () => void;
    preFilledData?: {
        agenda?: string;
        meeting_date?: Date;
        meeting_time?: string;
        meeting_type_id?: string;
        topics?: Array<{
            topic: string;
            notes?: string;
            priority?: 'low' | 'medium' | 'high';
            urgency?: 'low' | 'medium' | 'high';
            status?: 'pending' | 'completed' | 'cancelled';
        }>;
        follow_up?: string;
        mood_score?: number;
        status?: 'healthy' | 'action_needed' | 'critical';
        status_reason?: string;
        action_items?: string;
        location?: 'online' | 'in_person';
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
    onCompleted,
}) => {
    const { data: employees = [], isLoading: employeesLoading } = useEmployees();
    const { data: meetingTypes = [], isLoading: meetingTypesLoading, error: meetingTypesError } = useMeetingTypes();
    const { user, getEffectiveUserId } = useAuth();
    const { toast } = useToast();
    const completeScheduledMeeting = useCompleteScheduledMeeting();
    const connectScheduledMeeting = useConnectScheduledMeeting();
    const createScheduledMeeting = useCreateScheduledMeeting();
    const createGoogleCalendarEvent = useCreateGoogleCalendarEvent();
    const { data: userGoogleCalendar } = useGetUserGoogleCalendar(user?.id || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Wizard state management
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedMeetingType, setSelectedMeetingType] = useState<string>('');
    const [selectedMeetingTypeName, setSelectedMeetingTypeName] = useState<string>('');

    const isCompletingScheduledMeeting = !!scheduledMeetingId;

    // Step 1: Meeting Type Selection Form
    const meetingTypeForm = useForm<MeetingTypeSelectionData>({
        resolver: zodResolver(meetingTypeSelectionSchema),
        defaultValues: {
            meeting_type_id: preFilledData?.meeting_type_id || '',
        },
    });

    // Step 2: Meeting Details Form (dynamic based on meeting type)
    const getFormSchemaForMeetingType = (meetingTypeName: string) => {
        switch (meetingTypeName) {
            case '1:1 Meeting':
                return oneOnOneMeetingSchema;
            case 'Performance Evaluation':
                return performanceEvaluationSchema;
            case 'Training':
                return trainingSchema;
            case 'Company Event':
                return companyEventSchema;
            default:
                return genericMeetingSchema;
        }
    };

    // Main form for meeting details
    const form = useForm<any>({
        resolver: zodResolver(selectedMeetingTypeName ? getFormSchemaForMeetingType(selectedMeetingTypeName) : genericMeetingSchema),
        defaultValues: {
            employee_id: preSelectedEmployeeId || '',
            location: preFilledData?.location || 'online',
            mood_score: preFilledData?.mood_score || 3,
            status: preFilledData?.status || 'healthy',
            meeting_time: preFilledData?.meeting_time || '10:00',
            agenda: preFilledData?.agenda || '',
            meeting_date: preFilledData?.meeting_date,
            additional_participants: [],
            topics: preFilledData?.topics || [],
            follow_up: preFilledData?.follow_up || '',
            status_reason: preFilledData?.status_reason || '',
            action_items: preFilledData?.action_items || '',
            personal_message: preFilledData?.personal_message || '',
            title: preFilledData?.title || '',
            description: preFilledData?.description || '',
            // Training-specific fields
            training_topic: preFilledData?.training_topic || '',
            learning_objectives: preFilledData?.learning_objectives || '',
            certification_required: preFilledData?.certification_required || false,
            // Performance evaluation fields
            evaluation_period: preFilledData?.evaluation_period || '',
            // Company event fields
            event_type: preFilledData?.event_type || '',
            event_location: preFilledData?.event_location || '',
            attendance_required: preFilledData?.attendance_required || false,
            // Generic meeting fields
            meeting_objectives: preFilledData?.meeting_objectives || '',
            expected_outcomes: preFilledData?.expected_outcomes || '',
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'topics',
    });

    // Wizard navigation functions
    const nextStep = () => {
        if (currentStep < 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        // Don't allow going back to step 0 if we have pre-filled meeting type (e.g., completing scheduled meeting)
        const minStep = preFilledData?.meeting_type_id ? 1 : 0;
        if (currentStep > minStep) {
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
            form.reset();
        }
    }, [open]);

    // Handle pre-filled meeting type (e.g., when completing a scheduled meeting)
    useEffect(() => {
        if (open && preFilledData?.meeting_type_id && meetingTypes.length > 0) {
            const preFilledMeetingType = meetingTypes.find(mt => mt.id === preFilledData.meeting_type_id);
            if (preFilledMeetingType) {
                setSelectedMeetingType(preFilledData.meeting_type_id);
                setSelectedMeetingTypeName(preFilledMeetingType.name);
                setCurrentStep(1); // Skip to the form step
                meetingTypeForm.setValue('meeting_type_id', preFilledData.meeting_type_id);
            }
        }
    }, [open, preFilledData?.meeting_type_id, meetingTypes]);

    // Handle form submission
    const handleRegisterEvent = async (data: any) => {
        setIsSubmitting(true);
        
        try {
        const effectiveUserId = getEffectiveUserId();
        if (!effectiveUserId) {
                throw new Error('User not authenticated');
            }

            // Prepare meeting data with selected meeting type
                const meetingData = {
                ...data,
                meeting_type_id: selectedMeetingType,
                    manager_id: effectiveUserId,
                meeting_date: data.meeting_date.toISOString(),
            };

            // Create the meeting with all meeting-type-specific fields
            const { data: meeting, error } = await supabase
                    .from('meetings')
                .insert([{
                    employee_id: meetingData.employee_id,
                    manager_id: meetingData.manager_id,
                    date: meetingData.meeting_date,
                    agenda: meetingData.agenda,
                    location: meetingData.location,
                    meeting_type_id: meetingData.meeting_type_id,
                    mood_score: meetingData.mood_score,
                    status: meetingData.status,
                    status_reason: meetingData.status_reason,
                    personal_message: meetingData.personal_message,
                    title: meetingData.title,
                    description: meetingData.description,
                    // Training-specific fields
                    training_topic: meetingData.training_topic,
                    learning_objectives: meetingData.learning_objectives,
                    certification_required: meetingData.certification_required,
                    // Performance evaluation fields
                    evaluation_period: meetingData.evaluation_period,
                    // Company event fields
                    event_type: meetingData.event_type,
                    event_location: meetingData.event_location,
                    attendance_required: meetingData.attendance_required,
                    // Generic meeting fields
                    meeting_objectives: meetingData.meeting_objectives,
                    expected_outcomes: meetingData.expected_outcomes,
                    // Link to scheduled meeting if completing one
                    scheduled_meeting_id: scheduledMeetingId,
                }])
                    .select()
                    .single();

            if (error) throw error;

            // Create action points for the meeting
            console.log('💾 About to save action points for RegisterEvent meeting:', {
                meetingId: meeting.id,
                topicsCount: data.topics?.length || 0,
                topics: data.topics,
                actionItems: data.action_items,
                followUp: data.follow_up,
                status: data.status
            });

            if (meeting) {
                try {
                    console.log('🎯 Starting action points creation for RegisterEvent meeting:', {
                        meetingId: meeting.id,
                        employeeId: data.employee_id,
                        topicsCount: data.topics?.length || 0,
                        hasActionItems: !!data.action_items,
                        hasFollowUp: !!data.follow_up,
                        status: data.status
                    });

                    await createActionPointsFromMeetingData({
                        meetingId: meeting.id,
                        topics: (data.topics || []).map(topic => ({
                            topic: topic.topic || '',
                            notes: topic.notes,
                            priority: topic.priority,
                            urgency: topic.urgency,
                            status: topic.status,
                        })),
                        actionItems: data.action_items,
                        followUp: data.follow_up,
                        status: data.status || 'healthy',
                        assignedById: effectiveUserId,
                        createdById: effectiveUserId,
                        ownerId: data.employee_id, // Pass employee ID - will be resolved server-side
                    });
                    console.log('✅ Action points saved successfully for RegisterEvent meeting:', meeting.id);
                } catch (actionPointError) {
                    console.error('❌ Error saving action points for RegisterEvent:', actionPointError);
                    // Don't throw the error to prevent meeting creation from failing
                }
            }

            // If completing a scheduled meeting, update it to link to the completed meeting
            if (scheduledMeetingId && meeting) {
                const { error: updateError } = await supabase
                    .from('scheduled_meetings')
                    .update({
                        completed_meeting_id: meeting.id,
                        status: 'completed'
                    })
                    .eq('id', scheduledMeetingId);

                if (updateError) {
                    console.error('Error updating scheduled meeting:', updateError);
                    // Don't throw here, as the meeting was created successfully
                }
            }

            toast({
                title: isCompletingScheduledMeeting ? "Meeting Completed" : "Meeting Registered",
                description: `${selectedMeetingTypeName} has been successfully ${isCompletingScheduledMeeting ? 'completed' : 'registered'}.`,
            });

            onCompleted?.();
            onOpenChange(false);

        } catch (error) {
            console.error('Error registering meeting:', error);
            toast({
                title: "Error",
                description: "Failed to register meeting. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Meeting Type Selection Step
    const renderMeetingTypeSelection = () => (
        <div className="space-y-6">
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
                                                className={`border rounded-lg p-4 cursor-pointer transition-all hover:border-primary hover:shadow-md ${
                                                    field.value === type.id 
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
                        <OneOnOneMeetingForm
                            control={form.control}
                            employees={employees}
                            employeesLoading={employeesLoading}
                            isReadOnly={isReadOnly}
                            fields={fields}
                            append={append}
                            remove={remove}
                            userRole={user?.role}
                            watchMoodScore={form.watch('mood_score')}
                            watchStatus={form.watch('status')}
                            dateMode="past"
                        />
                    );
                case 'Performance Evaluation':
                    return (
                        <PerformanceEvaluationForm
                            control={form.control}
                            employees={employees}
                            employeesLoading={employeesLoading}
                            isReadOnly={isReadOnly}
                            dateMode="past"
                            fields={fields}
                            append={append}
                            remove={remove}
                            userRole={user?.role}
                        />
                    );
                case 'Training':
                    return (
                        <TrainingForm
                            control={form.control}
                            employees={employees}
                            employeesLoading={employeesLoading}
                            isReadOnly={isReadOnly}
                            dateMode="past"
                            fields={fields}
                            append={append}
                            remove={remove}
                            userRole={user?.role}
                        />
                    );
                case 'Company Event':
                    return (
                        <CompanyEventForm
                            control={form.control}
                            employees={employees}
                            employeesLoading={employeesLoading}
                            isReadOnly={isReadOnly}
                            currentUser={user}
                            dateMode="past"
                            fields={fields}
                            append={append}
                            remove={remove}
                            userRole={user?.role}
                        />
                    );
                case 'Recurring Daily':
                case 'Alignment':
                case 'Accident Meeting':
                case 'Other':
                default:
                    return (
                        <GenericMeetingForm
                            control={form.control}
                            employees={employees}
                            employeesLoading={employeesLoading}
                            isReadOnly={isReadOnly}
                            dateMode="past"
                            fields={fields}
                            append={append}
                            remove={remove}
                            userRole={user?.role}
                        />
                    );
            }
        })();

        return (
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleRegisterEvent)} className="space-y-6">
                    {formContent}
                    
                    <div className="flex justify-between pt-4">
                        {/* Hide back button if we're on step 1 with pre-filled meeting type */}
                        {!(currentStep === 1 && preFilledData?.meeting_type_id) && (
                            <Button type="button" variant="outline" onClick={prevStep}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back
                            </Button>
                        )}
                        {/* Add spacer when back button is hidden */}
                        {(currentStep === 1 && preFilledData?.meeting_type_id) && <div />}
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Registering...' : 'Complete Registration'}
                            <CheckCircle className="ml-2 h-4 w-4" />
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
                        {isCompletingScheduledMeeting 
                            ? `Complete ${selectedMeetingTypeName || 'Meeting'}`
                            : currentStep === 0 
                                ? 'Register Meeting' 
                                : `Register ${selectedMeetingTypeName}`
                        }
                    </DialogTitle>
                    <DialogDescription>
                        {isCompletingScheduledMeeting
                            ? `Record the details of your completed ${selectedMeetingTypeName?.toLowerCase() || 'meeting'}`
                            : currentStep === 0 
                                ? 'Start by selecting the type of meeting you want to register'
                                : `Complete the details for your ${selectedMeetingTypeName.toLowerCase()}`
                        }
                    </DialogDescription>
                    
                    {/* Progress indicator - only show for new registrations, not when completing scheduled meetings */}
                    {!isCompletingScheduledMeeting && (
                        <div className="flex items-center space-x-2 mt-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                            currentStep >= 0 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
                        }`}>
                            1
                                        </div>
                        <div className={`flex-1 h-1 rounded-full ${
                            currentStep >= 1 ? 'bg-primary' : 'bg-gray-200'
                        }`} />
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                            currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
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

export default RegisterEvent;