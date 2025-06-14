
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';
import { useEmployees } from '../hooks/useEmployees';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '../components/ui/button';
import EmployeeProfileHeader from '../components/employees/EmployeeProfileHeader';
import EmployeePerformanceMetrics from '../components/employees/EmployeePerformanceMetrics';
import EmployeeTimeline from '../components/employees/EmployeeTimeline';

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
    <div className="flex h-screen bg-gray-50">
      <UserSwitcher />
      <RoleBasedSidebar userRole={userRole} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Navigation Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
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

          {/* Main Content Grid - Skills Assessment takes full width */}
          <div className="mt-8">
            <EmployeePerformanceMetrics />
          </div>
          
          {/* Full Width Timeline */}
          <div className="mt-6">
            <EmployeeTimeline />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetails;
