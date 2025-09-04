import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { useEmployees } from '../../hooks/useEmployees';
import { useEmployeeMeetingCounts } from '../../hooks/useEmployeeMeetingCounts';
import RegisterEventButton from '../meetings/RegisterEventButton';
import AddEventButton from '../events/AddEventButton';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { Button } from '../ui/button';

interface EmployeeTableProps {
  searchTerm: string;
  selectedDepartment: string;
}

type SortField = 'name' | 'position' | 'department' | 'tenure' | 'meetings';
type SortDirection = 'asc' | 'desc' | null;

const EmployeeTable: React.FC<EmployeeTableProps> = ({
  searchTerm,
  selectedDepartment,
}) => {
  const navigate = useNavigate();
  const { data: employees, isLoading, error } = useEmployees();
  const { data: meetingCounts, isLoading: meetingCountsLoading } = useEmployeeMeetingCounts();
  
  // Sorting state
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Cycle through: asc -> desc -> null
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortField(null);
        setSortDirection(null);
      } else {
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ChevronsUpDown className="w-3 h-3 text-gray-400" />;
    }
    if (sortDirection === 'asc') {
      return <ChevronUp className="w-3 h-3 text-gray-700" />;
    }
    if (sortDirection === 'desc') {
      return <ChevronDown className="w-3 h-3 text-gray-700" />;
    }
    return <ChevronsUpDown className="w-3 h-3 text-gray-400" />;
  };

  // Mock data for last 1:1 meetings
  const generateMockLast1on1Date = (employeeId: string) => {
    // Generate a pseudo-random date within the last 6 months based on employee ID
    const hash = employeeId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);

    const daysAgo = Math.abs(hash % 180) + 1; // 1-180 days ago
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Loading...</h3>
        </div>
        <div className="p-8 text-center">
          <p className="text-gray-500">Loading employees...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Error</h3>
        </div>
        <div className="p-8 text-center">
          <p className="text-red-500">Error loading employees: {error.message}</p>
        </div>
      </div>
    );
  }

  // Filter and sort employees
  const filteredAndSortedEmployees = useMemo(() => {
    if (!employees) return [];

    // First apply filters
    const filtered = employees.filter((employee) => {
      const fullName = `${employee.first_name} ${employee.last_name || ''}`.trim();
      const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (employee.email && employee.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (employee.position && employee.position.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesDepartment = selectedDepartment === 'all' || employee.department === selectedDepartment;

      return matchesSearch && matchesDepartment;
    });

    // Then apply sorting if a sort field is selected
    if (!sortField || !sortDirection) {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'name':
          aValue = `${a.first_name} ${a.last_name || ''}`.trim().toLowerCase();
          bValue = `${b.first_name} ${b.last_name || ''}`.trim().toLowerCase();
          break;
        case 'position':
          aValue = (a.position || '').toLowerCase();
          bValue = (b.position || '').toLowerCase();
          break;
        case 'department':
          aValue = (a.department || '').toLowerCase();
          bValue = (b.department || '').toLowerCase();
          break;
        case 'tenure':
          // Calculate tenure in days for sorting
          const aHireDate = a.hire_date ? new Date(a.hire_date).getTime() : 0;
          const bHireDate = b.hire_date ? new Date(b.hire_date).getTime() : 0;
          aValue = aHireDate;
          bValue = bHireDate;
          break;
        case 'meetings':
          aValue = meetingCounts?.[a.id] || 0;
          bValue = meetingCounts?.[b.id] || 0;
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
  }, [employees, searchTerm, selectedDepartment, sortField, sortDirection, meetingCounts]);

  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const calculateTenure = (hireDateString: string) => {
    if (!hireDateString) return 'N/A';

    const hireDate = new Date(hireDateString);
    const currentDate = new Date();

    let years = currentDate.getFullYear() - hireDate.getFullYear();
    let months = currentDate.getMonth() - hireDate.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years === 0) {
      return `${months} ${months === 1 ? 'month' : 'months'}`;
    } else if (months === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'}`;
    } else {
      return `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${months === 1 ? 'month' : 'months'}`;
    }
  };

  const calculateTimeSinceLast1on1 = (dateString: string) => {
    if (!dateString) return 'N/A';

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



  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900">
              Team Members ({filteredAndSortedEmployees.length})
            </h3>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="text-xs">
              <TableHead className="text-xs font-medium p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1 text-xs font-medium hover:bg-gray-100 flex items-center space-x-1"
                  onClick={() => handleSort('name')}
                >
                  <span>Employee</span>
                  {getSortIcon('name')}
                </Button>
              </TableHead>
              <TableHead className="text-xs font-medium p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1 text-xs font-medium hover:bg-gray-100 flex items-center space-x-1"
                  onClick={() => handleSort('position')}
                >
                  <span>Position</span>
                  {getSortIcon('position')}
                </Button>
              </TableHead>
              <TableHead className="text-xs font-medium p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1 text-xs font-medium hover:bg-gray-100 flex items-center space-x-1"
                  onClick={() => handleSort('department')}
                >
                  <span>Department</span>
                  {getSortIcon('department')}
                </Button>
              </TableHead>
              <TableHead className="text-xs font-medium p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1 text-xs font-medium hover:bg-gray-100 flex items-center space-x-1"
                  onClick={() => handleSort('tenure')}
                >
                  <span>Tenure</span>
                  {getSortIcon('tenure')}
                </Button>
              </TableHead>
              <TableHead className="text-xs font-medium p-2">Last 1:1</TableHead>
              <TableHead className="text-xs font-medium text-center p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1 text-xs font-medium hover:bg-gray-100 flex items-center space-x-1 mx-auto"
                  onClick={() => handleSort('meetings')}
                >
                  <span>My Meetings</span>
                  {getSortIcon('meetings')}
                </Button>
              </TableHead>
              <TableHead className="text-xs font-medium text-right p-2">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedEmployees.map((employee) => {
              const mockLast1on1Date = generateMockLast1on1Date(employee.id);
              const meetingCount = meetingCounts?.[employee.id] || 0;

              return (
                <TableRow
                  key={employee.id}
                  className="hover:bg-gray-50 cursor-pointer text-sm"
                  onClick={() => navigate(`/employees/${employee.id}`)}
                >
                  <TableCell className="py-2">
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={undefined} />
                        <AvatarFallback className="bg-blue-500 text-white text-xs">
                          {getInitials(employee.first_name, employee.last_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-gray-900 hover:text-blue-600 transition-colors text-sm">
                          {employee.first_name} {employee.last_name || ''}
                        </div>
                        <div className="text-xs text-gray-500">{employee.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-2">
                    <div className="text-sm text-gray-900">{employee.position || 'N/A'}</div>
                  </TableCell>
                  <TableCell className="py-2">
                    <div className="text-sm text-gray-900">{employee.department || 'N/A'}</div>
                  </TableCell>
                  <TableCell className="py-2">
                    <div className="text-sm text-gray-900">{calculateTenure(employee.hire_date)}</div>
                  </TableCell>
                  <TableCell className="py-2">
                    <div className="text-sm text-gray-900">{calculateTimeSinceLast1on1(mockLast1on1Date)}</div>
                  </TableCell>
                  <TableCell className="py-2 text-center">
                    <div className="flex items-center justify-center">
                      {meetingCountsLoading ? (
                        <div className="w-4 h-4 border border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-medium text-blue-600 bg-blue-100 rounded-full">
                          {meetingCount}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-end gap-1">
                      <AddEventButton
                        variant="outline"
                        size="sm"
                        preSelectedEmployeeId={employee.id}
                      />
                      <RegisterEventButton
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

        {filteredAndSortedEmployees.length === 0 && (
          <div className="p-6 text-center">
            <p className="text-sm text-gray-500">No employees found matching your criteria.</p>
          </div>
        )}
      </div>


    </>
  );
};

export default EmployeeTable;
