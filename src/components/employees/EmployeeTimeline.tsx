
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
  Users 
} from 'lucide-react';

interface TimelineEvent {
  id: string;
  type: 'meeting' | 'feedback' | 'performance_evaluation' | 'salary_change' | 'bonus' | 'non_jd_activity' | 'knowledge_sharing' | 'interview';
  title: string;
  description: string;
  date: string;
  category?: string;
  person?: string;
}

const EmployeeTimeline = () => {
  const events: TimelineEvent[] = [
    {
      id: '1',
      type: 'meeting',
      title: 'Weekly 1:1 with Igor Ginoski',
      description: 'Discussed current project progress and upcoming deliverables. Everything is moving forward!',
      date: 'Friday, 4:16PM',
      category: 'Management',
      person: 'Igor Ginoski'
    },
    {
      id: '2',
      type: 'feedback',
      title: 'Performance Feedback',
      description: 'Excellent work on the React components. Code quality has improved significantly.',
      date: 'Tuesday, 2:31PM',
      category: 'Development',
      person: 'Senior Developer'
    },
    {
      id: '3',
      type: 'knowledge_sharing',
      title: 'Tech Talk: Advanced React Patterns',
      description: 'Presented on React hooks and custom component patterns to the development team.',
      date: '1 week ago',
      category: 'Learning',
      person: 'Development Team'
    },
    {
      id: '4',
      type: 'performance_evaluation',
      title: 'Q4 Performance Review',
      description: 'Annual performance evaluation completed. Exceeded expectations in technical skills.',
      date: '2 weeks ago',
      category: 'HR',
      person: 'Aleksandra Veleva'
    },
    {
      id: '5',
      type: 'bonus',
      title: 'Performance Bonus Awarded',
      description: 'Received performance bonus for outstanding contribution to client project.',
      date: '3 weeks ago',
      category: 'Compensation',
      person: 'HR Department'
    },
    {
      id: '6',
      type: 'salary_change',
      title: 'Salary Adjustment',
      description: 'Annual salary review resulted in 8% increase effective from next month.',
      date: '1 month ago',
      category: 'Compensation',
      person: 'HR Department'
    }
  ];

  const getEventIcon = (type: string) => {
    switch (type) {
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
      case 'non_jd_activity':
        return <Activity className="w-4 h-4" />;
      case 'knowledge_sharing':
        return <BookOpen className="w-4 h-4" />;
      case 'interview':
        return <Users className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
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
      case 'non_jd_activity':
        return 'bg-gray-500';
      case 'knowledge_sharing':
        return 'bg-teal-500';
      case 'interview':
        return 'bg-indigo-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'meeting':
        return 'Meeting';
      case 'feedback':
        return 'Feedback';
      case 'performance_evaluation':
        return 'Performance Evaluation';
      case 'salary_change':
        return 'Salary Change';
      case 'bonus':
        return 'Bonus';
      case 'non_jd_activity':
        return 'Non JD Activity';
      case 'knowledge_sharing':
        return 'Knowledge Sharing';
      case 'interview':
        return 'Interview';
      default:
        return 'Event';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Employee Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gray-200"></div>
          
          <div className="space-y-6">
            {events.map((event, index) => (
              <div key={event.id} className="relative flex items-start space-x-4">
                {/* Timeline dot with icon */}
                <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full ${getEventColor(event.type)} text-white flex-shrink-0`}>
                  {getEventIcon(event.type)}
                </div>
                
                {/* Event content */}
                <div className="flex-1 min-w-0 pb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-medium text-gray-900">{event.title}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {getTypeLabel(event.type)}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">{event.date}</span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    {event.category && (
                      <span className="flex items-center space-x-1">
                        <span>{event.category}</span>
                      </span>
                    )}
                    {event.person && (
                      <span className="flex items-center space-x-1">
                        <span>• {event.person}</span>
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
