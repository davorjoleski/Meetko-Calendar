
import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface MeetingFiltersProps {
  selectedEmployee: string;
  selectedStatus: string;
  onEmployeeChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

const employees = [
  { value: 'all', label: 'All Employees' },
  { value: 'sarah.johnson@company.com', label: 'Sarah Johnson' },
  { value: 'mike.chen@company.com', label: 'Mike Chen' },
  { value: 'emily.davis@company.com', label: 'Emily Davis' },
  { value: 'john.smith@company.com', label: 'John Smith' },
  { value: 'lisa.brown@company.com', label: 'Lisa Brown' },
];

const statuses = [
  { value: 'all', label: 'All Status' },
  { value: 'completed', label: 'Completed' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'overdue', label: 'Overdue' },
];

const MeetingFilters: React.FC<MeetingFiltersProps> = ({
  selectedEmployee,
  selectedStatus,
  onEmployeeChange,
  onStatusChange,
}) => {
  return (
    <div className="flex space-x-4">
      <Select value={selectedEmployee} onValueChange={onEmployeeChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select employee" />
        </SelectTrigger>
        <SelectContent>
          {employees.map((employee) => (
            <SelectItem key={employee.value} value={employee.value}>
              {employee.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={selectedStatus} onValueChange={onStatusChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent>
          {statuses.map((status) => (
            <SelectItem key={status.value} value={status.value}>
              {status.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default MeetingFilters;
