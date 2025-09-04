import React from 'react';
import { Control } from 'react-hook-form';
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
import { EmployeeAutocomplete } from '../../../employees/EmployeeAutocomplete';
import DateTimeSelector from '../../DateTimeSelector';
import type { Employee } from '@/integrations/supabase/types';

interface PerformanceEvaluationSchedulingFormProps {
    control: Control<any>;
    employees: Employee[];
    employeesLoading: boolean;
    isReadOnly?: boolean;
}

const PerformanceEvaluationSchedulingForm: React.FC<PerformanceEvaluationSchedulingFormProps> = ({
    control,
    employees,
    employeesLoading,
    isReadOnly = false,
}) => {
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

            <DateTimeSelector control={control} disabled={isReadOnly} />

            {/* Meeting Title */}
            <FormField
                control={control}
                name="title"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Evaluation Title</FormLabel>
                        <FormControl>
                            <input
                                type="text"
                                placeholder="e.g., Q1 2024 Performance Review, Annual Performance Evaluation"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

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

            {/* Review Focus Areas */}
            <FormField
                control={control}
                name="agenda"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Review Focus Areas</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What areas will be covered in this performance evaluation? (e.g., Goals achievement, Technical skills, Communication, Leadership)"
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Preparation Instructions */}
            <FormField
                control={control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Preparation Instructions</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What should the employee prepare before this evaluation? (e.g., Self-assessment, Goal progress, Examples of work)"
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

export default PerformanceEvaluationSchedulingForm;
