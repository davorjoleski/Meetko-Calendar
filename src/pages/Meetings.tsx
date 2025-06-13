import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Users, TrendingUp, Clock } from 'lucide-react';
import MeetingTable from '@/components/meetings/MeetingTable';
import MeetingFilters from '@/components/meetings/MeetingFilters';
import Register11Button from '@/components/meetings/Register11Button';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import UserSwitcher from '../components/UserSwitcher';

const Meetings = () => {
  const { user, userRole, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState('all');
  const [selectedActions, setSelectedActions] = useState('all');
  const [selectedDateRange, setSelectedDateRange] = useState('all');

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

  // Get context-aware title and description based on user role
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
    <div className="flex h-screen bg-gray-50">
      <UserSwitcher />
      <RoleBasedSidebar userRole={userRole} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mx-auto max-w-7xl space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{getPageTitle()}</h1>
                <p className="text-gray-600 mt-1">
                  {getPageDescription()}
                </p>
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
                  <div className="text-2xl font-bold">24</div>
                  <p className="text-xs text-muted-foreground">
                    +2 from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-xs text-muted-foreground">
                    Active direct reports
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Mood</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4.2</div>
                  <p className="text-xs text-muted-foreground">
                    +0.3 from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Action Items</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">18</div>
                  <p className="text-xs text-muted-foreground">
                    6 overdue items
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Filters and Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Meetings</CardTitle>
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
      </div>
    </div>
  );
};

export default Meetings;
