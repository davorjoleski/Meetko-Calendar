import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import EmployeeTable from '../components/employees/EmployeeTable';
import EmployeeFilters from '../components/employees/EmployeeFilters';
import UserSwitcher from '../components/UserSwitcher';
import { Input } from '../components/ui/input';
import { Search } from 'lucide-react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const Employees = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  // Redirect to login if no user and data has loaded, but give time for auto-login in development
  useEffect(() => {
    if (!loading && !user) {
      const isDevelopment = import.meta.env.DEV || process.env.NODE_ENV === 'development';
      const delay = isDevelopment ? 5000 : 500;
      const timer = setTimeout(() => {
        navigate('/login');
      }, delay);
      
      return () => clearTimeout(timer);
    }
  }, [loading, user, navigate]);

  // Show loading while data is being fetched
  if (loading || (!user && !loading)) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {(import.meta.env.DEV || process.env.NODE_ENV === 'development')
              ? 'Development Mode: Auto-logging in as dimitar.siljanovski@intertec.io...' 
              : 'Loading...'
            }
          </p>
        </div>
      </div>
    );
  }

  // Don't render anything if redirecting to login
  if (!user) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="mr-2" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">Employees</h1>
                  <p className="text-gray-600">Manage your team members and their information</p>
                </div>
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
                  onDepartmentChange={setSelectedDepartment}
                />
              </div>
            </div>

            {/* Employee Table */}
            <EmployeeTable
              searchTerm={searchTerm}
              selectedDepartment={selectedDepartment}
            />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Employees;
