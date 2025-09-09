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

interface GenericMeetingFormProps {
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

const GenericMeetingForm: React.FC<GenericMeetingFormProps> = ({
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

            {/* Meeting Objectives */}
            <FormField
                control={control}
                name="meeting_objectives"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Meeting Objectives</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What are the main objectives of this meeting?"
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Expected Outcomes */}
            <FormField
                control={control}
                name="expected_outcomes"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Expected Outcomes</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What outcomes do you expect from this meeting?"
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Preparation Notes */}
            <FormField
                control={control}
                name="preparation_notes"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Preparation Notes</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Any preparation required before the meeting..."
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Agenda */}
            <FormField
                control={control}
                name="agenda"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Agenda</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Meeting agenda and topics to be discussed..."
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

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

export default GenericMeetingForm;
