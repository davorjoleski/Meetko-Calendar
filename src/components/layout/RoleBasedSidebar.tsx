
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  User, 
  Calendar,
  BarChart3,
  Users,
  Heart
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface RoleBasedSidebarProps {
  userRole: string;
}

const RoleBasedSidebar: React.FC<RoleBasedSidebarProps> = ({ userRole }) => {
  const location = useLocation();
  const { user } = useAuth();
  
  const getNavigationItems = () => {
    const baseItems = [
      { name: 'Dashboard', icon: LayoutDashboard, href: '/', current: location.pathname === '/' }
    ];

    switch (userRole) {
      case 'general_manager':
        return [
          ...baseItems,
          { name: 'All Employees', icon: Users, href: '/employees', current: location.pathname === '/employees' },
          { name: 'All Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
        ];

      case 'people_success_manager':
        return [
          ...baseItems,
          { name: 'Employee Wellness', icon: Heart, href: '/wellness', current: location.pathname === '/wellness' },
          { name: 'All Employees', icon: Users, href: '/employees', current: location.pathname === '/employees' },
          { name: 'Meeting Insights', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'Reports', icon: BarChart3, href: '/reports', current: location.pathname === '/reports' },
        ];

      case 'employee_direct_manager':
        return [
          ...baseItems,
          { name: 'My Team', icon: Users, href: '/team', current: location.pathname === '/team' },
          { name: 'Team Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
        ];

      case 'employee':
        return [
          ...baseItems,
          { name: 'My Meetings', icon: Calendar, href: '/my-meetings', current: location.pathname === '/my-meetings' },
        ];

      default:
        return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user?.full_name) return 'U';
    const names = user.full_name.split(' ');
    if (names.length >= 2) {
      return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
    }
    return user.full_name.charAt(0).toUpperCase();
  };

  // Format role for display
  const formatRole = (role: string) => {
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              MeetKo
            </span>
            <span className="text-xs text-gray-500 font-medium">Meeting Excellence</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.name}>
              <Link
                to={item.href}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.current
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">{getUserInitials()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.full_name || 'Unknown User'}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {formatRole(userRole)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleBasedSidebar;
