import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

import { useWeeklyReportData, EmployeeStatusData } from '../hooks/useWeeklyReportData';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import SharedActionButtons from '../components/layout/SharedActionButtons';
import UserSwitcher from '../components/UserSwitcher';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Target,
  Lightbulb,
  Shield,
  BarChart3,
  Activity,
  Award,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  User,
  MessageSquare,
  Eye
} from 'lucide-react';

// Helper functions for week calculations (Tuesday to Tuesday)
const getWeekNumber = (date: Date): number => {
  // Adjust date to Tuesday-based week (Tuesday = 0, Monday = 6)
  const adjustedDate = new Date(date);
  adjustedDate.setDate(date.getDate() - ((date.getDay() + 5) % 7));
  
  const firstTuesdayOfYear = new Date(date.getFullYear(), 0, 1);
  const dayOfWeek = firstTuesdayOfYear.getDay();
  const daysToFirstTuesday = dayOfWeek <= 2 ? (2 - dayOfWeek) : (9 - dayOfWeek);
  firstTuesdayOfYear.setDate(firstTuesdayOfYear.getDate() + daysToFirstTuesday);
  
  const daysDiff = Math.floor((adjustedDate.getTime() - firstTuesdayOfYear.getTime()) / (24 * 60 * 60 * 1000));
  return Math.floor(daysDiff / 7) + 1;
};

const getWeekDateRange = (year: number, weekNumber: number): { start: Date; end: Date } => {
  // Find first Tuesday of the year
  const firstTuesdayOfYear = new Date(year, 0, 1);
  const dayOfWeek = firstTuesdayOfYear.getDay();
  const daysToFirstTuesday = dayOfWeek <= 2 ? (2 - dayOfWeek) : (9 - dayOfWeek);
  firstTuesdayOfYear.setDate(firstTuesdayOfYear.getDate() + daysToFirstTuesday);
  
  // Calculate start date (Tuesday of the given week)
  const startDate = new Date(firstTuesdayOfYear);
  startDate.setDate(firstTuesdayOfYear.getDate() + (weekNumber - 1) * 7);
  
  // End date is Monday of the following week
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);
  
  return { start: startDate, end: endDate };
};

const formatDateRange = (start: Date, end: Date): string => {
  const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
  const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
  const startDay = start.getDate();
  const endDay = end.getDate();
  
  if (startMonth === endMonth) {
    return `${startDay}-${endDay} ${startMonth}`;
  } else {
    return `${startDay} ${startMonth} - ${endDay} ${endMonth}`;
  }
};

