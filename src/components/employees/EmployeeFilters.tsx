import React, { useState } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover';
import { useDepartments } from '../../hooks/useEmployees';

interface EmployeeFiltersProps {
  selectedDepartment: string;
  onDepartmentChange: (value: string) => void;
}

const EmployeeFilters: React.FC<EmployeeFiltersProps> = ({
  selectedDepartment,
  onDepartmentChange,
}) => {
  const [open, setOpen] = useState(false);
  const { data: departments = [], isLoading } = useDepartments();

  // Add "All Departments" option at the beginning
  const departmentOptions = [
    { value: 'all', label: 'All Departments' },
    ...departments
  ];

  const selectedDepartmentLabel = departmentOptions.find(
    dept => dept.value === selectedDepartment
  )?.label || 'Select department';

  return (
    <div className="flex space-x-4">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-64 justify-between"
            disabled={isLoading}
          >
            <span className="truncate">
              {isLoading ? 'Loading departments...' : selectedDepartmentLabel}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0">
          <Command>
            <CommandInput 
              placeholder="Search departments..." 
              className="h-9"
            />
            <CommandList>
              <CommandEmpty>No department found.</CommandEmpty>
              <CommandGroup>
                {departmentOptions.map((dept) => (
                  <CommandItem
                    key={dept.value}
                    value={dept.value}
                    onSelect={(currentValue) => {
                      onDepartmentChange(currentValue);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        selectedDepartment === dept.value ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    <span className="truncate">{dept.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default EmployeeFilters;
