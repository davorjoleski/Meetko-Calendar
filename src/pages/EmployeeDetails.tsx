import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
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
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { data: employees, isLoading } = useEmployees();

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

  // Show loading while auth data is being fetched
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
