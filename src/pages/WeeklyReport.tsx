import React, { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const WeeklyReport = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect to login if no user and data has loaded
  useEffect(() => {
    if (!loading && !user) {
      const delay = 500;
      const timer = setTimeout(() => {
        navigate('/login');
      }, delay);
      
      return () => clearTimeout(timer);
    }
  }, [loading, user, navigate]);

  // Show loading while data is being fetched
  if (loading || (!user && !loading)) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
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
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="mr-2" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">Weekly Report</h1>
                  <p className="text-gray-600">Weekly insights and analytics for people development</p>
                </div>
              </div>
            </div>

            {/* Content Area - Placeholder for future widgets */}
            <div className="space-y-8">
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Weekly Report Dashboard</h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    This page will contain weekly insights, analytics, and reports for people development. 
                    Widgets and components will be added here in future updates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default WeeklyReport; 