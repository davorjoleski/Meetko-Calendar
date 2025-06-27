import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import SharedActionButtons from '../components/layout/SharedActionButtons';
import UserSwitcher from '../components/UserSwitcher';
import RoleBasedHeader from '../components/dashboard/RoleBasedHeader';
import RoleBasedMetrics from '../components/dashboard/RoleBasedMetrics';
import RecentMeetings from '../components/dashboard/RecentMeetings';
import MoodChart from '../components/dashboard/MoodChart';
import MyTeamTable from '../components/dashboard/MyTeamTable';
import PeopleCareTable from '../components/dashboard/PeopleCareTable';
import PeopleMoodChart from '../components/dashboard/PeopleMoodChart';
import CompanyMoodChart from '../components/dashboard/CompanyMoodChart';
import MeetingCompliance from '../components/dashboard/MeetingCompliance';
import UpcomingScheduledMeetings from '../components/dashboard/UpcomingScheduledMeetings';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const Dashboard = () => {
  const { user, userRole, loading, isUserSwitched } = useAuth();



  // Show loading while data is being fetched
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

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            {isUserSwitched && (
              <div className="mb-6 p-4 bg-orange-100 border border-orange-300 rounded-lg">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    ⚠️
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-orange-800">
                      Development Mode: User Impersonation Active
                    </h3>
                    <div className="mt-2 text-sm text-orange-700">
                      <p>
                        You are currently viewing the app as <strong>{user?.full_name}</strong> ({user?.email}). 
                        All actions will be saved under this user's profile.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <RoleBasedHeader userRole={userRole} userName={user?.full_name || 'User'} />
            <RoleBasedMetrics userRole={userRole} />
            
            {/* Dashboard Content */}
            <div className="mt-8 space-y-8">
              {userRole === 'people_developer' && (
                <>
                  {/* Top row for People Developer - Recent Meetings and Mood Chart */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <RecentMeetings />
                    <PeopleMoodChart />
                  </div>
                  
                  {/* Bottom row for People Developer - Scheduled Meetings and People Care Table */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <UpcomingScheduledMeetings />
                    <div className="lg:col-span-2">
                      <PeopleCareTable userRole={userRole} />
                    </div>
                  </div>
                </>
              )}
              
              {userRole === 'people_manager' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <RecentMeetings />
                  <MyTeamTable userRole={userRole} />
                </div>
              )}
              
              {userRole === 'employee' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <RecentMeetings />
                  <MoodChart />
                </div>
              )}
              
              {userRole === 'general_manager' && (
                <>
                  {/* Top row for General Manager - Meeting Compliance and Company Mood */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <MeetingCompliance />
                    <CompanyMoodChart />
                  </div>
                  
                  {/* Bottom row for General Manager - My Team */}
                  <div className="grid grid-cols-1 gap-8">
                    <MyTeamTable userRole={userRole} />
                  </div>
                </>
              )}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
