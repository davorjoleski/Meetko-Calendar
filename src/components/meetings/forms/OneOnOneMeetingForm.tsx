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
import MoodSelector from '../MoodSelector';
import StatusSelector from '../StatusSelector';
import TranscriptUploadSection from '../TranscriptUploadSection';
import type { Employee } from '@/integrations/supabase/types';

interface OneOnOneMeetingFormProps {
    control: Control<any>;
    employees: Employee[];
    employeesLoading: boolean;
    isReadOnly?: boolean;
    fields: any[];
    append: UseFieldArrayReturn['append'];
    remove: UseFieldArrayReturn['remove'];
    userRole?: string;
    watchMoodScore: number;
    watchStatus: string;
    dateMode?: 'past' | 'future' | 'any';
}

const OneOnOneMeetingForm: React.FC<OneOnOneMeetingFormProps> = ({
    control,
    employees,
    employeesLoading,
    isReadOnly = false,
    fields,
    append,
    remove,
    userRole,
    watchMoodScore,
    watchStatus,
    dateMode = 'future',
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
                                placeholder="Select an employee 111"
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

            {/* Summary of the 1:1 */}
            <FormField
                control={control}
                name="agenda"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Summary of the 1:1</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Provide a brief summary of what was discussed during this 1:1 meeting..."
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
                control={control}
                append={append}
                disabled={isReadOnly}
                isVisible={isAIVisible && !isReadOnly}
            />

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

            <MoodSelector control={control} moodScore={watchMoodScore} disabled={isReadOnly} />
            <StatusSelector control={control} selectedStatus={watchStatus} disabled={isReadOnly} />

            {/* Personal Message */}
            <FormField
                control={control}
                name="personal_message"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Personal Message (Private)</FormLabel>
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
        </div>
    );
};

export default OneOnOneMeetingForm;
