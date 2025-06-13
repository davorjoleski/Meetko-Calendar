
import React from 'react';
import { Button } from '../ui/button';
import { Plus, Calendar, Users, Settings } from 'lucide-react';

interface RoleBasedHeaderProps {
  userRole: string;
  userName: string;
}

const RoleBasedHeader: React.FC<RoleBasedHeaderProps> = ({ userRole, userName }) => {
  const getGreeting = () => {
    switch (userRole) {
      case 'general_manager':
        return {
          title: `Welcome back, ${userName}`,
          subtitle: 'Here\'s your company overview and key metrics',
          actions: [
            { icon: Users, label: 'View All Employees', variant: 'outline' as const },
            { icon: Calendar, label: 'Schedule Leadership Meeting', variant: 'default' as const }
          ]
        };
      case 'people_success_manager':
        return {
          title: `Good day, ${userName}`,
          subtitle: 'Monitor team well-being and meeting effectiveness across the organization',
          actions: [
            { icon: Calendar, label: 'Schedule Check-in', variant: 'outline' as const },
            { icon: Plus, label: 'Create Wellness Initiative', variant: 'default' as const }
          ]
        };
      case 'employee_direct_manager':
        return {
          title: `Hello, ${userName}`,
          subtitle: 'Track your team\'s progress and schedule meaningful one-on-ones',
          actions: [
            { icon: Users, label: 'View My Team', variant: 'outline' as const },
            { icon: Plus, label: 'Schedule Team Meeting', variant: 'default' as const }
          ]
        };
      case 'employee':
        return {
          title: `Hi, ${userName}`,
          subtitle: 'View your upcoming meetings and track your action items',
          actions: [
            { icon: Calendar, label: 'View My Schedule', variant: 'outline' as const },
            { icon: Settings, label: 'Update Preferences', variant: 'default' as const }
          ]
        };
      default:
        return {
          title: `Welcome, ${userName}`,
          subtitle: 'Welcome to HR Meeting Tracker',
          actions: []
        };
    }
  };

  const { title, subtitle, actions } = getGreeting();

  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
        <p className="text-gray-600">{subtitle}</p>
      </div>
      {actions.length > 0 && (
        <div className="flex space-x-3">
          {actions.map((action, index) => (
            <Button key={index} variant={action.variant} className="flex items-center space-x-2">
              <action.icon className="w-4 h-4" />
              <span>{action.label}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoleBasedHeader;
