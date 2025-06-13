
import React from 'react';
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
import { MoreHorizontal, Mail, Phone } from 'lucide-react';

interface EmployeeTableProps {
  searchTerm: string;
  selectedDepartment: string;
  selectedStatus: string;
}

const employeeData = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    phone: '+1 (555) 123-4567',
    position: 'Senior Developer',
    department: 'Engineering',
    status: 'active',
    avatar: null,
    hireDate: '2022-01-15',
    location: 'New York, NY'
  },
  {
    id: '2',
    name: 'Mike Chen',
    email: 'mike.chen@company.com',
    phone: '+1 (555) 234-5678',
    position: 'Product Manager',
    department: 'Product',
    status: 'active',
    avatar: null,
    hireDate: '2021-08-22',
    location: 'San Francisco, CA'
  },
  {
    id: '3',
    name: 'Emily Davis',
    email: 'emily.davis@company.com',
    phone: '+1 (555) 345-6789',
    position: 'UX Designer',
    department: 'Design',
    status: 'active',
    avatar: null,
    hireDate: '2023-03-10',
    location: 'Austin, TX'
  },
  {
    id: '4',
    name: 'John Smith',
    email: 'john.smith@company.com',
    phone: '+1 (555) 456-7890',
    position: 'Sales Manager',
    department: 'Sales',
    status: 'inactive',
    avatar: null,
    hireDate: '2020-11-05',
    location: 'Chicago, IL'
  },
  {
    id: '5',
    name: 'Lisa Brown',
    email: 'lisa.brown@company.com',
    phone: '+1 (555) 567-8901',
    position: 'HR Specialist',
    department: 'HR',
    status: 'active',
    avatar: null,
    hireDate: '2022-06-18',
    location: 'Boston, MA'
  },
];

const EmployeeTable: React.FC<EmployeeTableProps> = ({
  searchTerm,
  selectedDepartment,
  selectedStatus,
}) => {
  const filteredEmployees = employeeData.filter((employee) => {
    const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.position.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = selectedDepartment === 'all' || employee.department === selectedDepartment;
    const matchesStatus = selectedStatus === 'all' || employee.status === selectedStatus;
    
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
    }
    return <Badge variant="secondary" className="bg-red-100 text-red-800">Inactive</Badge>;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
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
            <TableHead>Contact</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Hire Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredEmployees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={employee.avatar || undefined} />
                    <AvatarFallback className="bg-blue-500 text-white text-sm">
                      {getInitials(employee.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-gray-900">{employee.name}</div>
                    <div className="text-sm text-gray-500">{employee.location}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="font-medium text-gray-900">{employee.position}</div>
              </TableCell>
              <TableCell>
                <div className="text-gray-900">{employee.department}</div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Mail className="w-3 h-3" />
                    <span>{employee.email}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="w-3 h-3" />
                    <span>{employee.phone}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {getStatusBadge(employee.status)}
              </TableCell>
              <TableCell>
                <div className="text-gray-900">{employee.hireDate}</div>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {filteredEmployees.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-gray-500">No employees found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default EmployeeTable;
