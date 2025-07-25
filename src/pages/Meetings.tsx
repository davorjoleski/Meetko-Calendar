import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, TrendingUp, Clock } from 'lucide-react';
import MeetingTable from '@/components/meetings/MeetingTable';
import MeetingFilters from '@/components/meetings/MeetingFilters';
import ScheduledMeetingsTable from '@/components/meetings/ScheduledMeetingsTable';
import { useAuth } from '../hooks/useAuth';
import { useMeetingStats } from '../hooks/useMeetingStats';
import { useMeetings } from '../hooks/useMeetings';
import usePendingActionItems from '../hooks/usePendingActionItems';
import PendingActionItemsModal from '../components/meetings/PendingActionItemsModal';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import SharedActionButtons from '../components/layout/SharedActionButtons';
import UserSwitcher from '../components/UserSwitcher';

import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';
const Meetings = () => {
  const {
    user,
    userRole,
    loading
  } = useAuth();
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError
  } = useMeetingStats();
  const { data: pendingItems = [] } = usePendingActionItems();
  const { data: meetings = [] } = useMeetings();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedManager, setSelectedManager] = useState('all');
  const [selectedActions, setSelectedActions] = useState('all');
  const [selectedDateRange, setSelectedDateRange] = useState('all');
  const [actionItemsModalOpen, setActionItemsModalOpen] = useState(false);

  // Generate manager options from meetings data
  const managerOptions = React.useMemo(() => {
    const uniqueManagers = new Map();
    
    meetings.forEach(meeting => {
      if (meeting.manager_id && meeting.manager_name) {
        uniqueManagers.set(meeting.manager_id, meeting.manager_name);
      }
    });

    const options = [{ value: 'all', label: 'All Managers' }];
    uniqueManagers.forEach((name, id) => {
      options.push({ value: id, label: name });
    });

    return options;
  }, [meetings]);


  if (loading) {
    return <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>;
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
  return <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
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
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {statsLoading ? 'This Month' : `This month (${stats?.currentMonthName || 'Loading...'})`}
                    </CardTitle>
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
                        stats.thisMonth > stats.lastMonth ? (
                          `+${stats.thisMonth - stats.lastMonth} from last month`
                        ) : stats.thisMonth < stats.lastMonth ? (
                          `${stats.thisMonth - stats.lastMonth} from last month`
                        ) : (
                          'Same as last month'
                        )
                      ) : (
                        'No comparison data'
                      )}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {userRole === 'general_manager' ? 'Total Employees' : 
                       userRole === 'people_developer' ? 'People Under Care' : 'Team Members'}
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-12 rounded"></div> : statsError ? <div className="text-2xl font-bold text-red-500">--</div> : <div className="text-2xl font-bold">{stats?.teamMembers || 0}</div>}
                    <p className="text-xs text-muted-foreground">
                      {userRole === 'general_manager' ? 'Total employees' : 
                       userRole === 'people_developer' ? 'Employees assigned to you' : 'Active direct reports'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Mood</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? <div className="text-2xl font-bold animate-pulse bg-gray-200 h-8 w-12 rounded"></div> : statsError ? <div className="text-2xl font-bold text-red-500">--</div> : <div className="text-2xl font-bold">
                        {stats?.avgMood ? stats.avgMood.toFixed(1) : '--'}
                      </div>}
                    <p className="text-xs text-muted-foreground">
                      This month average
                    </p>
                  </CardContent>
                </Card>

                <Card 
                  className="cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                  onClick={() => setActionItemsModalOpen(true)}
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Action Items</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{pendingItems.length}</div>
                    <p className="text-xs text-muted-foreground">
                      {pendingItems.length === 0 
                        ? 'All items completed' 
                        : `${pendingItems.length} pending item${pendingItems.length === 1 ? '' : 's'}`}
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
                        {userRole === 'general_manager' ? 'View and manage all scheduled one-on-one meetings' : userRole === 'employee' ? 'View your upcoming scheduled meetings' : 'View and manage your scheduled team meetings'}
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
                      <CardTitle>
                        {userRole === 'people_developer' ? 'Meetings I Conducted' : 
                         userRole === 'general_manager' ? 'All completed meetings' : 
                         'My completed meetings'}
                      </CardTitle>
                      <CardDescription>
                        {userRole === 'general_manager' ? 
                          'View and manage all team one-on-one meetings' : 
                          userRole === 'employee' ? 
                            'View your one-on-one meetings and action items' : 
                            userRole === 'people_developer' ?
                              'View and manage one-on-one meetings you personally conducted' :
                              'View and manage your team\'s one-on-one meetings'
                        }
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                                      <div className="space-y-4">
                      <MeetingFilters selectedManager={selectedManager} selectedActions={selectedActions} selectedDateRange={selectedDateRange} onManagerChange={setSelectedManager} onActionsChange={setSelectedActions} onDateRangeChange={setSelectedDateRange} managerOptions={managerOptions} />
                      <MeetingTable searchTerm={searchTerm} selectedManager={selectedManager} selectedActions={selectedActions} selectedDateRange={selectedDateRange} />
                    </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </SidebarInset>
      </div>

      {/* Pending Action Items Modal */}
      <PendingActionItemsModal 
        open={actionItemsModalOpen}
        onOpenChange={setActionItemsModalOpen}
      />
    </SidebarProvider>;
};
export default Meetings;