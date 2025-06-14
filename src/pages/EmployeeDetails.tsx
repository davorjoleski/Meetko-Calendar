
import React from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';
import EmployeeHeader from '../components/employees/EmployeeHeader';
import TodayProjectTask from '../components/employees/TodayProjectTask';
import OnlineAttendance from '../components/employees/OnlineAttendance';
import EmployeesTable from '../components/employees/EmployeesTableWidget';
import WorkReport from '../components/employees/WorkReport';
import { useEmployees } from '../hooks/useEmployees';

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
          {/* Employee Header */}
          <EmployeeHeader employee={employee} />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            {/* Left Column - Today Project Task */}
            <div className="lg:col-span-2">
              <TodayProjectTask />
            </div>

            {/* Right Column - Online Attendance */}
            <div>
              <OnlineAttendance />
            </div>
          </div>

          {/* Bottom Section - Employees Table and Work Report */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <EmployeesTable />
            <WorkReport />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetails;
