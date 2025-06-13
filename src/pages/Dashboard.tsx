
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import RoleBasedHeader from '../components/dashboard/RoleBasedHeader';
import RoleBasedMetrics from '../components/dashboard/RoleBasedMetrics';
import MoodChart from '../components/dashboard/MoodChart';
import PeopleMoodChart from '../components/dashboard/PeopleMoodChart';
import RecentMeetings from '../components/dashboard/RecentMeetings';
import MeetingCompliance from '../components/dashboard/MeetingCompliance';
import MyTeamTable from '../components/dashboard/MyTeamTable';
import PeopleCareTable from '../components/dashboard/PeopleCareTable';
import UserSwitcher from '../components/UserSwitcher';

const Dashboard = () => {
  const { user, userRole, loading } = useAuth();

  console.log('Dashboard - Current user:', user);
  console.log('Dashboard - Current userRole:', userRole);
  console.log('Dashboard - User role type:', typeof userRole);

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!userRole || !user) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Select a User</h1>
          <p className="text-gray-600">Use the user switcher to select a user.</p>
          <UserSwitcher />
        </div>
      </div>
    );
  }

  const userName = user?.full_name || user?.email?.split('@')[0] || 'User';

  // Check if user role should see team mood chart (General Manager and People Manager)
  const shouldShowMoodChart = userRole === 'general_manager' || userRole === 'people_manager';
  
  // Check if user role should see people mood chart (People Developer)
  const shouldShowPeopleMoodChart = userRole === 'people_developer';
  
  // Check if user role should see meeting compliance (only General Manager)
  const shouldShowMeetingCompliance = userRole === 'general_manager';

  // Check if user role should see team table (General Manager and People Manager)
  const shouldShowTeamTable = userRole === 'general_manager' || userRole === 'people_manager';

  // Check if user role should see people care table (People Developer)
  const shouldShowPeopleCareTable = userRole === 'people_developer';

  return (
    <div className="flex h-screen bg-gray-50">
      <UserSwitcher />
      <RoleBasedSidebar userRole={userRole} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <RoleBasedHeader userRole={userRole} userName={userName} />
          
          <RoleBasedMetrics userRole={userRole} />

          {/* Charts and Data Grid - Show different combinations based on role */}
          {(shouldShowMoodChart || shouldShowPeopleMoodChart || shouldShowMeetingCompliance) && (
            <div className={`grid gap-8 mb-8 ${(shouldShowMoodChart && shouldShowMeetingCompliance) || (shouldShowPeopleMoodChart && shouldShowMeetingCompliance) ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
              {shouldShowMoodChart && <MoodChart />}
              {shouldShowPeopleMoodChart && <PeopleMoodChart />}
              {shouldShowMeetingCompliance && <MeetingCompliance />}
            </div>
          )}

          {/* Team Table - Show for General Manager and People Manager */}
          {shouldShowTeamTable && (
            <div className="mb-8">
              <MyTeamTable userRole={userRole} />
            </div>
          )}

          {/* People Care Table - Show for People Developer */}
          {shouldShowPeopleCareTable && (
            <div className="mb-8">
              <PeopleCareTable userRole={userRole} />
            </div>
          )}

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
            <RecentMeetings />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
