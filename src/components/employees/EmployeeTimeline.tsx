
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Calendar, 
  MessageSquare, 
  Award, 
  DollarSign, 
  Gift, 
  Activity, 
  BookOpen, 
  Users,
  HelpCircle
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, parseISO } from 'date-fns';

interface TimelineEvent {
  id: string;
  event_type: string;
  title: string;
  description: string | null;
  event_date: string;
  category: string | null;
  related_person_name: string | null;
}

interface EmployeeTimelineProps {
  employeeId: string;
}

const fetchTimelineEvents = async (employeeId: string): Promise<TimelineEvent[]> => {
  console.log('Fetching timeline events for employee:', employeeId);
  
  const { data, error } = await supabase
    .from('employee_timeline_events')
    .select('*')
    .eq('employee_id', employeeId)
    .order('event_date', { ascending: false });

  if (error) {
    console.error('Error fetching timeline events:', error);
    throw error;
  }
  
  console.log('Timeline events fetched:', data);
  return data || [];
};

const EmployeeTimeline: React.FC<EmployeeTimelineProps> = ({ employeeId }) => {
  const { data: events, isLoading, error } = useQuery({
    queryKey: ['timelineEvents', employeeId],
    queryFn: () => fetchTimelineEvents(employeeId),
    enabled: !!employeeId,
  });

  console.log('Timeline component state:', { events, isLoading, error, employeeId });

  const getEventIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'meeting':
        return <Calendar className="w-4 h-4" />;
      case 'feedback':
        return <MessageSquare className="w-4 h-4" />;
      case 'performance_evaluation':
      case 'performance evaluation':
        return <Award className="w-4 h-4" />;
      case 'salary_change':
      case 'salary change':
        return <DollarSign className="w-4 h-4" />;
      case 'bonus':
        return <Gift className="w-4 h-4" />;
      case 'non_jd_activity':
      case 'non jd activity':
        return <Activity className="w-4 h-4" />;
      case 'knowledge_sharing':
      case 'knowledge sharing':
        return <BookOpen className="w-4 h-4" />;
      case 'interview':
        return <Users className="w-4 h-4" />;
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
      case 'performance evaluation':
        return 'bg-purple-500';
      case 'salary_change':
      case 'salary change':
        return 'bg-yellow-500';
      case 'bonus':
        return 'bg-pink-500';
      case 'non_jd_activity':
      case 'non jd activity':
        return 'bg-gray-500';
      case 'knowledge_sharing':
      case 'knowledge sharing':
        return 'bg-teal-500';
      case 'interview':
        return 'bg-indigo-500';
      default:
        return 'bg-stone-500';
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
      return format(parseISO(dateString), "MMMM d, yyyy 'at' h:mm a");
    } catch (e) {
      console.error('Error formatting date:', e);
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Employee Timeline</CardTitle>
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
    console.error('Timeline error:', error);
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Employee Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Error loading timeline events: {error.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  if (!events || events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Employee Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">No timeline events recorded for this employee yet.</p>
          <p className="text-sm text-gray-400 mt-2">Employee ID: {employeeId}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Employee Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          {events.length > 1 && <div className="absolute left-6 top-6 bottom-6 w-px bg-gray-200"></div>}
          
          <div className="space-y-6">
            {events.map((event) => (
              <div key={event.id} className="relative flex items-start space-x-4">
                {/* Timeline dot with icon */}
                <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full ${getEventColor(event.event_type)} text-white flex-shrink-0`}>
                  {getEventIcon(event.event_type)}
                </div>
                
                {/* Event content */}
                <div className="flex-1 min-w-0 pb-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-medium text-gray-900">{event.title}</h3>
                      <Badge variant="secondary" className="text-xs whitespace-nowrap">
                        {formatEventType(event.event_type)}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500 whitespace-nowrap">{formatDate(event.event_date)}</span>
                  </div>
                  
                  {event.description && <p className="text-sm text-gray-600 mb-2">{event.description}</p>}
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    {event.category && (
                      <span className="flex items-center space-x-1">
                        <span>{event.category}</span>
                      </span>
                    )}
                    {event.related_person_name && (
                      <span className="flex items-center space-x-1">
                        {event.category && <span>•</span>}
                        <span>{event.related_person_name}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeeTimeline;
