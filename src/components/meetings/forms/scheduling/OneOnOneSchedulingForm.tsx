import React from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Monitor, Users, Clock } from 'lucide-react';
import { EmployeeAutocomplete } from '../../../employees/EmployeeAutocomplete';
import DateTimeSelector from '../../DateTimeSelector';
import type { Employee } from '@/integrations/supabase/types';

interface OneOnOneSchedulingFormProps {
    control: Control<any>;
    employees: Employee[];
    employeesLoading: boolean;
    isReadOnly?: boolean;
}

const OneOnOneSchedulingForm: React.FC<OneOnOneSchedulingFormProps> = ({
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

            {/* Meeting Duration */}
            <FormField
                control={control}
                name="duration"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Meeting Duration *</FormLabel>
                        <FormControl>
                            <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                                disabled={isReadOnly}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="15">15 minutes</SelectItem>
                                    <SelectItem value="30">30 minutes</SelectItem>
                                    <SelectItem value="45">45 minutes</SelectItem>
                                    <SelectItem value="60">1 hour</SelectItem>
                                    <SelectItem value="90">1.5 hours</SelectItem>
                                    <SelectItem value="120">2 hours</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Meeting Title */}
            <FormField
                control={control}
                name="title"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Meeting Title</FormLabel>
                        <FormControl>
                            <input
                                type="text"
                                placeholder="e.g., Weekly 1:1 Check-in, Performance Review Discussion"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Agenda/Topics to Discuss */}
            <FormField
                control={control}
                name="agenda"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Agenda & Topics to Discuss</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What topics would you like to discuss during this 1:1 meeting?"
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

export default OneOnOneSchedulingForm;
