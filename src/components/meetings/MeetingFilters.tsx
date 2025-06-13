
import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { useEmployees } from '../../hooks/useEmployees';

interface MeetingFiltersProps {
  selectedEmployee: string;
  onEmployeeChange: (value: string) => void;
}

const MeetingFilters: React.FC<MeetingFiltersProps> = ({
  selectedEmployee,
  onEmployeeChange,
}) => {
  const { data: employees = [], isLoading } = useEmployees();

  const employeeOptions = [
    { value: 'all', label: 'All Employees' },
    ...employees.map((employee) => ({
      value: employee.email || '',
      label: `${employee.first_name} ${employee.last_name || ''}`.trim(),
    })),
  ];

  return (
    <div className="flex space-x-4">
      <Select value={selectedEmployee} onValueChange={onEmployeeChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select employee" />
        </SelectTrigger>
        <SelectContent>
          {employeeOptions.map((employee) => (
            <SelectItem key={employee.value} value={employee.value}>
              {employee.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default MeetingFilters;
