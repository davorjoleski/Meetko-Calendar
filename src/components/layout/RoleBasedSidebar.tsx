
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  User, 
  Calendar,
  CalendarDays,
  CalendarPlus,
  BarChart3,
  Users,
  FileText,
  Settings,
  CheckSquare,
  Target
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
  SidebarTrigger,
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
          { name: 'My Meetings', icon: Calendar, href: '/meetings/my', current: location.pathname === '/meetings/my' },
          { name: 'All Meetings', icon: CalendarDays, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'My Actions', icon: Target, href: '/actions/my', current: location.pathname === '/actions/my' },
          { name: 'All Actions', icon: CheckSquare, href: '/actions', current: location.pathname === '/actions' },
          { name: 'Calendar Events', icon: CalendarPlus, href: '/calendar', current: location.pathname === '/calendar' },
          { name: 'Settings', icon: Settings, href: '/settings', current: location.pathname === '/settings' },
        ];

      case 'people_developer':
        return [
          ...baseItems,
          
          { name: 'All Employees', icon: Users, href: '/employees', current: location.pathname === '/employees' },
          { name: 'My Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'My Actions', icon: Target, href: '/actions/my', current: location.pathname === '/actions/my' },
          { name: 'Calendar Events', icon: CalendarPlus, href: '/calendar', current: location.pathname === '/calendar' },
          { name: 'Weekly Report', icon: FileText, href: '/weekly-report', current: location.pathname === '/weekly-report' },
        ];

      case 'people_manager':
        return [
          ...baseItems,
          { name: 'My Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'My Actions', icon: Target, href: '/actions/my', current: location.pathname === '/actions/my' },
          { name: 'Calendar Events', icon: CalendarPlus, href: '/calendar', current: location.pathname === '/calendar' },
        ];

      case 'employee':
        return [
          ...baseItems,
          { name: 'My Meetings', icon: Calendar, href: '/meetings', current: location.pathname === '/meetings' },
          { name: 'Calendar Events', icon: CalendarPlus, href: '/calendar', current: location.pathname === '/calendar' },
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
        <div className="flex justify-center p-2">
          <SidebarTrigger />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default RoleBasedSidebar;
