import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';
import RoleBasedHeader from '../components/dashboard/RoleBasedHeader';
import RoleBasedMetrics from '../components/dashboard/RoleBasedMetrics';
import RecentMeetings from '../components/dashboard/RecentMeetings';
import MoodChart from '../components/dashboard/MoodChart';
import MyTeamTable from '../components/dashboard/MyTeamTable';
import PeopleCareTable from '../components/dashboard/PeopleCareTable';
import PeopleMoodChart from '../components/dashboard/PeopleMoodChart';
import MeetingCompliance from '../components/dashboard/MeetingCompliance';
import UpcomingScheduledMeetings from '../components/dashboard/UpcomingScheduledMeetings';
import Register11Button from '../components/meetings/Register11Button';
import Schedule11Modal from '../components/meetings/Schedule11Modal';
import { Button } from '../components/ui/button';
import { Calendar } from 'lucide-react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const Dashboard = () => {
  const { user, userRole, loading, isUserSwitched } = useAuth();
  const navigate = useNavigate();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [redirectTimer, setRedirectTimer] = useState<NodeJS.Timeout | null>(null);

  // Redirect to login if no user and data has loaded, but with a delay to prevent race conditions
  useEffect(() => {
    // Clear any existing timer
    if (redirectTimer) {
      clearTimeout(redirectTimer);
    }

    if (!loading && !user) {
      // In development mode, give more time for auto-login to work (5 seconds)
      // In production, use shorter delay (500ms)
      const isDevelopment = import.meta.env.DEV || process.env.NODE_ENV === 'development';
      const delay = isDevelopment ? 5000 : 500;
      
      const timer = setTimeout(() => {
        navigate('/login');
      }, delay);
      setRedirectTimer(timer);
    }

    // Cleanup timer on unmount
    return () => {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, [loading, user, navigate]);

  // Show loading while data is being fetched or during potential redirect delay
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

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        
        {/* Schedule and + 1:1 Buttons for non-employee users */}
        {userRole !== 'employee' && (
          <div className="fixed top-4 right-4 z-50 flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setScheduleModalOpen(true)}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Schedule
            </Button>
            <Register11Button />
          </div>
        )}
        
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <MeetingCompliance />
                  <MoodChart />
                </div>
              )}
            </div>
          </div>
        </SidebarInset>
      </div>
      
      <Schedule11Modal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
      />
    </SidebarProvider>
  );
};

export default Dashboard;
