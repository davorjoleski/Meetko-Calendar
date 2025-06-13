
import React from 'react';
import Sidebar from '../components/layout/Sidebar';
import MetricCard from '../components/dashboard/MetricCard';
import MoodChart from '../components/dashboard/MoodChart';
import RecentMeetings from '../components/dashboard/RecentMeetings';
import MeetingCompliance from '../components/dashboard/MeetingCompliance';

const Dashboard = () => {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to HR Meeting Tracker</h1>
            <p className="text-gray-600">Monitor team well-being and meeting effectiveness</p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Employees"
              value="124"
              subtitle="Active team members"
              trend="up"
              trendValue="+12%"
            />
            <MetricCard
              title="Meetings This Month"
              value="87"
              subtitle="1:1 sessions completed"
              trend="up"
              trendValue="+8%"
            />
            <MetricCard
              title="Average Mood"
              value="4.2"
              subtitle="Out of 5.0"
              trend="up"
              trendValue="+0.3"
            />
            <MetricCard
              title="Action Items"
              value="23"
              subtitle="Pending completion"
              trend="down"
              trendValue="-5"
            />
          </div>

          {/* Charts and Data Grid */}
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
