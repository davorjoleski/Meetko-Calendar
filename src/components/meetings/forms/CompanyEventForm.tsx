import React, { useState, useEffect } from 'react';
import { Control, useFormContext, UseFieldArrayReturn } from 'react-hook-form';
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { Button } from '@/components/ui/button';
import { Monitor, Users, UserCheck, User } from 'lucide-react';
import { EmployeeMultiSelect } from '../../employees/EmployeeMultiSelect';
import DateTimeSelector from '../DateTimeSelector';
import TopicManager from '../TopicManager';
import TranscriptUploadSection from '../TranscriptUploadSection';
import type { Employee } from '@/integrations/supabase/types';

interface CompanyEventFormProps {
    control: Control<any>;
    employees: Employee[];
    employeesLoading: boolean;
    isReadOnly?: boolean;
    currentUser?: {
        id: string;
        email?: string;
        first_name?: string;
        last_name?: string;
    };
    dateMode?: 'past' | 'future' | 'any';
    fields?: any[];
    append?: UseFieldArrayReturn['append'];
    remove?: UseFieldArrayReturn['remove'];
    userRole?: string;
}

const CompanyEventForm: React.FC<CompanyEventFormProps> = ({
    control,
    employees,
    employeesLoading,
    isReadOnly = false,
    currentUser,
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
    const [isCompanyWide, setIsCompanyWide] = useState(false);
    const { setValue, getValues } = useFormContext();

    // Find current user in employees list to get their full employee record
    const currentUserEmployee = employees.find(emp => emp.email === currentUser?.email || emp.id === currentUser?.id);
    const organizerName = currentUserEmployee 
        ? `${currentUserEmployee.first_name} ${currentUserEmployee.last_name}`.trim()
        : currentUser?.first_name && currentUser?.last_name 
            ? `${currentUser.first_name} ${currentUser.last_name}`.trim()
            : currentUser?.email || 'Current User';

    // Automatically set current user as employee_id when component mounts
    useEffect(() => {
        if (currentUserEmployee?.id) {
            setValue('employee_id', currentUserEmployee.id);
        }
    }, [currentUserEmployee, setValue]);

    const handleSelectAllEmployees = () => {
        if (!isCompanyWide) {
            // Select all employees except the organizer (current user)
            const otherEmployeeIds = employees
                .filter(emp => emp.id !== currentUserEmployee?.id)
                .map(emp => emp.id);
            setValue('additional_participants', otherEmployeeIds);
            setIsCompanyWide(true);
        } else {
            // Clear all additional participants
            setValue('additional_participants', []);
            setIsCompanyWide(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Event Organizer Display */}
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-green-600" />
                    <div>
                        <h3 className="text-sm font-medium text-green-900">Event Organizer</h3>
                        <p className="text-sm text-green-700">{organizerName}</p>
                        <p className="text-xs text-green-600 mt-1">
                            As the organizer, you have calendar permissions to create and manage this event
                        </p>
                    </div>
                </div>
            </div>

            {/* Company-Wide Event Toggle */}
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex-1">
                    <h3 className="text-sm font-medium text-blue-900">Company-Wide Event</h3>
                    <p className="text-xs text-blue-700 mt-1">
                        {isCompanyWide 
                            ? `All ${employees.length - 1} other employees are invited to this event`
                            : 'Select specific employees or invite everyone in the company'
                        }
                    </p>
                </div>
                <Button
                    type="button"
                    variant={isCompanyWide ? "default" : "outline"}
                    size="sm"
                    onClick={handleSelectAllEmployees}
                    disabled={employeesLoading || isReadOnly}
                    className="flex items-center gap-2"
                >
                    <UserCheck className="h-4 w-4" />
                    {isCompanyWide ? 'Company-Wide Selected' : 'Select All Employees'}
                </Button>
            </div>

            {/* Event Participants */}
            <FormField
                control={control}
                name="additional_participants"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Event Participants</FormLabel>
                        <FormControl>
                            <EmployeeMultiSelect
                                employees={employees.filter(emp => emp.id !== currentUserEmployee?.id)}
                                value={field.value || []}
                                onValueChange={(value) => {
                                    field.onChange(value);
                                    // Check if all other employees are selected
                                    const otherEmployeesCount = employees.length - 1; // Exclude organizer
                                    setIsCompanyWide(value.length === otherEmployeesCount);
                                }}
                                placeholder={isCompanyWide 
                                    ? `All ${employees.length - 1} other employees selected` 
                                    : "Select event participants (optional)"
                                }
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

            {/* Event Type */}
            <FormField
                control={control}
                name="event_type"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Event Type</FormLabel>
                        <FormControl>
                            <input
                                type="text"
                                placeholder="e.g., Team Building, Annual Meeting, Product Launch, Holiday Party"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Event Location (specific venue) */}
            <FormField
                control={control}
                name="event_location"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Event Venue</FormLabel>
                        <FormControl>
                            <input
                                type="text"
                                placeholder="e.g., Conference Room A, Main Auditorium, Zoom Link, External Venue"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Attendance Required */}
            <FormField
                control={control}
                name="attendance_required"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Attendance</FormLabel>
                        <FormControl>
                            <div className="flex items-center space-x-2">
                                <Toggle
                                    pressed={field.value === true}
                                    onPressedChange={(pressed) => field.onChange(pressed)}
                                    disabled={isReadOnly}
                                    className="flex items-center space-x-2 px-4 py-2"
                                    variant="outline"
                                >
                                    <span>Attendance Required</span>
                                </Toggle>
                                <Toggle
                                    pressed={field.value === false}
                                    onPressedChange={(pressed) => field.onChange(!pressed)}
                                    disabled={isReadOnly}
                                    className="flex items-center space-x-2 px-4 py-2"
                                    variant="outline"
                                >
                                    <span>Optional Attendance</span>
                                </Toggle>
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Preparation Required */}
            <FormField
                control={control}
                name="preparation_required"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Preparation Required</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What should participants prepare or bring to this event?"
                                className="min-h-[80px]"
                                disabled={isReadOnly}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {/* Event Description/Agenda */}
            <FormField
                control={control}
                name="agenda"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Event Description & Agenda</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Describe the event purpose, agenda, and what participants can expect..."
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

export default CompanyEventForm;
