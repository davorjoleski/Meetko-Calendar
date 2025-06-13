
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  User, 
  Calendar, 
  Settings,
  Search,
  BarChart3,
  Users,
  Heart
} from 'lucide-react';

interface RoleBasedSidebarProps {
  userRole: string;
}

const RoleBasedSidebar: React.FC<RoleBasedSidebarProps> = ({ userRole }) => {
  const location = useLocation();
  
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
          { name: 'Analytics', icon: BarChart3, href: '/analytics', current: location.pathname === '/analytics' },
          { name: 'Settings', icon: Settings, href: '/settings', current: location.pathname === '/settings' },
        ];

      case 'people_success_manager':
        return [
          ...baseItems,
          { name: 'Employee Wellness', icon: Heart, href: '/wellness', current: location.pathname === '/wellness' },
          { name: 'All Employees', icon: Users, href: '/employees', current: location.pathname === '/employees' },
          { name: 'Meeting Insights', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'Reports', icon: BarChart3, href: '/reports', current: location.pathname === '/reports' },
          { name: 'Settings', icon: Settings, href: '/settings', current: location.pathname === '/settings' },
        ];

      case 'employee_direct_manager':
        return [
          ...baseItems,
          { name: 'My Team', icon: Users, href: '/team', current: location.pathname === '/team' },
          { name: 'Team Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'Settings', icon: Settings, href: '/settings', current: location.pathname === '/settings' },
        ];

      case 'employee':
        return [
          ...baseItems,
          { name: 'My Meetings', icon: Calendar, href: '/my-meetings', current: location.pathname === '/my-meetings' },
          { name: 'My Profile', icon: User, href: '/profile', current: location.pathname === '/profile' },
          { name: 'Settings', icon: Settings, href: '/settings', current: location.pathname === '/settings' },
        ];

      default:
        return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-semibold text-gray-900">HR Meeting Tracker</span>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search"
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">⌘ K</span>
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
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">John Doe</p>
            <p className="text-xs text-gray-500 truncate capitalize">{userRole.replace('_', ' ')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleBasedSidebar;
