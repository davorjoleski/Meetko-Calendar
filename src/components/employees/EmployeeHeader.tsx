
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Search, Bell } from 'lucide-react';
import { Input } from '../ui/input';

interface Employee {
  id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  position: string | null;
  department: string | null;
}

interface EmployeeHeaderProps {
  employee: Employee;
}

const EmployeeHeader: React.FC<EmployeeHeaderProps> = ({ employee }) => {
  const getInitials = (firstName: string, lastName?: string | null) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  return (
    <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-6">
      {/* Left side - Employee info */}
      <div className="flex items-center space-x-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={undefined} />
          <AvatarFallback className="bg-blue-500 text-white text-lg">
            {getInitials(employee.first_name, employee.last_name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {employee.first_name} {employee.last_name || ''}
          </h1>
          <p className="text-sm text-gray-500">{employee.position || 'No position'}</p>
        </div>
      </div>

      {/* Right side - Search, notifications, and user info */}
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search something..."
            className="pl-10 w-64"
          />
        </div>
        
        <Button variant="ghost" size="icon">
          <Bell className="w-5 h-5 text-gray-600" />
        </Button>

        <div className="w-px h-6 bg-gray-300" />

        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={undefined} />
            <AvatarFallback className="bg-blue-500 text-white text-sm">
              EH
            </AvatarFallback>
          </Avatar>
          <div className="text-sm">
            <div className="font-medium text-gray-900">Esther Howard</div>
            <div className="text-gray-500">UI/UX Designer</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeHeader;
