
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { User, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';

const RoleSwitcher = () => {
  const { userRole, switchRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const roles = [
    { value: 'general_manager', label: 'General Manager' },
    { value: 'people_success_manager', label: 'People Success Manager' },
    { value: 'employee_direct_manager', label: 'Employee Direct Manager' },
    { value: 'employee', label: 'Employee' },
  ];

  const currentRole = roles.find(role => role.value === userRole);

  return (
    <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="flex items-center justify-between w-full p-3 text-left hover:bg-gray-50"
          >
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">
                {currentRole?.label || 'Switch Role'}
              </span>
            </div>
            {isOpen ? (
              <ChevronUp className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-3 pt-0">
          <Select value={userRole || ''} onValueChange={switchRole}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default RoleSwitcher;
