import React, { useState } from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
}

interface EmployeeMultiSelectProps {
  employees: Employee[];
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  excludeEmployeeId?: string;
}

export const EmployeeMultiSelect: React.FC<EmployeeMultiSelectProps> = ({
  employees,
  value,
  onValueChange,
  placeholder = "Select additional participants",
  disabled = false,
  className,
  excludeEmployeeId,
}) => {
  const [open, setOpen] = useState(false);

  const availableEmployees = employees.filter(emp => 
    emp.email && emp.id !== excludeEmployeeId
  );

  

  const selectedEmployees = availableEmployees.filter(emp => 
    value.includes(emp.id)
  );

  const handleSelect = (employeeId: string) => {
    const newValue = value.includes(employeeId)
      ? value.filter(id => id !== employeeId)
      : [...value, employeeId];
    onValueChange(newValue);
  };

  const handleRemove = (employeeId: string) => {
    onValueChange(value.filter(id => id !== employeeId));
  };

  const filterEmployee = (employeeValue: string, search: string) => {
    const employee = availableEmployees.find(emp => emp.id === employeeValue);
    if (!employee) return 0;

    const searchLower = search.toLowerCase();
    const fullName = `${employee.first_name} ${employee.last_name}`.toLowerCase();
    const email = employee.email?.toLowerCase() || '';

    const matches = fullName.includes(searchLower) ||
      employee.first_name?.toLowerCase().includes(searchLower) ||
      employee.last_name?.toLowerCase().includes(searchLower) ||
      email.includes(searchLower);

    return matches ? 1 : 0;
  };

  return (
    <div className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-[40px] px-3 py-2"
            disabled={disabled}
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedEmployees.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                selectedEmployees.map((employee) => (
                  <Badge
                    key={employee.id}
                    variant="secondary"
                    className="text-xs"
                  >
                    {employee.first_name} {employee.last_name}
                    <button
                      className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleRemove(employee.id);
                        }
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => handleRemove(employee.id)}
                    >
                      <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          className="w-full p-0 max-h-96" 
          style={{ width: 'var(--radix-popover-trigger-width)' }}
          align="start"
          sideOffset={4}
        >
          <Command filter={filterEmployee} shouldFilter={true}>
            <CommandInput placeholder="Search by name or email..." className="border-b" />
            <div className="max-h-72 overflow-y-scroll overflow-x-hidden">
              <CommandList>
                <CommandEmpty>No employee found.</CommandEmpty>
                <CommandGroup>
                  {availableEmployees.map((employee) => (
                    <CommandItem
                      key={employee.id}
                      value={employee.id}
                      onSelect={() => handleSelect(employee.id)}
                      className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value.includes(employee.id) ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {employee.first_name} {employee.last_name}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {employee.email}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </div>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};
