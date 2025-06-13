
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import RoleBasedHeader from '../components/dashboard/RoleBasedHeader';
import RoleBasedMetrics from '../components/dashboard/RoleBasedMetrics';
import MoodChart from '../components/dashboard/MoodChart';
import RecentMeetings from '../components/dashboard/RecentMeetings';
import MeetingCompliance from '../components/dashboard/MeetingCompliance';

const Dashboard = () => {
  const { user, userRole, loading } = useAuth();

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

  if (!user || !userRole) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h1>
          <p className="text-gray-600">You need to be authenticated to access the dashboard.</p>
        </div>
      </div>
    );
  }

  const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';

  return (
    <div className="flex h-screen bg-gray-50">
      <RoleBasedSidebar userRole={userRole} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <RoleBasedHeader userRole={userRole} userName={userName} />
          
          <RoleBasedMetrics userRole={userRole} />

          {/* Charts and Data Grid - Show different combinations based on role */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <MoodChart />
            <MeetingCompliance />
          </div>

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
