
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Target,
  Star,
  Users,
  BookOpen,
  Zap
} from 'lucide-react';

interface PerformanceEvent {
  id: string;
  date: string;
  month: string;
  year: string;
  type: 'evaluation' | 'achievement' | 'training' | 'promotion' | 'project';
  title: string;
  description: string;
  score?: number;
  skills?: {
    leadership: number;
    communication: number;
    technical: number;
    problemSolving: number;
  };
  trend: 'up' | 'down' | 'stable';
}

const EmployeePerformanceTimeline = () => {
  const performanceData: PerformanceEvent[] = [
    {
      id: '1',
      date: '2023-01-15',
      month: 'Jan',
      year: '2023',
      type: 'evaluation',
      title: 'Q4 2022 Performance Review',
      description: 'Annual performance evaluation with strong results',
      score: 85,
      skills: { leadership: 82, communication: 88, technical: 83, problemSolving: 87 },
      trend: 'up'
    },
    {
      id: '2',
      date: '2023-03-10',
      month: 'Mar',
      year: '2023',
      type: 'training',
      title: 'Leadership Development Program',
      description: 'Completed advanced leadership training certification',
      trend: 'up'
    },
    {
      id: '3',
      date: '2023-06-20',
      month: 'Jun',
      year: '2023',
      type: 'achievement',
      title: 'Project Excellence Award',
      description: 'Recognized for outstanding project delivery and team collaboration',
      trend: 'up'
    },
    {
      id: '4',
      date: '2023-07-15',
      month: 'Jul',
      year: '2023',
      type: 'evaluation',
      title: 'Mid-Year Review',
      description: 'Strong performance with areas for technical growth',
      score: 88,
      skills: { leadership: 89, communication: 91, technical: 85, problemSolving: 87 },
      trend: 'up'
    },
    {
      id: '5',
      date: '2023-09-05',
      month: 'Sep',
      year: '2023',
      type: 'project',
      title: 'Led Digital Transformation Initiative',
      description: 'Successfully managed cross-functional team of 12 members',
      trend: 'up'
    },
    {
      id: '6',
      date: '2023-12-10',
      month: 'Dec',
      year: '2023',
      type: 'promotion',
      title: 'Promoted to Senior Manager',
      description: 'Recognition of exceptional leadership and results delivery',
      trend: 'up'
    },
    {
      id: '7',
      date: '2024-01-20',
      month: 'Jan',
      year: '2024',
      type: 'evaluation',
      title: 'Q4 2023 Performance Review',
      description: 'Exceptional performance across all metrics',
      score: 92,
      skills: { leadership: 94, communication: 93, technical: 89, problemSolving: 92 },
      trend: 'up'
    },
    {
      id: '8',
      date: '2024-04-15',
      month: 'Apr',
      year: '2024',
      type: 'training',
      title: 'Advanced Technical Certification',
      description: 'Completed cloud architecture specialization',
      trend: 'up'
    },
    {
      id: '9',
      date: '2024-07-10',
      month: 'Jul',
      year: '2024',
      type: 'evaluation',
      title: 'Mid-Year Review 2024',
      description: 'Consistently high performance with strategic impact',
      score: 94,
      skills: { leadership: 95, communication: 94, technical: 92, problemSolving: 95 },
      trend: 'up'
    },
    {
      id: '10',
      date: '2024-10-05',
      month: 'Oct',
      year: '2024',
      type: 'achievement',
      title: 'Innovation Award Winner',
      description: 'Recognized for breakthrough solution improving efficiency by 40%',
      trend: 'up'
    }
  ];

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'evaluation':
        return <Target className="w-5 h-5" />;
      case 'achievement':
        return <Award className="w-5 h-5" />;
      case 'training':
        return <BookOpen className="w-5 h-5" />;
      case 'promotion':
        return <Star className="w-5 h-5" />;
      case 'project':
        return <Users className="w-5 h-5" />;
      default:
        return <Zap className="w-5 h-5" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'evaluation':
        return 'bg-blue-500';
      case 'achievement':
        return 'bg-yellow-500';
      case 'training':
        return 'bg-green-500';
      case 'promotion':
        return 'bg-purple-500';
      case 'project':
        return 'bg-indigo-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'evaluation':
        return 'Performance Review';
      case 'achievement':
        return 'Achievement';
      case 'training':
        return 'Training';
      case 'promotion':
        return 'Career Milestone';
      case 'project':
        return 'Project Leadership';
      default:
        return 'Event';
    }
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-500" />;
    return null;
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="text-xl font-semibold flex items-center">
          Performance Journey Timeline
          <Badge variant="secondary" className="ml-3">Last 24 Months</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Main Timeline Line */}
          <div className="absolute left-8 top-8 bottom-8 w-1 bg-gradient-to-b from-blue-200 via-purple-200 to-green-200 rounded-full"></div>
          
          {/* Timeline Events */}
          <div className="space-y-8">
            {performanceData.map((event, index) => (
              <div key={event.id} className="relative flex items-start">
                {/* Timeline Dot */}
                <div className={`relative z-10 flex items-center justify-center w-16 h-16 rounded-full ${getEventColor(event.type)} text-white shadow-lg ring-4 ring-white`}>
                  {getEventIcon(event.type)}
                </div>
                
                {/* Event Content */}
                <div className="ml-8 flex-1">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Badge variant="outline" className="text-xs font-medium">
                          {event.month} {event.year}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {getTypeLabel(event.type)}
                        </Badge>
                        {getTrendIcon(event.trend)}
                      </div>
                      {event.score && (
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">{event.score}</div>
                          <div className="text-xs text-gray-500">Overall Score</div>
                        </div>
                      )}
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-2">{event.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">{event.description}</p>
                    
                    {/* Skills Breakdown for Evaluations */}
                    {event.skills && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Skills Performance</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {Object.entries(event.skills).map(([skill, score]) => (
                            <div key={skill} className="text-center">
                              <div className="relative w-12 h-12 mx-auto mb-2">
                                <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                                  <path
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="#e5e7eb"
                                    strokeWidth="2"
                                  />
                                  <path
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke={score >= 90 ? "#10b981" : score >= 80 ? "#3b82f6" : "#f59e0b"}
                                    strokeWidth="2"
                                    strokeDasharray={`${score}, 100`}
                                  />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <span className="text-xs font-semibold">{score}</span>
                                </div>
                              </div>
                              <div className="text-xs text-gray-600 capitalize">
                                {skill.replace(/([A-Z])/g, ' $1').trim()}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Timeline End */}
          <div className="relative flex items-center justify-center mt-8">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
              <Star className="w-6 h-6" />
            </div>
            <div className="ml-4 text-sm text-gray-500">Current Performance Level</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeePerformanceTimeline;
