import React, { useState } from 'react';
import { Control, UseFieldArrayReturn } from 'react-hook-form';
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { Monitor, Users } from 'lucide-react';
import { EmployeeAutocomplete } from '../../employees/EmployeeAutocomplete';
import DateTimeSelector from '../DateTimeSelector';
import TopicManager from '../TopicManager';
import TranscriptUploadSection from '../TranscriptUploadSection';
import type { Employee } from '@/integrations/supabase/types';

interface TrainingFormProps {
    control: Control<any>;
    employees: Employee[];
    employeesLoading: boolean;
    isReadOnly?: boolean;
    dateMode?: 'past' | 'future' | 'any';
    fields?: any[];
    append?: UseFieldArrayReturn['append'];
    remove?: UseFieldArrayReturn['remove'];
    userRole?: string;
}

const TrainingForm: React.FC<TrainingFormProps> = ({
    control,
    employees,
    employeesLoading,
    isReadOnly = false,
    dateMode = 'future',
    fields = [],
    append,
    remove,
    userRole,
}) => {
    const [isAIVisible, setIsAIVisible] = useState(false);

    const handleToggleAI = () => {
        setIsAIVisible(!isAIVisible);
    };
    return (
        <div className="space-y-6">
            {/* Employee Selection */}
            <FormField
                control={control}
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

            {/* Location */}
            <FormField
                control={control}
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

            <DateTimeSelector control={control} disabled={isReadOnly} dateMode={dateMode} />

            {/* Training Topic */}
            <FormField
                control={control}
                name="training_topic"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Training Topic</FormLabel>
                        <FormControl>
                            <input
                                type="text"
                                placeholder="e.g., Leadership Skills, Technical Training, Safety Procedures"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Learning Objectives */}
            <FormField
                control={control}
                name="learning_objectives"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Learning Objectives</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What should the participant learn or achieve from this training?"
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Training Materials */}
            <FormField
                control={control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Training Materials & Preparation</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="List materials, resources, or preparation needed for the training..."
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Training Outcome */}
            <FormField
                control={control}
                name="expected_outcomes"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Expected Training Outcome</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What results do you expect after completing this training?"
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Certification Required */}
            <FormField
                control={control}
                name="certification_required"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Certification Required</FormLabel>
                        <FormControl>
                            <div className="flex items-center space-x-2">
                                <Toggle
                                    pressed={field.value === true}
                                    onPressedChange={(pressed) => field.onChange(pressed)}
                                    disabled={isReadOnly}
                                    className="flex items-center space-x-2 px-4 py-2"
                                    variant="outline"
                                >
                                    <span>Yes, certification is required</span>
                                </Toggle>
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* AI-Powered Transcript Upload Section */}
            <TranscriptUploadSection
                control={control}
                append={append}
                disabled={isReadOnly}
                isVisible={isAIVisible && !isReadOnly && append}
            />

            {/* Action Points Management */}
            {append && remove && (
                <TopicManager
                    control={control}
                    fields={fields}
                    append={append}
                    remove={remove}
                    disabled={isReadOnly}
                    userRole={userRole}
                    showAIToggle={!isReadOnly}
                    isAIVisible={isAIVisible}
                    onToggleAI={handleToggleAI}
                />
            )}
        </div>
    );
};

export default TrainingForm;
