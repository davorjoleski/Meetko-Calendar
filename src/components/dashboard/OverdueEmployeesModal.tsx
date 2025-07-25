import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../ui/tooltip';
import { Calendar, X } from 'lucide-react';
import { useEmployees } from '../../hooks/useEmployees';
import { useMeetings } from '../../hooks/useMeetings';
import { useScheduledMeetings } from '../../hooks/useScheduledMeetings';
import { useAuth } from '../../hooks/useAuth';
import Register11Button from '../meetings/Register11Button';
import Schedule11Modal from '../meetings/Schedule11Modal';

interface OverdueEmployeesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const OverdueEmployeesModal: React.FC<OverdueEmployeesModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { data: employees } = useEmployees();
  const { data: meetings } = useMeetings();
  const { data: scheduledMeetings } = useScheduledMeetings();
  const { user } = useAuth();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<{ id: string; name: string } | null>(null);

  // Get scheduled meeting for a specific employee with current user
  const getScheduledMeetingForEmployee = (employeeId: string) => {
    if (!scheduledMeetings || !user) return null;
    
    const currentUserId = user.id;
    
    // Find scheduled meeting between current user and this specific employee
    const scheduledMeeting = scheduledMeetings.find(meeting => 
      meeting.employee_id === employeeId && 
      meeting.manager_id === currentUserId &&
      meeting.status === 'scheduled'
    );
    
    return scheduledMeeting || null;
  };

  // Get overdue employees with their last meeting info
  const getOverdueEmployees = () => {
    if (!employees || !meetings || !user) return [];
    
    const now = new Date();
    const effectiveUserId = user.id;
    
    // Get employees under care for people developer
    const relevantEmployees = employees.filter(employee => 
      employee.dedicated_people_developer === effectiveUserId
    );
    
    const overdueEmployees: Array<{
      employee: any;
      lastMeetingDate: Date | null;
      daysSinceLastMeeting: number;
    }> = [];
    
    relevantEmployees.forEach(employee => {
      // Find the most recent meeting for this employee with the current user
      const employeeMeetings = meetings
        .filter(meeting => 
          meeting.employee_id === employee.id && 
          meeting.manager_id === effectiveUserId
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      let daysSinceLastMeeting: number;
      let lastMeetingDate: Date | null = null;
      
      if (employeeMeetings.length === 0) {
        // No meetings ever - definitely overdue
        daysSinceLastMeeting = 999; // Use a high number for "never"
      } else {
        lastMeetingDate = new Date(employeeMeetings[0].date);
        daysSinceLastMeeting = Math.floor((now.getTime() - lastMeetingDate.getTime()) / (1000 * 60 * 60 * 24));
      }
      
      if (daysSinceLastMeeting > 40) {
        overdueEmployees.push({
          employee,
          lastMeetingDate,
          daysSinceLastMeeting
        });
      }
    });
    
    // Sort by days since last meeting (most overdue first)
    return overdueEmployees.sort((a, b) => b.daysSinceLastMeeting - a.daysSinceLastMeeting);
  };

  const overdueEmployees = getOverdueEmployees();

  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const formatLastMeetingDate = (lastMeetingDate: Date | null, daysSince: number) => {
    if (!lastMeetingDate || daysSince === 999) {
      return 'Never';
    }
    
    if (daysSince < 30) {
      return `${daysSince} ${daysSince === 1 ? 'day' : 'days'} ago`;
    } else {
      const months = Math.floor(daysSince / 30);
      const remainingDays = daysSince % 30;
      
      if (remainingDays === 0) {
        return `${months} ${months === 1 ? 'month' : 'months'} ago`;
      } else {
        return `${months} ${months === 1 ? 'month' : 'months'}, ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'} ago`;
      }
    }
  };

  const getOverdueColor = (daysSince: number) => {
    if (daysSince === 999) return 'text-red-700 bg-red-100'; // Never
    if (daysSince > 90) return 'text-red-600 bg-red-50'; // Very overdue
    if (daysSince > 60) return 'text-orange-600 bg-orange-50'; // Quite overdue
    return 'text-yellow-600 bg-yellow-50'; // Moderately overdue
  };

  const handleSchedule1on1 = (employeeId: string, employeeName: string) => {
    setSelectedEmployee({ id: employeeId, name: employeeName });
    setScheduleModalOpen(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Overdue 1:1 Meetings</DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-gray-600">
              Employees who haven't had a 1:1 meeting in more than 40 days
            </p>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            {overdueEmployees.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-gray-500">Great! No employees are overdue for 1:1 meetings.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Last 1:1</TableHead>
                    <TableHead>Days Overdue</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overdueEmployees.map(({ employee, lastMeetingDate, daysSinceLastMeeting }) => (
                    <TableRow key={employee.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-blue-500 text-white text-sm">
                              {getInitials(employee.first_name, employee.last_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-gray-900">
                              {employee.first_name} {employee.last_name || ''}
                            </div>
                            <div className="text-sm text-gray-500">{employee.email}</div>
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
                        <div className="text-gray-900">
                          {formatLastMeetingDate(lastMeetingDate, daysSinceLastMeeting)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getOverdueColor(daysSinceLastMeeting)}`}>
                          {daysSinceLastMeeting === 999 ? 'Never' : `${daysSinceLastMeeting - 40} days`}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {(() => {
                            const scheduledMeeting = getScheduledMeetingForEmployee(employee.id);
                            
                            return scheduledMeeting ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="default"
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white cursor-default flex items-center gap-1 text-xs px-2"
                                    onClick={(e) => e.preventDefault()}
                                  >
                                    <Calendar className="h-3 w-3" />
                                    Scheduled
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-xs">
                                  <div className="space-y-1">
                                    <p className="font-medium">Meeting Details:</p>
                                    <p>📅 {new Date(scheduledMeeting.scheduled_date).toLocaleDateString('en-US', {
                                      weekday: 'short',
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric'
                                    })}</p>
                                    <p>🕐 {new Date(scheduledMeeting.scheduled_date).toLocaleTimeString('en-US', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      hour12: true
                                    })}</p>
                                    {scheduledMeeting.agenda && (
                                      <p>📝 {scheduledMeeting.agenda}</p>
                                    )}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            ) : (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleSchedule1on1(employee.id, `${employee.first_name} ${employee.last_name || ''}`)}
                                    className="flex items-center gap-1 text-xs px-2"
                                  >
                                    <Calendar className="h-3 w-3" />
                                    Schedule
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <p>Click to schedule a 1:1 meeting with {employee.first_name}</p>
                                </TooltipContent>
                              </Tooltip>
                            );
                          })()}
                          <Register11Button 
                            variant="default" 
                            size="sm" 
                            preSelectedEmployeeId={employee.id}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Schedule11Modal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
        preSelectedEmployeeId={selectedEmployee?.id || ''}
      />
    </>
  );
};

export default OverdueEmployeesModal; 