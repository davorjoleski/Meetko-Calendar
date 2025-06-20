import React, { useState } from 'react';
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
import { Mail, Calendar } from 'lucide-react';
import { useEmployees } from '../../hooks/useEmployees';
import { useMeetings } from '../../hooks/useMeetings';
import { useAuth } from '../../hooks/useAuth';
import Register11Button from '../meetings/Register11Button';
import Schedule11Modal from '../meetings/Schedule11Modal';

interface MyTeamTableProps {
  userRole: string;
}

const MyTeamTable: React.FC<MyTeamTableProps> = ({ userRole }) => {
  const { data: employees, isLoading: employeesLoading, error: employeesError } = useEmployees();
  const { data: meetings, isLoading: meetingsLoading } = useMeetings();
  const { user } = useAuth();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<{ id: string; name: string } | null>(null);

  const isLoading = employeesLoading || meetingsLoading;
  const error = employeesError;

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

  // Filter employees based on manager user ID for both roles
  const getTeamMembers = () => {
    if (!employees || !user) return [];
    
    const currentManagerId = user.id;
    
    if (userRole === 'general_manager' || userRole === 'people_manager') {
      // Both General Manager and People Manager see only employees who report to them
      const filteredEmployees = employees.filter(employee => {
        const isDirectReport = employee.manager_user_id === currentManagerId;
        return isDirectReport;
      });
      return filteredEmployees;
    }
    
    return [];
  };

  const teamMembers = getTeamMembers();

  // Get the last 1:1 meeting date for a specific employee with current manager
  const getLastMeetingDate = (employeeId: string) => {
    if (!meetings || !user) return null;
    
    const currentManagerId = user.id;
    
    // Find meetings between current manager and this specific employee
    const employeeMeetings = meetings
      .filter(meeting => 
        meeting.employee_id === employeeId && 
        meeting.manager_id === currentManagerId
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return employeeMeetings.length > 0 ? employeeMeetings[0].date : null;
  };

  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const calculateTimeSinceLast1on1 = (lastMeetingDate: string | null) => {
    if (!lastMeetingDate) return 'Never';
    
    const last1on1Date = new Date(lastMeetingDate);
    const currentDate = new Date();
    
    const diffTime = Math.abs(currentDate.getTime() - last1on1Date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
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

  const isOverdue1on1 = (lastMeetingDate: string | null) => {
    if (!lastMeetingDate) return true; // Never had a meeting
    
    const last1on1Date = new Date(lastMeetingDate);
    const currentDate = new Date();
    
    const diffTime = Math.abs(currentDate.getTime() - last1on1Date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 35; // More than 5 weeks (35 days)
  };

  const handleSchedule1on1 = (employeeId: string, employeeName: string) => {
    setSelectedEmployee({ id: employeeId, name: employeeName });
    setScheduleModalOpen(true);
  };

  return (
    <>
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
              const lastMeetingDate = getLastMeetingDate(employee.id);
              const isOverdue = isOverdue1on1(lastMeetingDate);
              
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
                    <div className="text-gray-900">{calculateTimeSinceLast1on1(lastMeetingDate)}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleSchedule1on1(employee.id, `${employee.first_name} ${employee.last_name || ''}`)}
                        className="flex items-center gap-1"
                      >
                        <Calendar className="h-3 w-3" />
                        Schedule
                      </Button>
                      <Register11Button 
                        variant="default" 
                        size="sm" 
                        preSelectedEmployeeId={employee.id}
                      />
                    </div>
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

      <Schedule11Modal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
        preSelectedEmployeeId={selectedEmployee?.id || ''}
      />
    </>
  );
};

export default MyTeamTable;
