
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Filter } from 'lucide-react';

const EmployeesTableWidget = () => {
  const employees = [
    {
      id: 1,
      name: 'Esther Howard',
      email: 'esther.howard@gmail.com',
      jobTitle: 'UI/UX Designer',
      department: 'Design',
      teamLead: 'Baki Guler',
      status: 'Present',
      statusColor: 'bg-green-500'
    },
    {
      id: 2,
      name: 'Darrell Steward',
      email: 'darrel.stewar@gmail.com',
      jobTitle: 'Front End Dev',
      department: 'Development',
      teamLead: 'Veli Dincer',
      status: 'Sick',
      statusColor: 'bg-red-500'
    },
    {
      id: 3,
      name: 'Savannah Nguyen',
      email: 'savannah@gmail.com',
      jobTitle: 'Graphic Designer',
      department: 'Design',
      teamLead: 'Senturk Yasar',
      status: 'Time Off',
      statusColor: 'bg-yellow-500'
    },
    {
      id: 4,
      name: 'Dianne Russell',
      email: 'diannerussel@gmail.com',
      jobTitle: 'UX Writer',
      department: 'Design',
      teamLead: 'Kevin Hugo',
      status: 'Present',
      statusColor: 'bg-green-500'
    }
  ];

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map(n => n.charAt(0)).join('').toUpperCase();
  };

  const getDepartmentColor = (department: string) => {
    switch (department) {
      case 'Design':
        return 'bg-blue-100 text-blue-800';
      case 'Development':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Employees
          </CardTitle>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3">
                  Employee Name ↑
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3">
                  Job Title ↑
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3">
                  Department ↑
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3">
                  Team Lead ↑
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3">
                  Status ↑
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {employees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="py-3">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-gray-200 text-gray-600 text-xs">
                          {getInitials(employee.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                        <div className="text-xs text-gray-500">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className="text-sm text-gray-900">{employee.jobTitle}</span>
                  </td>
                  <td className="py-3">
                    <Badge variant="secondary" className={getDepartmentColor(employee.department)}>
                      {employee.department}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <span className="text-sm text-gray-900">{employee.teamLead}</span>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${employee.statusColor}`} />
                      <span className="text-sm text-gray-900">{employee.status}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeesTableWidget;
