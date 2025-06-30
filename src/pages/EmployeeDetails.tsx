
import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import SharedActionButtons from '../components/layout/SharedActionButtons';
import UserSwitcher from '../components/UserSwitcher';
import { useEmployees } from '../hooks/useEmployees';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import EmployeeProfileHeader from '../components/employees/EmployeeProfileHeader';
import EmployeeStatsSection from '../components/employees/EmployeeStatsSection';
import EmployeePerformanceTimeline from '../components/employees/EmployeePerformanceTimeline';
import EmployeePerformanceMetrics from '../components/employees/EmployeePerformanceMetrics';
import EmployeeTimeline from '../components/employees/EmployeeTimeline';
import EventsList from '../components/events/EventsList';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const EmployeeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { user, userRole, loading } = useAuth();
  const { data: employees, isLoading } = useEmployees();

  // Show loading while auth data is being fetched
  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading employee details...</p>
        </div>
      </div>
    );
  }

  const employee = employees?.find(emp => emp.id === id);

  if (!employee) {
    return <div>Employee not found</div>;
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Navigation Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="mr-2" />
                <Link to="/employees">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Employees
                  </Button>
                </Link>
                <span className="text-gray-400">/</span>
                <span className="text-gray-600">Employee details</span>
              </div>
            </div>

            {/* Employee Profile Header */}
            <EmployeeProfileHeader employee={employee} />

            {/* Employee Stats Section */}
            <EmployeeStatsSection />

            {/* Performance Timeline - NEW with employee ID */}
            <EmployeePerformanceTimeline employeeId={employee.id} />

            {/* Main Content Grid - Skills Assessment takes full width */}
            <div className="mt-8">
              <EmployeePerformanceMetrics />
            </div>
            
            {/* Full Width Timeline */}
            <div className="mt-6">
              <EmployeeTimeline employeeId={employee.id} />
            </div>
            
            {/* Employee Events */}
            <div className="mt-6">
              <EventsList employeeId={employee.id} />
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default EmployeeDetails;
