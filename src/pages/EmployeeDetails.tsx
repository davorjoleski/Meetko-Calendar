import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';
import { useEmployees } from '../hooks/useEmployees';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '../components/ui/button';
import EmployeeProfileHeader from '../components/employees/EmployeeProfileHeader';
import EmployeeStatsSection from '../components/employees/EmployeeStatsSection';
import EmployeePerformanceMetrics from '../components/employees/EmployeePerformanceMetrics';
import EmployeeTimeline from '../components/employees/EmployeeTimeline';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const EmployeeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { userRole } = useAuth();
  const { data: employees, isLoading } = useEmployees();

  if (!userRole) {
    return <div>Loading...</div>;
  }

  if (isLoading) {
    return <div>Loading employee details...</div>;
  }

  const employee = employees?.find(emp => emp.id === id);

  if (!employee) {
    return <div>Employee not found</div>;
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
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
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit data
                </Button>
              </div>
            </div>

            {/* Employee Profile Header */}
            <EmployeeProfileHeader employee={employee} />

            {/* Employee Stats Section - NEW */}
            <EmployeeStatsSection />

            {/* Main Content Grid - Skills Assessment takes full width */}
            <div className="mt-8">
              <EmployeePerformanceMetrics />
            </div>
            
            {/* Full Width Timeline */}
            <div className="mt-6">
              <EmployeeTimeline employeeId={employee.id} /> {/* Pass employeeId */}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default EmployeeDetails;
