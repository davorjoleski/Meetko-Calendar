import React, { useRef, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea, ScrollBar } from '../ui/scroll-area';
import { Button } from '../ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Target,
  Star,
  Users,
  BookOpen,
  Zap,
  ChevronLeft,
  ChevronRight,
  Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';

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

interface EmployeePerformanceTimelineProps {
  employeeId?: string;
}

const EmployeePerformanceTimeline: React.FC<EmployeePerformanceTimelineProps> = ({ employeeId }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeEvent, setActiveEvent] = useState<string | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  // Check if this is the critical performance employee
  const isCriticalEmployee = employeeId === 'dd2b19e0-e14b-4a52-9255-51b64914bea5';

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
        return 'from-blue-500 to-blue-600';
      case 'achievement':
        return 'from-yellow-500 to-amber-500';
      case 'training':
        return 'from-green-500 to-emerald-500';
      case 'promotion':
        return 'from-purple-500 to-violet-500';
      case 'project':
        return 'from-indigo-500 to-blue-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getEventBorder = (type: string) => {
    switch (type) {
      case 'evaluation':
        return 'border-blue-200';
      case 'achievement':
        return 'border-yellow-200';
      case 'training':
        return 'border-green-200';
      case 'promotion':
        return 'border-purple-200';
      case 'project':
        return 'border-indigo-200';
      default:
        return 'border-gray-200';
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
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-600" />;
    return null;
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -400, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 400, behavior: 'smooth' });
    }
  };

  const scrollToCurrent = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ 
        left: scrollRef.current.scrollWidth, 
        behavior: 'smooth' 
      });
    }
  };

  // Auto-scroll to current level and trigger confetti/crying animation on mount
  useEffect(() => {
    if (scrollRef.current && !hasAnimated) {
      // Scroll to the end (current level)
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
      }, 100);

      // Trigger animation based on performance level
      setTimeout(() => {
        if (isCriticalEmployee) {
          // Trigger crying effect for critical performance
          const cryingColors = ['#dc2626', '#991b1b', '#7f1d1d'];
          
          // Multiple bursts for crying effect
          const cryingAnimation = () => {
            confetti({
              particleCount: 30,
              spread: 40,
              origin: { y: 0.8, x: 0.8 },
              colors: cryingColors,
              gravity: 1.5,
              scalar: 0.8,
              shapes: ['circle']
            });
          };
          
          // Create multiple crying bursts
          cryingAnimation();
          setTimeout(cryingAnimation, 300);
          setTimeout(cryingAnimation, 600);
        } else {
          // Trigger confetti for excellence standard
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6, x: 0.8 },
            colors: ['#FFD700', '#FFA500', '#FF6347', '#32CD32', '#4169E1']
          });
        }
        setHasAnimated(true);
      }, 800);
    }
  }, [hasAnimated, isCriticalEmployee]);

  return (
    <Card className="mb-8 overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50/30 border-0 shadow-xl">
      <CardHeader className="bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Performance Journey Timeline
              </CardTitle>
              <p className="text-sm text-gray-500 mt-1">24-month performance evolution & milestones</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
              Last 24 Months
            </Badge>
            <div className="flex space-x-1">
              <Button variant="outline" size="sm" onClick={scrollLeft} className="h-8 w-8 p-0">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={scrollToCurrent} className="h-8 px-3 text-xs">
                Current
              </Button>
              <Button variant="outline" size="sm" onClick={scrollRight} className="h-8 w-8 p-0">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="relative">
          {/* Timeline Progress Bar */}
          <div className="absolute top-20 left-8 right-8 h-1 bg-gradient-to-r from-blue-200 via-purple-200 via-green-200 to-yellow-200 rounded-full z-0"></div>
          
          {/* Horizontal Scrollable Container */}
          <div 
            ref={scrollRef}
            className="flex overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 pb-8 pt-6"
            style={{ scrollbarWidth: 'thin' }}
          >
            <div className="flex space-x-8 px-8 min-w-max">
              {performanceData.map((event, index) => (
                <div key={event.id} className="relative flex flex-col items-center">
                  {/* Timeline Dot with Pulse Animation */}
                  <div className="relative z-10 mb-6">
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-r ${getEventColor(event.type)} opacity-20 animate-pulse scale-125`}></div>
                    <div 
                      className={`relative flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${getEventColor(event.type)} text-white shadow-2xl ring-4 ring-white cursor-pointer transform transition-all duration-300 hover:scale-110 hover:shadow-3xl`}
                      onMouseEnter={() => setActiveEvent(event.id)}
                      onMouseLeave={() => setActiveEvent(null)}
                    >
                      {getEventIcon(event.type)}
                    </div>
                    {/* Connection Line to Next Event */}
                    {index < performanceData.length - 1 && (
                      <div className="absolute top-8 left-16 w-8 h-0.5 bg-gradient-to-r from-gray-300 to-gray-200"></div>
                    )}
                  </div>
                  
                  {/* Event Card */}
                  <div 
                    className={`w-80 transition-all duration-500 transform ${
                      activeEvent === event.id ? 'scale-105 -translate-y-2' : ''
                    }`}
                  >
                    <div className={`bg-white rounded-2xl shadow-xl border-2 ${getEventBorder(event.type)} overflow-hidden hover:shadow-2xl transition-all duration-300 backdrop-blur-sm bg-white/95`}>
                      {/* Card Header with Gradient */}
                      <div className={`h-2 bg-gradient-to-r ${getEventColor(event.type)}`}></div>
                      
                      <div className="p-6">
                        {/* Date and Type Header */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline" className="text-xs font-bold bg-gray-50 border-gray-200">
                              {event.month} {event.year}
                            </Badge>
                            <Badge className={`text-xs bg-gradient-to-r ${getEventColor(event.type)} text-white border-0`}>
                              {getTypeLabel(event.type)}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getTrendIcon(event.trend)}
                            {event.score && (
                              <div className="text-right">
                                <div className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                                  {event.score}
                                </div>
                                <div className="text-xs text-gray-500">Score</div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Title and Description */}
                        <div className="mb-4">
                          <h3 className="font-bold text-gray-900 mb-2 text-lg leading-tight">
                            {event.title}
                          </h3>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {event.description}
                          </p>
                        </div>
                        
                        {/* Skills Performance Breakdown */}
                        {event.skills && (
                          <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-4 border border-gray-100">
                            <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center">
                              <Target className="w-4 h-4 mr-2 text-blue-500" />
                              Skills Performance
                            </h4>
                            <div className="grid grid-cols-2 gap-4">
                              {Object.entries(event.skills).map(([skill, score]) => (
                                <div key={skill} className="text-center">
                                  <div className="relative w-14 h-14 mx-auto mb-2">
                                    {/* Background Circle */}
                                    <svg className="w-14 h-14 transform -rotate-90" viewBox="0 0 36 36">
                                      <path
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="#e5e7eb"
                                        strokeWidth="2"
                                      />
                                      <path
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke={score >= 90 ? "#10b981" : score >= 85 ? "#3b82f6" : "#f59e0b"}
                                        strokeWidth="3"
                                        strokeDasharray={`${score}, 100`}
                                        strokeLinecap="round"
                                        className="drop-shadow-sm"
                                      />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <span className="text-sm font-bold text-gray-800">{score}</span>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-600 font-medium capitalize">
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
                </div>
              ))}
              
              {/* Timeline End Marker - Enhanced with Gold Theme or Critical Red Theme */}
              <div className="relative flex flex-col items-center">
                <div className="relative z-10 mb-6">
                  {isCriticalEmployee ? (
                    <>
                      {/* Critical Performance - Red with Crying Animation */}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500 via-red-600 to-red-700 opacity-30 animate-pulse scale-150 blur-sm"></div>
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500 via-red-600 to-red-700 opacity-20 animate-pulse scale-125"></div>
                      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-red-500 via-red-600 to-red-700 text-white shadow-2xl ring-4 ring-red-200 relative overflow-hidden animate-bounce">
                        {/* Crying Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="text-xl">😢</div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Excellence Standard - Golden Glow Effect */}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 opacity-30 animate-pulse scale-150 blur-sm"></div>
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 opacity-20 animate-pulse scale-125"></div>
                      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 text-white shadow-2xl ring-4 ring-yellow-200 relative overflow-hidden">
                        {/* Golden Shimmer Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                        <Star className="w-8 h-8 relative z-10" />
                      </div>
                    </>
                  )}
                </div>
                <div className="w-80">
                  <div className={`${
                    isCriticalEmployee 
                      ? 'bg-gradient-to-br from-red-50 via-red-100 to-red-200 border-2 border-red-400' 
                      : 'bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 border-2 border-yellow-300'
                  } rounded-2xl p-6 text-center relative overflow-hidden`}>
                    {/* Background Pattern */}
                    <div className={`absolute inset-0 ${
                      isCriticalEmployee 
                        ? 'bg-gradient-to-br from-red-100/50 to-red-200/50' 
                        : 'bg-gradient-to-br from-yellow-100/50 to-amber-100/50'
                    } opacity-50`}></div>
                    <div className={`absolute top-0 left-0 w-full h-1 ${
                      isCriticalEmployee 
                        ? 'bg-gradient-to-r from-red-500 via-red-600 to-red-700' 
                        : 'bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500'
                    }`}></div>
                    
                    <div className="relative z-10">
                      <div className={`text-xl font-bold ${
                        isCriticalEmployee 
                          ? 'bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent' 
                          : 'bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent'
                      } mb-2`}>
                        Current Level
                      </div>
                      <div className={`text-sm ${
                        isCriticalEmployee ? 'text-red-700' : 'text-amber-700'
                      } mb-4`}>
                        {isCriticalEmployee ? 'Critical Performance - Needs Immediate Attention' : 'Peak Performance Achieved'}
                      </div>
                      <div className="flex justify-center">
                        <Badge className={`${
                          isCriticalEmployee 
                            ? 'bg-gradient-to-r from-red-500 via-red-600 to-red-700 text-white border-red-400' 
                            : 'bg-gradient-to-r from-yellow-500 via-yellow-600 to-amber-600 text-white border-yellow-400'
                        } shadow-lg`}>
                          {isCriticalEmployee ? (
                            <>
                              <span className="mr-1">⚠️</span>
                              Critical
                            </>
                          ) : (
                            <>
                              <Star className="w-3 h-3 mr-1" />
                              Excellence Standard
                            </>
                          )}
                        </Badge>
                      </div>
                      
                      {/* Achievement Stars or Warning Icons */}
                      <div className="flex justify-center mt-4 space-x-1">
                        {isCriticalEmployee ? (
                          [...Array(3)].map((_, i) => (
                            <div key={i} className="w-4 h-4 text-red-500 animate-pulse">
                              ⚠️
                            </div>
                          ))
                        ) : (
                          [...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className="w-4 h-4 text-yellow-500 fill-yellow-400" 
                            />
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Scroll Indicators */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {[...Array(Math.ceil(performanceData.length / 3))].map((_, i) => (
              <div key={i} className="w-2 h-2 rounded-full bg-gray-300"></div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeePerformanceTimeline;
