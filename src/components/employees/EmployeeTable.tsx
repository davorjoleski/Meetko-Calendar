import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Calendar } from 'lucide-react';
import { useEmployees } from '../../hooks/useEmployees';
import Register11Button from '../meetings/Register11Button';
import Schedule11Modal from '../meetings/Schedule11Modal';

interface EmployeeTableProps {
  searchTerm: string;
  selectedDepartment: string;
}

const EmployeeTable: React.FC<EmployeeTableProps> = ({
  searchTerm,
  selectedDepartment,
}) => {
  const navigate = useNavigate();
  const { data: employees, isLoading, error } = useEmployees();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<{ id: string; name: string } | null>(null);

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

  const filteredEmployees = (employees || []).filter((employee) => {
    const fullName = `${employee.first_name} ${employee.last_name || ''}`.trim();
    const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (employee.email && employee.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (employee.position && employee.position.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesDepartment = selectedDepartment === 'all' || employee.department === selectedDepartment;
    
    return matchesSearch && matchesDepartment;
  });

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

  const handleEmployeeClick = (employeeId: string) => {
    navigate(`/employees/${employeeId}`);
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
              Team Members ({filteredEmployees.length})
            </h3>
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Tenure</TableHead>
              <TableHead>Last 1:1</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((employee) => {
              const mockLast1on1Date = generateMockLast1on1Date(employee.id);
              
              return (
                <TableRow 
                  key={employee.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleEmployeeClick(employee.id)}
                >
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
                    <div className="font-medium text-gray-900">{employee.position || 'N/A'}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">{employee.department || 'N/A'}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">{calculateTenure(employee.hire_date)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">{calculateTimeSinceLast1on1(mockLast1on1Date)}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-end gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSchedule1on1(employee.id, `${employee.first_name} ${employee.last_name || ''}`)}
                        className="flex items-center gap-1 text-xs px-2"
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

        {filteredEmployees.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-gray-500">No employees found matching your criteria.</p>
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

export default EmployeeTable;
