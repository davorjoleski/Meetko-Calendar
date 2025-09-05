import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Input } from '../ui/input';
import { Search } from 'lucide-react';
import type { PriorityLevel } from '../../integrations/supabase/types';

interface ActionPointsFiltersProps {
  employeeSearchTerm: string;
  selectedPriority: string;
  selectedDueDate: string;
  onEmployeeSearchChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
}

const priorityOptions = [
  { value: 'all', label: 'All Priorities' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const dueDateOptions = [
  { value: 'all', label: 'All Due Dates' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'this-week', label: 'This Week' },
  { value: 'next-week', label: 'Next Week' },
  { value: 'this-month', label: 'This Month' },
  { value: 'next-month', label: 'Next Month' },
  { value: 'custom-range', label: 'Custom Range' },
];

const ActionPointsFilters: React.FC<ActionPointsFiltersProps> = ({
  employeeSearchTerm,
  selectedPriority,
  selectedDueDate,
  onEmployeeSearchChange,
  onPriorityChange,
  onDueDateChange,
}) => {
  return (
    <div className="flex flex-wrap gap-4 p-4 bg-white rounded-lg border border-gray-200 mb-6">
      {/* Employee Search */}
      <div className="relative w-64">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search by employee name..."
          value={employeeSearchTerm}
          onChange={(e) => onEmployeeSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Priority Filter */}
      <Select value={selectedPriority} onValueChange={onPriorityChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select priority" />
        </SelectTrigger>
        <SelectContent>
          {priorityOptions.map((priority) => (
            <SelectItem key={priority.value} value={priority.value}>
              {priority.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Due Date Filter */}
      <Select value={selectedDueDate} onValueChange={onDueDateChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select due date" />
        </SelectTrigger>
        <SelectContent>
          {dueDateOptions.map((dateRange) => (
            <SelectItem key={dateRange.value} value={dateRange.value}>
              {dateRange.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ActionPointsFilters;
