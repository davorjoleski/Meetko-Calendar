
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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '../ui/sidebar';

interface RoleBasedSidebarProps {
  userRole: string;
}

const RoleBasedSidebar: React.FC<RoleBasedSidebarProps> = ({ userRole }) => {
  const location = useLocation();
  const { user } = useAuth();
  const { state } = useSidebar();
  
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

      case 'people_developer':
        return [
          ...baseItems,
          { name: 'Employee Wellness', icon: Heart, href: '/wellness', current: location.pathname === '/wellness' },
          { name: 'All Employees', icon: Users, href: '/employees', current: location.pathname === '/employees' },
          { name: 'My Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'Reports', icon: BarChart3, href: '/reports', current: location.pathname === '/reports' },
        ];

      case 'people_manager':
        return [
          ...baseItems,
          { name: 'My Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
        ];

      case 'employee':
        return [
          ...baseItems,
          { name: 'My Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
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
    <Sidebar collapsible="icon" className="border-r">
      {state === "expanded" && (
        <SidebarHeader>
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
        </SidebarHeader>
      )}

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={item.current}
                    tooltip={state === "collapsed" ? item.name : undefined}
                  >
                    <Link to={item.href}>
                      <item.icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              tooltip={state === "collapsed" ? user?.full_name || 'Unknown User' : undefined}
            >
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">{getUserInitials()}</span>
              </div>
              {state === "expanded" && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.full_name || 'Unknown User'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {formatRole(userRole)}
                  </p>
                </div>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default RoleBasedSidebar;
