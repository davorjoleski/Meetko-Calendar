import React from 'react';
import MetricCard from './MetricCard';
import { useEmployees } from '../../hooks/useEmployees';
import { useAuth } from '../../hooks/useAuth';

interface RoleBasedMetricsProps {
  userRole: string;
}

const RoleBasedMetrics: React.FC<RoleBasedMetricsProps> = ({ userRole }) => {
  const { data: employees, isLoading, error } = useEmployees();
  const { user } = useAuth();
  const employeeCount = employees?.length || 0;

  console.log('RoleBasedMetrics - employees data:', employees);
  console.log('RoleBasedMetrics - employeeCount:', employeeCount);
  console.log('RoleBasedMetrics - isLoading:', isLoading);
  console.log('RoleBasedMetrics - error:', error);

  // Calculate team members for current manager
  const getTeamMembersCount = () => {
    if (!employees || !user) return 0;
    
    const currentManagerEmail = user.email;
    return employees.filter(employee => employee.manager_email === currentManagerEmail).length;
  };

  // Calculate people under care for current people developer
  const getPeopleUnderCareCount = () => {
    if (!employees || !user) return 0;
    
    const currentDeveloperEmail = user.email;
    return employees.filter(employee => employee.dedicated_people_developer === currentDeveloperEmail).length;
  };

  const teamMembersCount = getTeamMembersCount();
  const peopleUnderCareCount = getPeopleUnderCareCount();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-1"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    console.error('Error in RoleBasedMetrics:', error);
  }

  switch (userRole) {
    case 'general_manager':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Employees"
            value={employeeCount}
            subtitle="Across all departments"
            trend="up"
            trendValue="+12%"
          />
          <MetricCard
            title="Company-wide Meetings"
            value="87"
            subtitle="This month"
            trend="up"
            trendValue="+8%"
          />
          <MetricCard
            title="Average Company Mood"
            value="4.2"
            subtitle="Out of 5.0"
            trend="up"
            trendValue="+0.3"
          />
          <MetricCard
            title="Departments"
            value="8"
            subtitle="Active departments"
            trend="neutral"
            trendValue="0"
          />
        </div>
      );

    case 'people_developer':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="People Under Care"
            value={peopleUnderCareCount}
            subtitle="Your assigned people"
            trend="up"
            trendValue="+2"
          />
          <MetricCard
            title="1:1 Meetings"
            value="24"
            subtitle="This month"
            trend="up"
            trendValue="+5"
          />
          <MetricCard
            title="Low Mood Alerts"
            value="3"
            subtitle="Requires attention"
            trend="down"
            trendValue="-2"
          />
          <MetricCard
            title="Action Items"
            value="18"
            subtitle="Pending completion"
            trend="down"
            trendValue="-3"
          />
        </div>
      );

    case 'people_manager':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Team Members"
            value={teamMembersCount}
            subtitle="Direct reports"
            trend="neutral"
            trendValue="0"
          />
          <MetricCard
            title="Team Meetings"
            value="15"
            subtitle="This month"
            trend="up"
            trendValue="+3"
          />
          <MetricCard
            title="Team Mood"
            value="4.5"
            subtitle="Out of 5.0"
            trend="up"
            trendValue="+0.2"
          />
          <MetricCard
            title="Team Action Items"
            value="8"
            subtitle="Pending"
            trend="down"
            trendValue="-2"
          />
        </div>
      );

    case 'employee':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="My Meetings"
            value="4"
            subtitle="This month"
            trend="up"
            trendValue="+1"
          />
          <MetricCard
            title="My Action Items"
            value="3"
            subtitle="Pending"
            trend="down"
            trendValue="-1"
          />
          <MetricCard
            title="My Last Mood"
            value="4.0"
            subtitle="Last meeting"
            trend="neutral"
            trendValue="0"
          />
          <MetricCard
            title="Next Meeting"
            value="3"
            subtitle="Days until next 1:1"
            trend="neutral"
            trendValue=""
          />
        </div>
      );

    default:
      return null;
  }
};

export default RoleBasedMetrics;
