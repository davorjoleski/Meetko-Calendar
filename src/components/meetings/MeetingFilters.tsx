
import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface MeetingFiltersProps {
  selectedManager: string;
  selectedActions: string;
  selectedDateRange: string;
  onManagerChange: (value: string) => void;
  onActionsChange: (value: string) => void;
  onDateRangeChange: (value: string) => void;
  managerOptions: Array<{ value: string; label: string }>;
  showManagerFilter?: boolean;
  showActionsFilter?: boolean;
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
  onManagerChange,
  onActionsChange,
  onDateRangeChange,
  managerOptions,
  showManagerFilter = true,
  showActionsFilter = true,
}) => {
  return (
    <div className="flex space-x-4">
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
