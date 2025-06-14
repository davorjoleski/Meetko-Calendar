import React, { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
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
import { useEmployees } from '../../hooks/useEmployees';
import { useAuth } from '../../hooks/useAuth';
import Register11Button from '../meetings/Register11Button';

interface PeopleCareTableProps {
  userRole: string;
}

type SortField = 'name' | 'lastMeetingWithMe' | 'lastMeetingWithOthers';
type SortDirection = 'asc' | 'desc' | null;

const PeopleCareTable: React.FC<PeopleCareTableProps> = ({ userRole }) => {
  const { data: employees, isLoading, error } = useEmployees();
  const { user } = useAuth();
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Mock data for last 1:1 meetings with current user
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

  // Mock data for last 1:1 meetings with other managers
  const generateMockLast1on1WithOthers = (employeeId: string) => {
    const hash = employeeId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const daysAgo = Math.abs((hash * 2) % 200) + 1;
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    
    // Mock manager names
    const mockManagers = [
      'Igor Ginoski',
      'Marija Vasileska', 
      'Darko Cvetkovski',
      'Borche Ilioski'
    ];
    
    const managerIndex = Math.abs(hash) % mockManagers.length;
    
    return {
      date: date.toISOString().split('T')[0],
      managerName: mockManagers[managerIndex]
    };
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
          aValue = new Date(generateMockLast1on1Date(a.id)).getTime();
          bValue = new Date(generateMockLast1on1Date(b.id)).getTime();
          break;
        case 'lastMeetingWithOthers':
          aValue = new Date(generateMockLast1on1WithOthers(a.id).date).getTime();
          bValue = new Date(generateMockLast1on1WithOthers(b.id).date).getTime();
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
  }, [peopleUnderCare, sortField, sortDirection]);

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
              const mockLast1on1Date = generateMockLast1on1Date(employee.id);
              const mockLast1on1WithOthers = generateMockLast1on1WithOthers(employee.id);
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
                  <TableCell>
                    <div className="text-gray-900">
                      <div>{calculateTimeSinceLast1on1(mockLast1on1WithOthers.date)}</div>
                      <div className="text-sm text-gray-500">with {mockLast1on1WithOthers.managerName}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          // Placeholder for schedule logic, can be handled in future
                          console.log('Schedule 1:1 clicked for', employee.id);
                        }}
                      >
                        Schedule 1:1
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => {
                          // Open the 1:1 modal (replace with actual logic if needed)
                          // We'll use Register11Button's opening logic by forwarding the click to open the internal modal
                          // Or replace Register11Button below with a custom modal open logic if needed in the future
                          document.getElementById(`register11-modal-${employee.id}`)?.click();
                        }}
                      >
                        1:1
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Placeholder for event logic
                          console.log('Event button clicked');
                        }}
                      >
                        Event
                      </Button>
                      {/* Hidden trigger for Register11Button modal for "1:1" click */}
                      <span style={{ display: "none" }}>
                        <Register11Button
                          variant="default"
                          size="sm"
                          preSelectedEmployeeId={employee.id}
                          className=""
                          // This hidden button can be triggered by a programmatic click
                          // Assign an id to be triggered by "1:1" above
                          // All state logic handled internally
                          id={`register11-modal-${employee.id}`}
                        />
                      </span>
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
    </div>
  );
};

export default PeopleCareTable;
