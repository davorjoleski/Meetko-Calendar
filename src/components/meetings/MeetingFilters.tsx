
import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface MeetingFiltersProps {
  selectedMood: string;
  selectedActions: string;
  selectedDateRange: string;
  onMoodChange: (value: string) => void;
  onActionsChange: (value: string) => void;
  onDateRangeChange: (value: string) => void;
}

const moodOptions = [
  { value: 'all', label: 'All Moods' },
  { value: '1', label: '1 - Very Low' },
  { value: '2', label: '2 - Low' },
  { value: '3', label: '3 - Neutral' },
  { value: '4', label: '4 - High' },
  { value: '5', label: '5 - Very High' },
];

const actionOptions = [
  { value: 'all', label: 'All Actions' },
  { value: 'healthy', label: 'Healthy' },
  { value: 'action-needed', label: 'Action Needed' },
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
  selectedMood,
  selectedActions,
  selectedDateRange,
  onMoodChange,
  onActionsChange,
  onDateRangeChange,
}) => {
  return (
    <div className="flex space-x-4">
      <Select value={selectedMood} onValueChange={onMoodChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select mood" />
        </SelectTrigger>
        <SelectContent>
          {moodOptions.map((mood) => (
            <SelectItem key={mood.value} value={mood.value}>
              {mood.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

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
