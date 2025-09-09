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

interface PerformanceEvaluationFormProps {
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

const PerformanceEvaluationForm: React.FC<PerformanceEvaluationFormProps> = ({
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

            {/* Evaluation Period */}
            <FormField
                control={control}
                name="evaluation_period"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Evaluation Period</FormLabel>
                        <FormControl>
                            <input
                                type="text"
                                placeholder="e.g., Q1 2024, January - March 2024"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Performance Rating */}
            <FormField
                control={control}
                name="performance_rating"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Performance Rating (1-5)</FormLabel>
                        <FormControl>
                            <input
                                type="number"
                                min="1"
                                max="5"
                                placeholder="Rate performance from 1 (poor) to 5 (excellent)"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Goals Achieved */}
            <FormField
                control={control}
                name="goals_achieved"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Goals Achieved</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="List the goals and objectives that were successfully achieved..."
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Areas for Improvement */}
            <FormField
                control={control}
                name="areas_for_improvement"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Areas for Improvement</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Identify areas where performance can be enhanced..."
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Development Plan */}
            <FormField
                control={control}
                name="development_plan"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Development Plan</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Outline the development plan and next steps..."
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

export default PerformanceEvaluationForm;
