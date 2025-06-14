
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import RoleBasedHeader from '../components/dashboard/RoleBasedHeader';
import RoleBasedMetrics from '../components/dashboard/RoleBasedMetrics';
import PeopleMoodChart from '../components/dashboard/PeopleMoodChart';
import MyTeamTable from '../components/dashboard/MyTeamTable';
import RecentMeetings from '../components/dashboard/RecentMeetings';
import PeopleCareTable from '../components/dashboard/PeopleCareTable';
import UserSwitcher from '../components/UserSwitcher';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const Dashboard = () => {
  const { userRole, user } = useAuth();

  if (!userRole) {
    return <div>Loading...</div>;
  }

  const userName = user?.full_name || 'User';

  const shouldShowMoodChart = userRole === 'general_manager' || userRole === 'people_developer' || userRole === 'people_manager';
  const shouldShowTeamTable = userRole === 'general_manager' || userRole === 'people_manager';
  const shouldShowRecentMeetings = userRole === 'general_manager' || userRole === 'people_developer' || userRole === 'people_manager';
  const shouldShowPeopleCareTable = userRole === 'people_developer';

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
                <RoleBasedHeader userRole={userRole} userName={userName} />
              </div>
            </div>
            
            <RoleBasedMetrics userRole={userRole} />

            <div className="space-y-8 mt-8">
              {shouldShowMoodChart && shouldShowRecentMeetings ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="h-[400px]">
                    <PeopleMoodChart />
                  </div>
                  <div className="h-[400px]">
                    <RecentMeetings />
                  </div>
                </div>
              ) : (
                <>
                  {shouldShowMoodChart && (
                    <div>
                      <PeopleMoodChart />
                    </div>
                  )}
                  {shouldShowRecentMeetings && (
                    <div>
                      <RecentMeetings />
                    </div>
                  )}
                </>
              )}
              
              {shouldShowPeopleCareTable && (
                <div>
                  <PeopleCareTable userRole={userRole} />
                </div>
              )}
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {shouldShowTeamTable && (
                  <div>
                    <MyTeamTable userRole={userRole} />
                  </div>
                )}
                
                {shouldShowRecentMeetings && !shouldShowMoodChart && (
                  <div className={shouldShowTeamTable ? "" : "lg:col-span-2"}>
                    <RecentMeetings />
                  </div>
                )}
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
