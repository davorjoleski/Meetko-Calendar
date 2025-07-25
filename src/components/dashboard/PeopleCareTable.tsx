import React, { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Calendar, Clock } from 'lucide-react';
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
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../ui/tooltip';
import { useEmployees } from '../../hooks/useEmployees';
import { useMeetings, useAllMeetings } from '../../hooks/useMeetings';
import { useScheduledMeetings } from '../../hooks/useScheduledMeetings';
import { useUsers } from '../../hooks/useUsers';
import { useAuth } from '../../hooks/useAuth';
import Register11Button from '../meetings/Register11Button';
import Schedule11Modal from '../meetings/Schedule11Modal';

interface PeopleCareTableProps {
  userRole: string;
}

type SortField = 'name' | 'lastMeetingWithMe' | 'lastMeetingWithOthers';
type SortDirection = 'asc' | 'desc' | null;

const PeopleCareTable: React.FC<PeopleCareTableProps> = ({ userRole }) => {
  const { data: employees, isLoading: employeesLoading, error: employeesError } = useEmployees();
  const { data: meetings, isLoading: meetingsLoading } = useMeetings();
  const { data: allMeetings, isLoading: allMeetingsLoading } = useAllMeetings();
  const { data: scheduledMeetings, isLoading: scheduledMeetingsLoading } = useScheduledMeetings();
  const { data: users, isLoading: usersLoading } = useUsers();
  const { user } = useAuth();
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<{ id: string; name: string } | null>(null);
  const itemsPerPage = 20;

  const isLoading = employeesLoading || meetingsLoading || allMeetingsLoading || scheduledMeetingsLoading || usersLoading;
  const error = employeesError;

  // Debug logging for scheduled meetings
  React.useEffect(() => {
    if (scheduledMeetings) {
      console.log('All scheduled meetings:', scheduledMeetings);
      console.log('Current user ID:', user?.id);
    }
  }, [scheduledMeetings, user]);

  // Get the last 1:1 meeting date for a specific employee with current user (People Developer)
  const getLastMeetingWithMe = (employeeId: string) => {
    if (!meetings || !user) return null;
    
    const currentUserId = user.id;
    
    // Find meetings between current user and this specific employee
    const employeeMeetings = meetings
      .filter(meeting => 
        meeting.employee_id === employeeId && 
        meeting.manager_id === currentUserId
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return employeeMeetings.length > 0 ? employeeMeetings[0].date : null;
  };

  // Get the last 1:1 meeting with other managers (not current user)
  const getLastMeetingWithOthers = (employeeId: string) => {
    if (!allMeetings || !users || !user) return null;
    
    const currentUserId = user.id;
    

    
    // Find meetings for this employee that were NOT conducted by current user
    const otherManagerMeetings = allMeetings
      .filter(meeting => 
        meeting.employee_id === employeeId && 
        meeting.manager_id !== currentUserId
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    

    
    if (otherManagerMeetings.length === 0) return null;
    
    const lastMeeting = otherManagerMeetings[0];
    
    // Find the manager's name from users table
    const manager = users.find(u => u.id === lastMeeting.manager_id);
    const managerName = manager?.full_name || manager?.email || 'Unknown Manager';
    

    
    return {
      date: lastMeeting.date,
      managerName: managerName
    };
  };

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
    
    // Debug logging
    if (scheduledMeeting) {
      console.log('Found scheduled meeting for employee:', employeeId, scheduledMeeting);
    }
    
    return scheduledMeeting || null;
  };

  // Filter employees based on People Developer role using dedicated_people_developer field
  const getPeopleUnderCare = () => {
    if (!employees || !user) return [];
    
    const currentPeopleDevId = user.id;
    
    if (userRole === 'people_developer') {
      // People Developer sees employees who have them assigned as dedicated_people_developer
      const filteredEmployees = employees.filter(employee => {
        const isUnderCare = employee.dedicated_people_developer === currentPeopleDevId;
        return isUnderCare;
      });
      return filteredEmployees;
    }
    
    return [];
  };

  const peopleUnderCare = getPeopleUnderCare();

  // Sort functionality
  const sortedPeopleUnderCare = useMemo(() => {
    if (!sortField || !sortDirection) return peopleUnderCare;

    return [...peopleUnderCare].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'name':
          aValue = `${a.first_name} ${a.last_name || ''}`.toLowerCase();
          bValue = `${b.first_name} ${b.last_name || ''}`.toLowerCase();
          break;
        case 'lastMeetingWithMe':
          const aLastMeeting = getLastMeetingWithMe(a.id);
          const bLastMeeting = getLastMeetingWithMe(b.id);
          aValue = aLastMeeting ? new Date(aLastMeeting).getTime() : 0;
          bValue = bLastMeeting ? new Date(bLastMeeting).getTime() : 0;
          break;
        case 'lastMeetingWithOthers':
          const aLastMeetingWithOthers = getLastMeetingWithOthers(a.id);
          const bLastMeetingWithOthers = getLastMeetingWithOthers(b.id);
          aValue = aLastMeetingWithOthers ? new Date(aLastMeetingWithOthers.date).getTime() : 0;
          bValue = bLastMeetingWithOthers ? new Date(bLastMeetingWithOthers.date).getTime() : 0;
          break;
        default:
          return 0;
      }

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
  }, [peopleUnderCare, sortField, sortDirection, meetings, allMeetings, user, users]);

  // Pagination logic
  const totalPages = Math.ceil(sortedPeopleUnderCare.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageData = sortedPeopleUnderCare.slice(startIndex, endIndex);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Cycle through: asc -> desc -> null
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortField(null);
        setSortDirection(null);
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    // Reset to first page when sorting changes
    setCurrentPage(1);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4" />;
    }
    if (sortDirection === 'asc') {
      return <ArrowUp className="h-4 w-4" />;
    }
    return <ArrowDown className="h-4 w-4" />;
  };

  // Helper functions for initials, date formatting, etc.
  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const calculateTimeSinceLast1on1 = (dateString: string | null) => {
    if (!dateString) return 'Never';
    
    const last1on1Date = new Date(dateString);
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

  const isOverdue1on1 = (dateString: string | null) => {
    if (!dateString) return true; // Never had a meeting - definitely overdue
    
    const last1on1Date = new Date(dateString);
    const currentDate = new Date();
    
    const diffTime = Math.abs(currentDate.getTime() - last1on1Date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 40; // More than 40 days
  };

  const handleSchedule1on1 = (employeeId: string, employeeName: string) => {
    setSelectedEmployee({ id: employeeId, name: employeeName });
    setScheduleModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">People that I care for</h3>
        </div>
        <div className="p-8 text-center">
          <p className="text-gray-500">Loading people...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">People that I care for</h3>
        </div>
        <div className="p-8 text-center">
          <p className="text-red-500">Error loading people: {error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            People that I care for ({peopleUnderCare.length})
          </h3>
          {totalPages > 1 && (
            <div className="text-sm text-gray-500">
              Showing {startIndex + 1} to {Math.min(endIndex, sortedPeopleUnderCare.length)} of {sortedPeopleUnderCare.length} people
            </div>
          )}
        </div>
      </div>
      
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button 
                variant="ghost" 
                className="h-auto p-0 font-medium text-muted-foreground hover:text-foreground"
                onClick={() => handleSort('name')}
              >
                Employee
                {getSortIcon('name')}
              </Button>
            </TableHead>
            <TableHead>
              <Button 
                variant="ghost" 
                className="h-auto p-0 font-medium text-muted-foreground hover:text-foreground"
                onClick={() => handleSort('lastMeetingWithMe')}
              >
                Last 1:1 with me
                {getSortIcon('lastMeetingWithMe')}
              </Button>
            </TableHead>
            <TableHead>
              <Button 
                variant="ghost" 
                className="h-auto p-0 font-medium text-muted-foreground hover:text-foreground"
                onClick={() => handleSort('lastMeetingWithOthers')}
              >
                Last 1:1 with others
                {getSortIcon('lastMeetingWithOthers')}
              </Button>
            </TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {currentPageData.length > 0 ? (
            currentPageData.map((employee) => {
              const lastMeetingWithMe = getLastMeetingWithMe(employee.id);
              const lastMeetingWithOthers = getLastMeetingWithOthers(employee.id);
              const isOverdue = isOverdue1on1(lastMeetingWithMe);
              const scheduledMeeting = getScheduledMeetingForEmployee(employee.id);
              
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
                    <div className="text-gray-900">{calculateTimeSinceLast1on1(lastMeetingWithMe)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">
                      {lastMeetingWithOthers ? (
                        <>
                          <div>{calculateTimeSinceLast1on1(lastMeetingWithOthers.date)}</div>
                          <div className="text-sm text-gray-500">with {lastMeetingWithOthers.managerName}</div>
                        </>
                      ) : (
                        <div className="text-gray-400">No meetings with others</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                                              {scheduledMeeting ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="default"
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white cursor-default"
                                onClick={(e) => e.preventDefault()}
                              >
                                <Calendar className="mr-1 h-3 w-3" />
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
                                variant="secondary"
                                size="sm"
                                onClick={() => handleSchedule1on1(employee.id, `${employee.first_name} ${employee.last_name || ''}`)}
                              >
                                Schedule 1:1
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <p>Click to schedule a 1:1 meeting with {employee.first_name}</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      <Register11Button
                        variant="default"
                        size="sm"
                        preSelectedEmployeeId={employee.id}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-8">
                <div className="text-gray-500">
                  <p className="mb-2">No people under your care found.</p>
                  <p className="text-sm">
                    Debug info: Role: {userRole}, User email: {user?.email || 'N/A'}, 
                    Total employees: {employees?.length || 0}
                  </p>
                  <p className="text-sm mt-2">
                    Expected role: "people_developer" | Actual role: "{userRole}"
                  </p>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Legend */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center text-sm text-gray-600">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-50 border border-red-100 rounded mr-2"></div>
            <span>Overdue: More than 40 days since last 1:1 meeting</span>
          </div>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="p-4 border-t border-gray-200">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
                        }}
                        isActive={currentPage === page}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                } else if (
                  page === currentPage - 2 ||
                  page === currentPage + 2
                ) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }
                return null;
              })}
              
              <PaginationItem>
                <PaginationNext 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      <Schedule11Modal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
        preSelectedEmployeeId={selectedEmployee?.id || ''}
      />
    </div>
  );
};

export default PeopleCareTable;
