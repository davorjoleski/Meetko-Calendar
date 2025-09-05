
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

interface MeetingFiltersProps {
  selectedManager: string;
  selectedActions: string;
  selectedDateRange: string;
  employeeSearchTerm?: string;
  onManagerChange: (value: string) => void;
  onActionsChange: (value: string) => void;
  onDateRangeChange: (value: string) => void;
  onEmployeeSearchChange?: (value: string) => void;
  managerOptions: Array<{ value: string; label: string }>;
  showManagerFilter?: boolean;
  showActionsFilter?: boolean;
  showEmployeeFilter?: boolean;
}

const actionOptions = [
  { value: 'all', label: 'All Actions' },
  { value: 'healthy', label: 'Healthy' },
  { value: 'action_needed', label: 'Action Needed' },
  { value: 'critical', label: 'Critical' },
];

const dateRangeOptions = [
  { value: 'all', label: 'All Time' },
  { value: 'this-week', label: 'This Week' },
  { value: 'this-month', label: 'This Month' },
  { value: 'last-30-days', label: 'Last 30 Days' },
  { value: 'last-60-days', label: 'Last 60 Days' },
];

const MeetingFilters: React.FC<MeetingFiltersProps> = ({
  selectedManager,
  selectedActions,
  selectedDateRange,
  employeeSearchTerm,
  onManagerChange,
  onActionsChange,
  onDateRangeChange,
  onEmployeeSearchChange,
  managerOptions,
  showManagerFilter = true,
  showActionsFilter = true,
  showEmployeeFilter = false,
}) => {
  return (
    <div className="flex flex-wrap gap-4">
      {showEmployeeFilter && onEmployeeSearchChange && (
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by employee name..."
            value={employeeSearchTerm || ''}
            onChange={(e) => onEmployeeSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      )}

      {showManagerFilter && (
        <Select value={selectedManager} onValueChange={onManagerChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select manager" />
          </SelectTrigger>
          <SelectContent>
            {managerOptions.map((manager) => (
              <SelectItem key={manager.value} value={manager.value}>
                {manager.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {showActionsFilter && (
        <Select value={selectedActions} onValueChange={onActionsChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select actions" />
          </SelectTrigger>
          <SelectContent>
            {actionOptions.map((action) => (
              <SelectItem key={action.value} value={action.value}>
                {action.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={selectedDateRange} onValueChange={onDateRangeChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select date range" />
        </SelectTrigger>
        <SelectContent>
          {dateRangeOptions.map((range) => (
            <SelectItem key={range.value} value={range.value}>
              {range.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default MeetingFilters;
