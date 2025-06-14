
import React from 'react';
import { useParams } from 'react-router-dom';
import { useEmployeeStats } from '../../hooks/useEmployeeStats';
import EmployeeStatCard from './EmployeeStatCard';
import { TrendingUp, CalendarDays, Smile, AlertTriangle, CheckCircle, HelpCircle, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

const EmployeeStatsSection: React.FC = () => {
  const { id: employeeId } = useParams<{ id: string }>();
  const { data: stats, isLoading, error } = useEmployeeStats(employeeId);

  const getStatusColorAndIcon = (status: string | null): { color: string; icon: React.ReactNode; label: string } => {
    switch (status?.toLowerCase()) {
      case 'healthy':
        return { color: 'bg-green-100 text-green-700 border-green-300', icon: <CheckCircle className="w-5 h-5" />, label: 'Healthy' };
      case 'action needed': // Assuming this status value
      case 'action_needed':
        return { color: 'bg-yellow-100 text-yellow-700 border-yellow-300', icon: <AlertTriangle className="w-5 h-5" />, label: 'Action Needed' };
      case 'critical': // Assuming this status value
        return { color: 'bg-red-100 text-red-700 border-red-300', icon: <AlertTriangle className="w-5 h-5" />, label: 'Critical' };
      default:
        return { color: 'bg-gray-100 text-gray-700 border-gray-300', icon: <HelpCircle className="w-5 h-5" />, label: status || 'Unknown' };
    }
  };

  if (error) {
    return <div className="text-red-500">Error loading employee statistics.</div>;
  }
  
  const statusInfo = getStatusColorAndIcon(stats?.meetingStats.lastMeetingStatus ?? null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
      <EmployeeStatCard
        title="Meetings (Last 3 Months)"
        value={stats?.meetingStats.totalMeetingsLast3Months}
        icon={<CalendarDays className="w-5 h-5" />}
        isLoading={isLoading}
      />
      <EmployeeStatCard
        title="Timeline Events (Last Month)"
        value={stats?.timelineStats.totalEventsLastMonth}
        icon={<Activity className="w-5 h-5" />}
        isLoading={isLoading}
      />
      <EmployeeStatCard
        title="Last Mood Score"
        value={stats?.meetingStats.lastMeetingMood ? `${stats.meetingStats.lastMeetingMood}/10` : null}
        icon={<Smile className="w-5 h-5" />}
        isLoading={isLoading}
      />
      <EmployeeStatCard
        title="Last Meeting Status"
        value={statusInfo.label}
        icon={statusInfo.icon}
        className={cn(statusInfo.color, "border")}
        isLoading={isLoading}
      />
    </div>
  );
};

export default EmployeeStatsSection;
