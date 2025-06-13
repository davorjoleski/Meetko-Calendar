
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import EmployeeTable from '../components/employees/EmployeeTable';
import EmployeeFilters from '../components/employees/EmployeeFilters';
import RoleSwitcher from '../components/RoleSwitcher';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Plus, Download } from 'lucide-react';

const Employees = () => {
  const { userRole } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  if (!userRole) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <RoleSwitcher />
      <RoleBasedSidebar userRole={userRole} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Employees</h1>
              <p className="text-gray-600">Manage your team members and their information</p>
            </div>
            <div className="flex space-x-3">
              <Button variant="outline" className="flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </Button>
              <Button className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Add Employee</span>
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <EmployeeFilters
                selectedDepartment={selectedDepartment}
                selectedStatus={selectedStatus}
                onDepartmentChange={setSelectedDepartment}
                onStatusChange={setSelectedStatus}
              />
            </div>
          </div>

          {/* Employee Table */}
          <EmployeeTable
            searchTerm={searchTerm}
            selectedDepartment={selectedDepartment}
            selectedStatus={selectedStatus}
          />
        </div>
      </div>
    </div>
  );
};

export default Employees;
