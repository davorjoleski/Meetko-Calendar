import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { useSidebar } from '../ui/sidebar';
import { LogOut, UserCog, User, Calendar, CalendarX, CalendarCheck } from 'lucide-react';
import { useGoogleAuthStatus } from '../../hooks/useGoogleSession';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

const UserProfileMenu = () => {
  const { user, signOut, isUserSwitched } = useAuth();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const { fullyAuthenticated, needsReauth, needsCalendarAuth } = useGoogleAuthStatus();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/login');
    }
  };

  const handleChangeUser = () => {
    navigate('/select-user');
  };

  // Get user initials for avatar fallback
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

  // Get calendar connection status
  const getCalendarStatus = () => {
    if (fullyAuthenticated) {
      return {
        icon: CalendarCheck,
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        status: 'Connected',
        description: 'Google Calendar is connected and ready'
      };
    } else if (needsReauth) {
      return {
        icon: CalendarX,
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        status: 'Authentication Expired',
        description: 'Calendar connection expired, reconnection needed'
      };
    } else if (needsCalendarAuth) {
      return {
        icon: Calendar,
        color: 'text-orange-600',
        bgColor: 'bg-orange-100',
        status: 'Permission Needed',
        description: 'Calendar permissions required'
      };
    } else {
      return {
        icon: CalendarX,
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        status: 'Not Connected',
        description: 'Google Calendar not connected'
      };
    }
  };

  const calendarStatus = getCalendarStatus();

  if (!user) {
    return (
      <div className={`flex items-center p-3 ${state === "collapsed" ? "justify-center" : "space-x-3"}`}>
        <Avatar className="w-8 h-8">
          <AvatarFallback>
            <User className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
        {state === "expanded" && (
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Not logged in</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <TooltipProvider>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button 
            className={`flex items-center p-3 w-full hover:bg-gray-50 rounded-lg transition-colors ${
              state === "collapsed" ? "justify-center flex-col space-y-1" : "space-x-3"
            } ${
              isUserSwitched 
                ? 'bg-orange-50 border border-orange-200' 
                : ''
            }`}
            title={isUserSwitched 
              ? "⚠️ IMPERSONATING USER - Click for options" 
              : "Click for user options"
            }
          >
            {state === "collapsed" ? (
              <>
                {/* Calendar Status Icon for collapsed state */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className={`p-1 rounded-full ${calendarStatus.bgColor} mb-1`}>
                      <calendarStatus.icon className={`h-3 w-3 ${calendarStatus.color}`} />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p className="text-xs">Calendar {calendarStatus.status}</p>
                    <p className="text-xs text-gray-400">{calendarStatus.description}</p>
                  </TooltipContent>
                </Tooltip>
                
                {/* User Avatar for collapsed state */}
                <div className="relative">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user.avatar_url || undefined} alt={user.full_name} />
                    <AvatarFallback className="bg-blue-500 text-white text-sm font-medium">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                  {/* Status indicator */}
                  <div 
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                      isUserSwitched ? 'bg-orange-500' : 'bg-green-500'
                    }`} 
                    title={isUserSwitched ? "Impersonating user" : "Active user"}
                  />
                </div>
              </>
            ) : (
              <>
                {/* User Avatar for expanded state */}
                <div className="relative">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user.avatar_url || undefined} alt={user.full_name} />
                    <AvatarFallback className="bg-blue-500 text-white text-sm font-medium">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                  {/* Status indicator */}
                  <div 
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                      isUserSwitched ? 'bg-orange-500' : 'bg-green-500'
                    }`} 
                    title={isUserSwitched ? "Impersonating user" : "Active user"}
                  />
                </div>
                
                {/* User Information and Calendar Status for expanded state */}
                <div className="flex flex-col items-start min-w-0 flex-1">
                  {/* Calendar Connection Status */}
                  <div className="flex items-center gap-1 mb-1">
                    <div className={`p-0.5 rounded-full ${calendarStatus.bgColor}`}>
                      <calendarStatus.icon className={`h-2.5 w-2.5 ${calendarStatus.color}`} />
                    </div>
                    <span className="text-xs text-gray-500 truncate">
                      {calendarStatus.status}
                    </span>
                  </div>
                  
                  {/* User Information */}
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {user.full_name}
                  </span>
                  {user.role && (
                    <span className="text-xs text-gray-500 truncate">
                      {formatRole(user.role)}
                    </span>
                  )}
                </div>
              </>
            )}
          </button>
        </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        side="top" 
        className="w-56 mb-2"
        sideOffset={8}
      >
        <DropdownMenuLabel className="pb-2">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.full_name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
            {user.role && (
              <p className="text-xs leading-none text-muted-foreground">
                {formatRole(user.role)}
              </p>
            )}
            {isUserSwitched && (
              <p className="text-xs leading-none text-orange-600 font-medium">
                ⚠️ Impersonating User
              </p>
            )}
          </div>
        </DropdownMenuLabel>
        
        {user.role === 'general_manager' && (
          <>
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={handleChangeUser} className="cursor-pointer">
              <UserCog className="mr-2 h-4 w-4" />
              <span>Change User</span>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
          </>
        )}
        
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    </TooltipProvider>
  );
};

export default UserProfileMenu;
