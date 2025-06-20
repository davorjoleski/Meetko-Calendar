import React, { useState } from 'react';
import MetricCard from './MetricCard';
import { useEmployees } from '../../hooks/useEmployees';
import { useAuth } from '../../hooks/useAuth';
import { useScheduledMeetings } from '../../hooks/useScheduledMeetings';
import { useMeetings } from '../../hooks/useMeetings';
import OverdueEmployeesModal from './OverdueEmployeesModal';
import MonthlyMeetingsModal from './MonthlyMeetingsModal';
import ScheduledMeetingsModal from './ScheduledMeetingsModal';

interface RoleBasedMetricsProps {
  userRole: string;
}

const RoleBasedMetrics: React.FC<RoleBasedMetricsProps> = ({ userRole }) => {
  const { data: employees, isLoading, error } = useEmployees();
  const { data: scheduledMeetings } = useScheduledMeetings();
  const { data: meetings } = useMeetings();
  const { user } = useAuth();
  const [overdueModalOpen, setOverdueModalOpen] = useState(false);
  const [monthlyMeetingsModalOpen, setMonthlyMeetingsModalOpen] = useState(false);
  const [scheduledMeetingsModalOpen, setScheduledMeetingsModalOpen] = useState(false);
  const employeeCount = employees?.length || 0;

  // Calculate team members for current manager
  const getTeamMembersCount = () => {
    if (!employees || !user) return 0;
    
    const currentManagerId = user.id;
    return employees.filter(employee => employee.manager_user_id === currentManagerId).length;
  };

  // Calculate people under care for current people developer
  const getPeopleUnderCareCount = () => {
    if (!employees || !user) return 0;
    
    const currentDeveloperId = user.id;
    return employees.filter(employee => employee.dedicated_people_developer === currentDeveloperId).length;
  };

  // Calculate scheduled meetings for this month that are not completed
  const getScheduledMeetingsThisMonth = () => {
    if (!scheduledMeetings || !user) return 0;
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return scheduledMeetings.filter(meeting => {
      const meetingDate = new Date(meeting.scheduled_date);
      return meetingDate.getMonth() === currentMonth && 
             meetingDate.getFullYear() === currentYear &&
             meeting.status === 'scheduled' && // Only count non-completed meetings
             meeting.manager_id === user.id; // Only count meetings where current user is manager
    }).length;
  };

  // Calculate 1:1 meetings for current month
  const getMonthly11Count = () => {
    if (!meetings || !user) return 0;
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return meetings.filter(meeting => {
      const meetingDate = new Date(meeting.date);
      return meetingDate.getMonth() === currentMonth && 
             meetingDate.getFullYear() === currentYear &&
             meeting.manager_id === user.id;
    }).length;
  };

  // Calculate 1:1 meetings for last month (for trend calculation)
  const getLastMonthly11Count = () => {
    if (!meetings || !user) return 0;
    
    const now = new Date();
    const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    
    return meetings.filter(meeting => {
      const meetingDate = new Date(meeting.date);
      return meetingDate.getMonth() === lastMonth && 
             meetingDate.getFullYear() === lastMonthYear &&
             meeting.manager_id === user.id;
    }).length;
  };

  // Calculate people with overdue 1:1s (more than 40 days since last meeting)
  const getOverdue11Count = () => {
    if (!employees || !meetings || !user) return 0;
    
    const now = new Date();
    const effectiveUserId = user.id;
    
    // Get employees under care for people developer
    const relevantEmployees = employees.filter(employee => 
      employee.dedicated_people_developer === effectiveUserId
    );
    
    let overdueCount = 0;
    
    relevantEmployees.forEach(employee => {
      // Find the most recent meeting for this employee with the current user
      const employeeMeetings = meetings
        .filter(meeting => 
          meeting.employee_id === employee.id && 
          meeting.manager_id === effectiveUserId
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      if (employeeMeetings.length === 0) {
        // No meetings ever - definitely overdue
        overdueCount++;
      } else {
        const lastMeetingDate = new Date(employeeMeetings[0].date);
        const daysSinceLastMeeting = Math.floor((now.getTime() - lastMeetingDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysSinceLastMeeting > 40) {
          overdueCount++;
        }
      }
    });
    
    return overdueCount;
  };

  const teamMembersCount = getTeamMembersCount();
  const peopleUnderCareCount = getPeopleUnderCareCount();
  const scheduledMeetingsCount = getScheduledMeetingsThisMonth();
  const monthly11Count = getMonthly11Count();
  const lastMonthly11Count = getLastMonthly11Count();
  const overdue11Count = getOverdue11Count();

  // Calculate trend for team meetings
  const getTeamMeetingsTrend = () => {
    if (lastMonthly11Count === 0) {
      return monthly11Count > 0 ? { trend: 'up' as const, value: `+${monthly11Count}` } : { trend: 'neutral' as const, value: '0' };
    }
    
    const difference = monthly11Count - lastMonthly11Count;
    if (difference > 0) {
      return { trend: 'up' as const, value: `+${difference}` };
    } else if (difference < 0) {
      return { trend: 'down' as const, value: `${difference}` };
    } else {
      return { trend: 'neutral' as const, value: '0' };
    }
  };

  const teamMeetingsTrend = getTeamMeetingsTrend();

  // Calculate average team mood for People Manager
  const getTeamAverageMood = () => {
    if (!meetings || !user) return { average: 0, trend: 'neutral' as const, trendValue: '0' };
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    
    // Get current month meetings with mood scores
    const currentMonthMeetings = meetings.filter(meeting => {
      const meetingDate = new Date(meeting.date);
      return meetingDate.getMonth() === currentMonth && 
             meetingDate.getFullYear() === currentYear &&
             meeting.manager_id === user.id &&
             meeting.mood_score && meeting.mood_score > 0;
    });
    
    // Get last month meetings with mood scores
    const lastMonthMeetings = meetings.filter(meeting => {
      const meetingDate = new Date(meeting.date);
      return meetingDate.getMonth() === lastMonth && 
             meetingDate.getFullYear() === lastMonthYear &&
             meeting.manager_id === user.id &&
             meeting.mood_score && meeting.mood_score > 0;
    });
    
    // Calculate current month average
    const currentAverage = currentMonthMeetings.length > 0
      ? currentMonthMeetings.reduce((sum, meeting) => sum + meeting.mood_score, 0) / currentMonthMeetings.length
      : 0;
    
    // Calculate last month average
    const lastAverage = lastMonthMeetings.length > 0
      ? lastMonthMeetings.reduce((sum, meeting) => sum + meeting.mood_score, 0) / lastMonthMeetings.length
      : 0;
    
    // Calculate trend
    let trend: 'up' | 'down' | 'neutral' = 'neutral';
    let trendValue = '0';
    
    if (lastAverage > 0) {
      const difference = currentAverage - lastAverage;
      if (difference > 0.1) {
        trend = 'up';
        trendValue = `+${difference.toFixed(1)}`;
      } else if (difference < -0.1) {
        trend = 'down';
        trendValue = `${difference.toFixed(1)}`;
      }
    } else if (currentAverage > 0) {
      trend = 'up';
      trendValue = `+${currentAverage.toFixed(1)}`;
    }
    
    return {
      average: currentAverage,
      trend,
      trendValue
    };
  };

  const teamMoodData = getTeamAverageMood();

  // Get current month name for display
  const currentMonthName = new Date().toLocaleDateString('en-US', { month: 'long' });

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
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <MetricCard
              title="Scheduled Meetings"
              value={scheduledMeetingsCount}
              subtitle="This month (not completed)"
              trend="neutral"
              trendValue=""
              clickable={true}
              onClick={() => setScheduledMeetingsModalOpen(true)}
            />
            <MetricCard
              title="1:1 Meetings"
              value={monthly11Count}
              subtitle={`This month (${currentMonthName})`}
              trend={teamMeetingsTrend.trend}
              trendValue={teamMeetingsTrend.value}
              clickable={true}
              onClick={() => setMonthlyMeetingsModalOpen(true)}
            />
            <MetricCard
              title="Overdue 1:1s"
              value={overdue11Count}
              subtitle="More than 40 days overdue"
              trend={overdue11Count > 0 ? "down" : "neutral"}
              trendValue={overdue11Count > 0 ? "Needs attention" : ""}
              clickable={true}
              onClick={() => setOverdueModalOpen(true)}
            />
          </div>
          
          <OverdueEmployeesModal
            open={overdueModalOpen}
            onOpenChange={setOverdueModalOpen}
          />
          
          <MonthlyMeetingsModal
            open={monthlyMeetingsModalOpen}
            onOpenChange={setMonthlyMeetingsModalOpen}
          />
          
          <ScheduledMeetingsModal
            open={scheduledMeetingsModalOpen}
            onOpenChange={setScheduledMeetingsModalOpen}
          />
        </>
      );

    case 'people_manager':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Team Members"
            value={teamMembersCount}
            subtitle="Direct reports"
            trend="neutral"
            trendValue="0"
          />
          <MetricCard
            title="Team Meetings"
            value={monthly11Count}
            subtitle="This month"
            trend={teamMeetingsTrend.trend}
            trendValue={teamMeetingsTrend.value}
          />
          <MetricCard
            title="Team Mood"
            value={teamMoodData.average.toFixed(1)}
            subtitle="Out of 5.0"
            trend={teamMoodData.trend}
            trendValue={teamMoodData.trendValue}
          />
        </div>
      );

    case 'employee':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="My Meetings"
            value="4"
            subtitle="This month"
            trend="up"
            trendValue="+1"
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
