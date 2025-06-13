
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
import Register11Button from '../meetings/Register11Button';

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
    console.log('Filtering employees for manager email:', currentManagerEmail);
    
    if (userRole === 'general_manager') {
      // General Manager sees all employees
      console.log('General manager - showing all employees');
      return employees;
    } else if (userRole === 'employee_direct_manager') {
      // Direct Manager sees only employees who report to them
      const filteredEmployees = employees.filter(employee => {
        const isDirectReport = employee.manager_email === currentManagerEmail;
        console.log(`Employee ${employee.email} - manager_email: ${employee.manager_email}, matches current user: ${isDirectReport}`);
        return isDirectReport;
      });
      console.log('Direct manager - filtered employees:', filteredEmployees);
      return filteredEmployees;
    }
    
    return [];
  };

  const teamMembers = getTeamMembers();
  console.log('Final team members to display:', teamMembers);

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

  const isOverdue1on1 = (dateString: string) => {
    if (!dateString) return false;
    
    const last1on1Date = new Date(dateString);
    const currentDate = new Date();
    
    const diffTime = Math.abs(currentDate.getTime() - last1on1Date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 35; // More than 5 weeks (35 days)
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
            <TableHead>Last 1:1</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {teamMembers.map((employee) => {
            const mockLast1on1Date = generateMockLast1on1Date(employee.id);
            const isOverdue = isOverdue1on1(mockLast1on1Date);
            
            return (
              <TableRow key={employee.id} className={isOverdue ? "bg-red-50" : ""}>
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
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-gray-900">{calculateTimeSinceLast1on1(mockLast1on1Date)}</div>
                </TableCell>
                <TableCell className="text-right">
                  <Register11Button 
                    variant="default" 
                    size="sm" 
                    preSelectedEmployeeId={employee.id}
                  />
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
