import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Calendar, 
  MessageSquare, 
  Award, 
  DollarSign, 
  Gift, 
  BookOpen, 
  TrendingUp,
  AlertTriangle,
  Star,
  HelpCircle
} from 'lucide-react';
import { useEventsByEmployee } from '@/hooks/useEvents';
import { format, parseISO } from 'date-fns';

interface EventsListProps {
  employeeId: string;
}

const EventsList: React.FC<EventsListProps> = ({ employeeId }) => {
  const { data: events, isLoading, error } = useEventsByEmployee(employeeId);

  const getEventIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'meeting':
        return <Calendar className="w-4 h-4" />;
      case 'feedback':
        return <MessageSquare className="w-4 h-4" />;
      case 'performance_evaluation':
        return <Award className="w-4 h-4" />;
      case 'salary_change':
        return <DollarSign className="w-4 h-4" />;
      case 'bonus':
        return <Gift className="w-4 h-4" />;
      case 'training':
        return <BookOpen className="w-4 h-4" />;
      case 'promotion':
        return <TrendingUp className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      case 'recognition':
        return <Star className="w-4 h-4" />;
      default:
        return <HelpCircle className="w-4 h-4" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'meeting':
        return 'bg-blue-500';
      case 'feedback':
        return 'bg-green-500';
      case 'performance_evaluation':
        return 'bg-purple-500';
      case 'salary_change':
        return 'bg-yellow-500';
      case 'bonus':
        return 'bg-pink-500';
      case 'training':
        return 'bg-teal-500';
      case 'promotion':
        return 'bg-emerald-500';
      case 'warning':
        return 'bg-red-500';
      case 'recognition':
        return 'bg-amber-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatEventType = (type: string) => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), "MMMM d, yyyy");
    } catch (e) {
      console.error('Error formatting date:', e);
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Employee Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 animate-pulse"></div>
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    console.error('Events error:', error);
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Employee Events</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Error loading events: {error.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  if (!events || events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Employee Events</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">No events recorded for this employee yet.</p>
          <p className="text-sm text-gray-400 mt-2">Use the "Add Event" button to record employee events.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Employee Events</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="flex items-start space-x-4 p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
              {/* Event icon */}
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${getEventColor(event.event_type)} text-white flex-shrink-0`}>
                {getEventIcon(event.event_type)}
              </div>
              
              {/* Event content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-xs">
                      {formatEventType(event.event_type)}
                    </Badge>
                  </div>
                  <span className="text-sm text-gray-500">{formatDate(event.event_date)}</span>
                </div>
                
                {event.description && (
                  <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                )}
                
                {event.related_person_name && (
                  <div className="text-xs text-gray-500">
                    Related to: {event.related_person_name}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default EventsList; 