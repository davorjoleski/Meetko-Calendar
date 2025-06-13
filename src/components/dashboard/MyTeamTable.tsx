
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Mail } from 'lucide-react';
import { useEmployees } from '../../hooks/useEmployees';
import { useAuth } from '../../hooks/useAuth';

interface MyTeamTableProps {
  userRole: string;
}

const MyTeamTable: React.FC<MyTeamTableProps> = ({ userRole }) => {
  const { data: employees, isLoading, error } = useEmployees();
  const { user } = useAuth();

  console.log('MyTeamTable - employees data:', employees);
  console.log('MyTeamTable - userRole:', userRole);
  console.log('MyTeamTable - current user:', user);

  // Mock data for last 1:1 meetings
  const generateMockLast1on1Date = (employeeId: string) => {
    const hash = employeeId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const daysAgo = Math.abs(hash % 180) + 1;
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">My Team</h3>
        </div>
        <div className="p-8 text-center">
          <p className="text-gray-500">Loading team members...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">My Team</h3>
        </div>
        <div className="p-8 text-center">
          <p className="text-red-500">Error loading team members: {error.message}</p>
        </div>
      </div>
    );
  }

  // Filter employees based on role and current manager
  const getTeamMembers = () => {
    if (!employees || !user) return [];
    
    const currentManagerEmail = user.email;
    
    if (userRole === 'general_manager') {
      // General Manager sees all employees
      return employees;
    } else if (userRole === 'employee_direct_manager') {
      // Direct Manager sees only employees who report to them
      return employees.filter(employee => employee.manager_email === currentManagerEmail);
    }
    
    return [];
  };

  const teamMembers = getTeamMembers();

  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const calculateTimeSinceLast1on1 = (dateString: string) => {
    if (!dateString) return 'N/A';
    
    const last1on1Date = new Date(dateString);
    const currentDate = new Date();
    
    const diffTime = Math.abs(currentDate.getTime() - last1on1Date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    } else {
      const months = Math.floor(diffDays / 30);
      const remainingDays = diffDays % 30;
      
      if (remainingDays === 0) {
        return `${months} ${months === 1 ? 'month' : 'months'} ago`;
      } else {
        return `${months} ${months === 1 ? 'month' : 'months'}, ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'} ago`;
      }
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            My Team ({teamMembers.length})
          </h3>
        </div>
      </div>
      
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Position</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Last 1:1</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {teamMembers.map((employee) => {
            const mockLast1on1Date = generateMockLast1on1Date(employee.id);
            
            return (
              <TableRow key={employee.id}>
                <TableCell>
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={undefined} />
                      <AvatarFallback className="bg-blue-500 text-white text-sm">
                        {getInitials(employee.first_name, employee.last_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-gray-900">
                        {employee.first_name} {employee.last_name || ''}
                      </div>
                      <div className="text-sm text-gray-500">
                        {employee.city && employee.country ? `${employee.city}, ${employee.country}` : 'Location not specified'}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900">{employee.position || 'N/A'}</div>
                </TableCell>
                <TableCell>
                  <div className="text-gray-900">{employee.department || 'N/A'}</div>
                </TableCell>
                <TableCell>
                  {employee.email && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Mail className="w-3 h-3" />
                      <span>{employee.email}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="text-gray-900">{calculateTimeSinceLast1on1(mockLast1on1Date)}</div>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="default" size="sm">
                    Record 1:1
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {teamMembers.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-gray-500">No team members found.</p>
        </div>
      )}
    </div>
  );
};

export default MyTeamTable;