interface EmployeeStatusCardProps {
  employee: EmployeeStatusData;
  statusColor: 'red' | 'yellow' | 'green';
}

  const EmployeeStatusCard = ({ employee, statusColor }: EmployeeStatusCardProps) => {
  const [showActionPoints, setShowActionPoints] = useState(false);
  
  const colorClasses = {
    red: {
      bg: 'bg-gradient-to-r from-red-50 to-red-100',
      border: 'border-red-200',
      icon: 'bg-red-100 text-red-600',
      badge: 'bg-red-100 text-red-800',
      text: 'text-red-900'
    },
    yellow: {
      bg: 'bg-gradient-to-r from-yellow-50 to-yellow-100',
      border: 'border-yellow-200',
      icon: 'bg-yellow-100 text-yellow-600',
      badge: 'bg-yellow-100 text-yellow-800',
      text: 'text-yellow-900'
    },
    green: {
      bg: 'bg-gradient-to-r from-green-50 to-green-100',
      border: 'border-green-200',
      icon: 'bg-green-100 text-green-600',
      badge: 'bg-green-100 text-green-800',
      text: 'text-green-900'
    }
  };

  const colors = colorClasses[statusColor];
  const actionPointsWithType = employee.actionPoints.map(item => ({ ...item, type: 'Action Point' }));
  const followupsWithType = employee.followups.map(item => ({ ...item, type: 'Follow-up' }));
  const allActionItems = [...actionPointsWithType, ...followupsWithType];
  const hasActionItems = allActionItems.length > 0;

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 ${colors.icon} rounded-full flex items-center justify-center`}>
            <User className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`font-semibold text-lg ${colors.text}`}>{employee.employeeName}</h3>
            <p className="text-sm text-gray-600">{employee.position} • {employee.department}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={colors.badge} variant="secondary">
                {employee.status.replace('_', ' ').toUpperCase()}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Meeting: {new Date(employee.meetingDate).toLocaleDateString()}
              </Badge>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-bold ${colors.text}`}>{employee.moodScore}</div>
          <div className="text-sm text-gray-600">Mood Score</div>
          {hasActionItems && (
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={() => setShowActionPoints(!showActionPoints)}
            >
              <Eye className="w-4 h-4 mr-2" />
              {showActionPoints ? 'Hide' : 'View'} Items ({allActionItems.length})
            </Button>
          )}
        </div>
      </div>

      {showActionPoints && hasActionItems && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="space-y-4">
            {allActionItems.map((item, index) => (
              <div key={index} className="bg-white p-4 rounded border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge 
                        variant="outline" 
                        className={`text-xs font-medium ${
                          item.type === 'Action Point' ? 'border-blue-300 text-blue-700 bg-blue-50' :
                          'border-purple-300 text-purple-700 bg-purple-50'
                        }`}
                      >
                        {item.type}
                      </Badge>
                    </div>
                    <div className="text-base font-medium text-gray-900 break-words">{item.title || `${item.type}`}</div>
                    {item.description && (
                      <div className="text-base text-gray-700 mt-2 break-words leading-relaxed">{item.description}</div>
                    )}
                    {item.notes && (
                      <div className="text-base text-gray-600 mt-2 italic break-words leading-relaxed">{item.notes}</div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 ml-4 flex-shrink-0">
                    {item.priority && (
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          item.priority === 'high' ? 'border-red-300 text-red-700' :
                          item.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                          'border-green-300 text-green-700'
                        }`}
                      >
                        P: {item.priority}
                      </Badge>
                    )}
                    {item.urgency && (
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          item.urgency === 'high' ? 'border-purple-300 text-purple-700' :
                          item.urgency === 'medium' ? 'border-orange-300 text-orange-700' :
                          'border-blue-300 text-blue-700'
                        }`}
                      >
                        U: {item.urgency}
                      </Badge>
                    )}
                    {item.status && (
                      <Badge 
                        className={`text-xs ${
                          item.status === 'completed' ? 'bg-green-100 text-green-800' :
                          item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {item.status}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!hasActionItems && (
        <div className="text-center py-4 text-gray-500">
          <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No action points or follow-ups recorded for this meeting</p>
        </div>
      )}
    </div>
  );
};

const WeeklyReport = () => {
  const { user, userRole, loading } = useAuth();
  
  // Week selection state
  const currentDate = new Date();
  const currentWeek = getWeekNumber(currentDate);
  const currentYear = currentDate.getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  
  // Calculate available weeks (show last 12 weeks including current)
  const getAvailableWeeks = () => {
    const weeks = [];
    const today = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const weekDate = new Date(today);
      weekDate.setDate(today.getDate() - (i * 7));
      const weekNum = getWeekNumber(weekDate);
      const year = weekDate.getFullYear();
      const { start, end } = getWeekDateRange(year, weekNum);
      
      weeks.push({
        week: weekNum,
        year: year,
        start,
        end,
        label: `W${weekNum}`,
        dateRange: formatDateRange(start, end),
        isCurrentWeek: weekNum === currentWeek && year === currentYear
      });
    }
    
    return weeks;
  };
  
  const availableWeeks = getAvailableWeeks();
  const selectedWeekData = availableWeeks.find(w => w.week === selectedWeek && w.year === selectedYear) || availableWeeks[availableWeeks.length - 1];

  // Fetch weekly report data for selected week
  const { data: weeklyData, isLoading: weeklyDataLoading, error: weeklyDataError } = useWeeklyReportData(
    selectedWeekData.start,
    selectedWeekData.end
  );



  // Show loading while data is being fetched
  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const handleWeekChange = (week: number, year: number) => {
    setSelectedWeek(week);
    setSelectedYear(year);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const currentIndex = availableWeeks.findIndex(w => w.week === selectedWeek && w.year === selectedYear);
    if (direction === 'prev' && currentIndex > 0) {
      const prevWeek = availableWeeks[currentIndex - 1];
      handleWeekChange(prevWeek.week, prevWeek.year);
    } else if (direction === 'next' && currentIndex < availableWeeks.length - 1) {
      const nextWeek = availableWeeks[currentIndex + 1];
      handleWeekChange(nextWeek.week, nextWeek.year);
    }
  };

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="mr-2" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">Weekly Report</h1>
                  <p className="text-gray-600">Weekly insights and analytics for people development</p>
                </div>
              </div>
            </div>

            {/* Week Selection Widget */}
            <Card className="mb-8 border-l-4 border-l-indigo-500">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <Calendar className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Report Period</CardTitle>
                      <CardDescription>
                        {selectedWeekData.label} ({selectedWeekData.dateRange}) • {selectedWeekData.isCurrentWeek ? 'Current Week' : 'Historical Data'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigateWeek('prev')}
                      disabled={availableWeeks.findIndex(w => w.week === selectedWeek && w.year === selectedYear) === 0}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigateWeek('next')}
                      disabled={availableWeeks.findIndex(w => w.week === selectedWeek && w.year === selectedYear) === availableWeeks.length - 1}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {availableWeeks.map((week) => (
                    <Button
                      key={`${week.year}-${week.week}`}
                      variant={week.week === selectedWeek && week.year === selectedYear ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleWeekChange(week.week, week.year)}
                      className={`min-w-fit ${week.isCurrentWeek ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">{week.label}</div>
                        <div className="text-xs opacity-75">{week.dateRange}</div>
                      </div>
                    </Button>
                  ))}
                </div>
                {selectedWeekData && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600">
                      <strong>Selected Period:</strong> Week {selectedWeekData.week} of {selectedWeekData.year} 
                      ({selectedWeekData.start.toLocaleDateString()} - {selectedWeekData.end.toLocaleDateString()})
                      {selectedWeekData.isCurrentWeek && (
                        <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-700 border-blue-200">
                          Current Week
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* GM Executive Summary Widget (#16) */}
            <Card className="mb-8 border-l-4 border-l-blue-500">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">GM Executive Summary</CardTitle>
                      <CardDescription>
                        Week of {selectedWeekData.start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {selectedWeekData.end.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} • {weeklyData?.peopleUnderCare || 0} People Under Care
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className={
                    weeklyData?.criticalCount > 0 
                      ? "bg-red-50 text-red-700 border-red-200"
                      : weeklyData?.actionNeededCount > 0 
                        ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                        : "bg-green-50 text-green-700 border-green-200"
                  }>
                    {weeklyData?.criticalCount > 0 
                      ? "Critical Issues Detected"
                      : weeklyData?.actionNeededCount > 0 
                        ? "Action Items Pending"
                        : "All Systems Healthy"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Key Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      {weeklyData?.trends.healthyChange >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    <div className="text-2xl font-bold text-green-900">
                      {weeklyDataLoading ? '...' : weeklyData?.healthyCount || 0}
                    </div>
                    <div className="text-sm text-green-700">Healthy Status</div>
                    <div className="text-xs text-green-600 mt-1">
                      {weeklyDataLoading ? '...' : 
                        weeklyData?.trends.healthyChange > 0 ? `+${weeklyData.trends.healthyChange} from last week` :
                        weeklyData?.trends.healthyChange < 0 ? `${weeklyData.trends.healthyChange} from last week` :
                        'Same as last week'
                      }
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      {weeklyData?.trends.actionNeededChange <= 0 ? (
                        <TrendingDown className="w-4 h-4 text-green-500" />
                      ) : (
                        <TrendingUp className="w-4 h-4 text-yellow-500" />
                      )}
                    </div>
                    <div className="text-2xl font-bold text-yellow-900">
                      {weeklyDataLoading ? '...' : weeklyData?.actionNeededCount || 0}
                    </div>
                    <div className="text-sm text-yellow-700">Action Needed</div>
                    <div className="text-xs text-yellow-600 mt-1">
                      {weeklyDataLoading ? '...' : 
                        weeklyData?.trends.actionNeededChange > 0 ? `+${weeklyData.trends.actionNeededChange} from last week` :
                        weeklyData?.trends.actionNeededChange < 0 ? `${weeklyData.trends.actionNeededChange} from last week` :
                        'Same as last week'
                      }
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
                    <div className="flex items-center justify-between mb-2">
                      <Shield className="w-5 h-5 text-red-600" />
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    </div>
                    <div className="text-2xl font-bold text-red-900">
                      {weeklyDataLoading ? '...' : weeklyData?.criticalCount || 0}
                    </div>
                    <div className="text-sm text-red-700">Critical</div>
                    <div className="text-xs text-red-600 mt-1">
                      {weeklyDataLoading ? '...' : 
                        weeklyData?.criticalCount > 0 ? 'Immediate attention' :
                        weeklyData?.trends.criticalChange < 0 ? 'Improved from last week' :
                        'No critical issues'
                      }
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <Activity className="w-5 h-5 text-blue-600" />
                      {weeklyData?.trends.moodChange >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-blue-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    <div className="text-2xl font-bold text-blue-900">
                      {weeklyDataLoading ? '...' : weeklyData?.avgMoodScore || 0}
                    </div>
                    <div className="text-sm text-blue-700">Avg Mood Score</div>
                    <div className="text-xs text-blue-600 mt-1">
                      {weeklyDataLoading ? '...' : 
                        weeklyData?.trends.moodChange > 0 ? `+${weeklyData.trends.moodChange} improvement` :
                        weeklyData?.trends.moodChange < 0 ? `${weeklyData.trends.moodChange} decline` :
                        'No change from last week'
                      }
                    </div>
                  </div>
                </div>

                {/* Critical Alerts */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <h3 className="font-semibold text-red-900">Critical Alerts Requiring GM Attention</h3>
                  </div>
                  {weeklyDataLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-pulse text-gray-500">Loading alerts...</div>
                    </div>
                  ) : weeklyData?.criticalAlerts.length > 0 ? (
                    <div className="space-y-2">
                      {weeklyData.criticalAlerts.map((alert, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded border border-red-100">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${
                              alert.severity === 'critical' ? 'bg-red-500' : 'bg-yellow-500'
                            }`}></div>
                            <span className="font-medium">{alert.employeeName} - {alert.department}</span>
                            <Badge 
                              variant={alert.severity === 'critical' ? "destructive" : "outline"} 
                              className="text-xs"
                            >
                              {alert.severity === 'critical' ? 'Critical' : 'Warning'}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600">{alert.description}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 bg-white rounded border border-green-200">
                      <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                      <div className="text-green-700 font-medium">No Critical Alerts</div>
                      <div className="text-sm text-green-600">All team members are in good standing</div>
                    </div>
                  )}
                </div>

                {/* Key Insights */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-yellow-500" />
                      Key Insights This Week
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                        <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5" />
                        <div className="text-sm">
                          <div className="font-medium text-blue-900">Engineering team showing strong recovery</div>
                          <div className="text-blue-700">5 people moved from Action to Healthy status</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                        <Award className="w-4 h-4 text-green-600 mt-0.5" />
                        <div className="text-sm">
                          <div className="font-medium text-green-900">New manager onboarding success</div>
                          <div className="text-green-700">Sarah Chen's team shows 95% satisfaction</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                        <Clock className="w-4 h-4 text-yellow-600 mt-0.5" />
                        <div className="text-sm">
                          <div className="font-medium text-yellow-900">Meeting frequency optimization needed</div>
                          <div className="text-yellow-700">Design team requires 20% more frequent check-ins</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Target className="w-5 h-5 text-green-500" />
                      Recommended Actions
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border-l-4 border-red-400">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                        <div className="text-sm">
                          <div className="font-medium text-red-900">Immediate: Schedule emergency 1:1 with Alex Rodriguez</div>
                          <div className="text-red-700">Consider workload redistribution or team change</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                        <div className="text-sm">
                          <div className="font-medium text-orange-900">This Week: Increase Design team meeting frequency</div>
                          <div className="text-orange-700">Move from bi-weekly to weekly check-ins</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="text-sm">
                          <div className="font-medium text-blue-900">Strategic: Replicate Engineering success model</div>
                          <div className="text-blue-700">Apply successful intervention patterns to other teams</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Tracking */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-500" />
                    Weekly Progress Tracking
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Meeting Completion Rate</span>
                        <span className="font-medium">
                          {weeklyDataLoading ? '...' : `${weeklyData?.meetingCompletionRate || 0}%`}
                        </span>
                      </div>
                      <Progress value={weeklyData?.meetingCompletionRate || 0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Action Items Resolved</span>
                        <span className="font-medium">
                          {weeklyDataLoading ? '...' : `${weeklyData?.actionItemsResolvedRate || 0}%`}
                        </span>
                      </div>
                      <Progress value={weeklyData?.actionItemsResolvedRate || 0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>People Development Goals</span>
                        <span className="font-medium">
                          {weeklyDataLoading ? '...' : 
                            weeklyData?.actionItems.total > 0 
                              ? `${Math.round(((weeklyData.actionItems.total - weeklyData.actionItems.overdue) / weeklyData.actionItems.total) * 100)}%`
                              : '100%'
                          }
                        </span>
                      </div>
                      <Progress 
                        value={
                          weeklyData?.actionItems.total > 0 
                            ? Math.round(((weeklyData.actionItems.total - weeklyData.actionItems.overdue) / weeklyData.actionItems.total) * 100)
                            : 100
                        } 
                        className="h-2" 
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Employee Status Components */}
            <div className="space-y-6">
              {/* Critical Employees */}
              <Card className="border-l-4 border-l-red-500">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <CardTitle className="text-xl text-red-900">Status: Critical</CardTitle>
                        <CardDescription>
                          Employees requiring immediate attention • {weeklyData?.employeesByStatus.critical.length || 0} employee(s)
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="destructive">
                      {weeklyData?.employeesByStatus.critical.length || 0} Critical
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {weeklyDataLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-gray-500">Loading critical employees...</div>
                    </div>
                  ) : weeklyData?.employeesByStatus.critical.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                      <p className="text-lg font-medium text-green-700">No Critical employees to be reported</p>
                      <p className="text-sm text-gray-600">All employees in the selected week are in good standing</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {weeklyData?.employeesByStatus.critical.map((employee, index) => (
                        <EmployeeStatusCard 
                          key={`${employee.employeeId}-${employee.meetingId}`}
                          employee={employee} 
                          statusColor="red"
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Needed Employees */}
              <Card className="border-l-4 border-l-yellow-500">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <Clock className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div>
                        <CardTitle className="text-xl text-yellow-900">Status: Action Needed</CardTitle>
                        <CardDescription>
                          Employees requiring follow-up actions • {weeklyData?.employeesByStatus.action_needed.length || 0} employee(s)
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {weeklyData?.employeesByStatus.action_needed.length || 0} Action Needed
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {weeklyDataLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-gray-500">Loading action needed employees...</div>
                    </div>
                  ) : weeklyData?.employeesByStatus.action_needed.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                      <p className="text-lg font-medium text-green-700">No Action Needed employees to be reported</p>
                      <p className="text-sm text-gray-600">All employees are either healthy or have been addressed</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {weeklyData?.employeesByStatus.action_needed.map((employee, index) => (
                        <EmployeeStatusCard 
                          key={`${employee.employeeId}-${employee.meetingId}`}
                          employee={employee} 
                          statusColor="yellow"
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Healthy Employees */}
              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-xl text-green-900">Status: Healthy</CardTitle>
                        <CardDescription>
                          Employees in good standing • {weeklyData?.employeesByStatus.healthy.length || 0} employee(s)
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      {weeklyData?.employeesByStatus.healthy.length || 0} Healthy
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {weeklyDataLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-gray-500">Loading healthy employees...</div>
                    </div>
                  ) : weeklyData?.employeesByStatus.healthy.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-yellow-500" />
                      <p className="text-lg font-medium text-yellow-700">No Healthy employees to be reported</p>
                      <p className="text-sm text-gray-600">This may indicate issues that need attention</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {weeklyData?.employeesByStatus.healthy.map((employee, index) => (
                        <EmployeeStatusCard 
                          key={`${employee.employeeId}-${employee.meetingId}`}
                          employee={employee} 
                          statusColor="green"
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default WeeklyReport; 