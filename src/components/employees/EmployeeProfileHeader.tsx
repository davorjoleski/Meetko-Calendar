
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Mail, User, MapPin, Briefcase, UserCheck } from 'lucide-react';
import { useUser } from '../../hooks/useUser';

interface Employee {
  id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  position: string | null;
  department: string | null;
  country: string | null;
  status: string | null;
  dedicated_people_developer: string | null;
}

interface EmployeeProfileHeaderProps {
  employee: Employee;
}

const EmployeeProfileHeader: React.FC<EmployeeProfileHeaderProps> = ({ employee }) => {
  const { data: peopleDevUser, isLoading: isLoadingPeopleDevUser } = useUser(employee.dedicated_people_developer);

  const getInitials = (firstName: string, lastName?: string | null) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-8">
      <div className="flex items-start space-x-6">
        {/* Avatar */}
        <Avatar className="h-24 w-24">
          <AvatarImage src={undefined} />
          <AvatarFallback className="bg-blue-500 text-white text-2xl">
            {getInitials(employee.first_name, employee.last_name)}
          </AvatarFallback>
        </Avatar>

        {/* Employee Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {employee.first_name} {employee.last_name || ''}
              </h1>
              <div className="flex items-center space-x-4 mb-4">
                <Badge variant="secondary" className={getStatusColor(employee.status)}>
                  {employee.status || 'Active'}
                </Badge>
                <span className="text-sm text-gray-500">
                  Added on 21-Dec-2024
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1"># EMP-3728</div>
              <Button variant="outline" size="sm">
                <Mail className="w-4 h-4 mr-2" />
                Send email
              </Button>
            </div>
          </div>

          {/* Employee Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Direct Manager</div>
                <div className="font-medium text-gray-900">Igor Ginoski</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Job role</div>
                <div className="font-medium text-gray-900">{employee.position || 'Marketing Manager'}</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">People Developer</div>
                <div className="font-medium text-gray-900">
                  {isLoadingPeopleDevUser ? (
                    'Loading...'
                  ) : peopleDevUser ? (
                    peopleDevUser.full_name || 'No name available'
                  ) : (
                    'Not assigned'
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Workplace</div>
                <div className="font-medium text-gray-900">Onsite</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfileHeader;
