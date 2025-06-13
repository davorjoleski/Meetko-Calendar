
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { User } from 'lucide-react';

const RoleSwitcher = () => {
  const { userRole, switchRole } = useAuth();

  const roles = [
    { value: 'general_manager', label: 'General Manager' },
    { value: 'people_success_manager', label: 'People Success Manager' },
    { value: 'employee_direct_manager', label: 'Employee Direct Manager' },
    { value: 'employee', label: 'Employee' },
  ];

  return (
    <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg p-3 shadow-lg">
      <div className="flex items-center space-x-2 mb-2">
        <User className="w-4 h-4 text-gray-600" />
        <span className="text-sm font-medium text-gray-700">Switch Role</span>
      </div>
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
    </div>
  );
};

export default RoleSwitcher;
