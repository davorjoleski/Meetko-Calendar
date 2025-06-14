
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import RoleBasedHeader from '../components/dashboard/RoleBasedHeader';
import RoleBasedMetrics from '../components/dashboard/RoleBasedMetrics';
import UserSwitcher from '../components/UserSwitcher';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const Dashboard = () => {
  const { userRole } = useAuth();

  if (!userRole) {
    return <div>Loading...</div>;
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="flex items-center mb-6">
              <SidebarTrigger className="mr-2" />
              <div className="flex-1">
                <RoleBasedHeader userRole={userRole} />
              </div>
            </div>
            
            <RoleBasedMetrics userRole={userRole} />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
