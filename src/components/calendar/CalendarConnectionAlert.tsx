import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, Calendar, ExternalLink } from 'lucide-react';
import { useGoogleAuthStatus } from '@/hooks/useGoogleSession';
import { useGetUserGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';

interface CalendarConnectionAlertProps {
  className?: string;
  compact?: boolean;
}

const CalendarConnectionAlert: React.FC<CalendarConnectionAlertProps> = ({ 
  className = '', 
  compact = false 
}) => {
  const { user } = useAuth();
  const { fullyAuthenticated, needsReauth, needsCalendarAuth } = useGoogleAuthStatus();
  const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '');

  // Don't show alert if fully connected - calendar access is granted
  if (fullyAuthenticated) {
    return null;
  }

  // Determine alert variant and content based on connection status
  const getAlertContent = () => {
    if (needsReauth) {
      return {
        variant: 'destructive' as const,
        icon: <AlertCircle className="h-4 w-4" />,
        title: 'Calendar Authentication Expired',
        description: 'Your Google Calendar connection has expired. Meeting invitations cannot be sent automatically.',
        actionText: 'Reconnect Calendar',
        actionVariant: 'destructive' as const
      };
    }
    
    if (needsCalendarAuth) {
      return {
        variant: 'default' as const,
        icon: <AlertCircle className="h-4 w-4 text-orange-500" />,
        title: 'Calendar Permission Needed',
        description: 'You need to grant calendar permissions to send meeting invitations automatically.',
        actionText: 'Grant Calendar Access',
        actionVariant: 'default' as const
      };
    }
    
    // Not connected at all
    return {
      variant: 'default' as const,
      icon: <AlertCircle className="h-4 w-4 text-orange-500" />,
      title: 'Calendar Not Connected',
      description: 'Connect your Google Calendar to automatically send meeting invitations to participants.',
      actionText: 'Connect Calendar',
      actionVariant: 'default' as const
    };
  };

  const alertContent = getAlertContent();

  return (
    <Alert variant={alertContent.variant} className={className}>
      {alertContent.icon}
      <AlertDescription>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {!compact && (
              <div className="font-medium mb-1">{alertContent.title}</div>
            )}
            <div className={compact ? 'text-sm' : ''}>
              {alertContent.description}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant={alertContent.actionVariant}
              size="sm"
              className="flex-shrink-0"
            >
              <Link to="/settings" className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {compact ? 'Settings' : alertContent.actionText}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </Button>
          </div>
        </div>
      </AlertDescription>
    </Alert>
  );
};

export default CalendarConnectionAlert;
