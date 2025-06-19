import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, TrendingUp, Clock } from 'lucide-react';
import MeetingTable from '@/components/meetings/MeetingTable';
import MeetingFilters from '@/components/meetings/MeetingFilters';
import Register11Button from '@/components/meetings/Register11Button';
import ScheduledMeetingsTable from '@/components/meetings/ScheduledMeetingsTable';
import { useAuth } from '../hooks/useAuth';
import { useMeetingStats } from '../hooks/useMeetingStats';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';

const Meetings = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading, error: statsError } = useMeetingStats();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState('all');
  const [selectedActions, setSelectedActions] = useState('all');
  const [selectedDateRange, setSelectedDateRange] = useState('all');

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

  const getPageTitle = () => {
    switch (userRole) {
      case 'general_manager':
        return 'All Meetings';
      case 'people_developer':
      case 'people_manager':
        return 'My Meetings';
      case 'employee':
        return 'My Meetings';
      default:
        return 'Meetings';
    }
  };

  const getPageDescription = () => {
    switch (userRole) {
      case 'general_manager':
        return 'View and manage all one-on-one meetings across the organization';
      case 'people_developer':
      case 'people_manager':
        return 'Track and manage your one-on-one meetings with your team members';
      case 'employee':
        return 'View your one-on-one meetings and follow up on action items';
      default:
        return 'Track and manage your one-on-one meetings';
    }
  };

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-6">
            <div className="mx-auto max-w-7xl space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <SidebarTrigger className="mr-4" />
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">{getPageTitle()}</h1>
                    <p className="text-gray-600 mt-1">
                      {getPageDescription()}
                    </p>
                  </div>
                </div>
                {(userRole === 'people_developer' || userRole === 'people_manager') && (
                  <Register11Button />
                )}
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">This Month</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-12 rounded"></div>
                    ) : statsError ? (
                      <div className="text-2xl font-bold text-red-500">--</div>
                    ) : (
                      <div className="text-2xl font-bold">{stats?.thisMonth || 0}</div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {statsLoading ? (
                        <span className="animate-pulse bg-gray-200 h-3 w-20 rounded inline-block"></span>
                      ) : stats && stats.lastMonth !== undefined ? (
                        stats.thisMonth > stats.lastMonth 
                          ? `+${stats.thisMonth - stats.lastMonth} from last month`
                          : stats.thisMonth < stats.lastMonth
                          ? `${stats.thisMonth - stats.lastMonth} from last month`
                          : 'Same as last month'
                      ) : (
                        'No comparison data'
                      )}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {userRole === 'general_manager' ? 'Total Employees' : 'Team Members'}
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-12 rounded"></div>
                    ) : statsError ? (
                      <div className="text-2xl font-bold text-red-500">--</div>
                    ) : (
                      <div className="text-2xl font-bold">{stats?.teamMembers || 0}</div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {userRole === 'general_manager' ? 'Total employees' : 'Active direct reports'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Mood</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-12 rounded"></div>
                    ) : statsError ? (
                      <div className="text-2xl font-bold text-red-500">--</div>
                    ) : (
                      <div className="text-2xl font-bold">
                        {stats?.avgMood ? stats.avgMood.toFixed(1) : '--'}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      This month average
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Action Items</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-12 rounded"></div>
                    ) : statsError ? (
                      <div className="text-2xl font-bold text-red-500">--</div>
                    ) : (
                      <div className="text-2xl font-bold">{stats?.actionItems || 0}</div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {statsLoading ? (
                        <span className="animate-pulse bg-gray-200 h-3 w-16 rounded inline-block"></span>
                      ) : (
                        `${stats?.overdueActionItems || 0} overdue items`
                      )}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Scheduled Meetings */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Scheduled Meetings</CardTitle>
                      <CardDescription>
                        {userRole === 'general_manager' 
                          ? 'View and manage all scheduled one-on-one meetings'
                          : userRole === 'employee'
                          ? 'View your upcoming scheduled meetings'
                          : 'View and manage your scheduled team meetings'
                        }
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScheduledMeetingsTable />
                </CardContent>
              </Card>

              {/* Completed Meetings */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Completed Meetings</CardTitle>
                      <CardDescription>
                        {userRole === 'general_manager' 
                          ? 'View and manage all team one-on-one meetings'
                          : userRole === 'employee'
                          ? 'View your one-on-one meetings and action items'
                          : 'View and manage your team\'s one-on-one meetings'
                        }
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <MeetingFilters
                      selectedMood={selectedMood}
                      selectedActions={selectedActions}
                      selectedDateRange={selectedDateRange}
                      onMoodChange={setSelectedMood}
                      onActionsChange={setSelectedActions}
                      onDateRangeChange={setSelectedDateRange}
                    />
                    <MeetingTable
                      searchTerm={searchTerm}
                      selectedMood={selectedMood}
                      selectedActions={selectedActions}
                      selectedDateRange={selectedDateRange}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Meetings;
