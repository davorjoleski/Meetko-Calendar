import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Heart, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Calendar,
  AlertTriangle,
  Smile,
  Star,
  Activity
} from 'lucide-react';
import { useMoodData, TimeRange } from '@/hooks/useMoodData';
import { useEmployees } from '@/hooks/useEmployees';
import { useMeetings } from '@/hooks/useMeetings';
import MoodChart from '@/components/dashboard/MoodChart';
import PeopleMoodChart from '@/components/dashboard/PeopleMoodChart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

const PeopleDeveloperDashboard = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('last-6-months');
  const { data: moodData } = useMoodData(timeRange);
  const { data: employees = [] } = useEmployees();
  const { data: meetings = [] } = useMeetings();

  // Calculate wellness metrics
  const totalEmployees = employees.length;
  const recentMeetings = meetings.filter(m => {
    const meetingDate = new Date(m.date);
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    return meetingDate >= lastWeek;
  });

  const averageMood = recentMeetings.length > 0 
    ? recentMeetings.reduce((sum, m) => sum + (m.mood_score || 0), 0) / recentMeetings.length 
    : 0;

  const happyEmployees = recentMeetings.filter(m => (m.mood_score || 0) >= 4).length;
  const concernedEmployees = recentMeetings.filter(m => (m.mood_score || 0) <= 2).length;

  // Wellness distribution data
  const wellnessDistribution = [
    { name: 'Excellent', value: recentMeetings.filter(m => (m.mood_score || 0) === 5).length, color: 'hsl(var(--chart-1))' },
    { name: 'Good', value: recentMeetings.filter(m => (m.mood_score || 0) === 4).length, color: 'hsl(var(--chart-2))' },
    { name: 'Neutral', value: recentMeetings.filter(m => (m.mood_score || 0) === 3).length, color: 'hsl(var(--chart-3))' },
    { name: 'Concerned', value: recentMeetings.filter(m => (m.mood_score || 0) === 2).length, color: 'hsl(var(--chart-4))' },
    { name: 'Poor', value: recentMeetings.filter(m => (m.mood_score || 0) === 1).length, color: 'hsl(var(--chart-5))' },
  ];

  // Trend data for the last 30 days
  const trendData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const dayMeetings = meetings.filter(m => {
      const meetingDate = new Date(m.date);
      return meetingDate.toDateString() === date.toDateString();
    });
    const avgMood = dayMeetings.length > 0 
      ? dayMeetings.reduce((sum, m) => sum + (m.mood_score || 0), 0) / dayMeetings.length 
      : null;
    
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      mood: avgMood,
      meetings: dayMeetings.length
    };
  });

  const getMoodColor = (mood: number) => {
    if (mood >= 4.5) return 'text-emerald-600 bg-emerald-50';
    if (mood >= 3.5) return 'text-green-600 bg-green-50';
    if (mood >= 2.5) return 'text-yellow-600 bg-yellow-50';
    if (mood >= 1.5) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getMoodIcon = (mood: number) => {
    if (mood >= 4.5) return <Star className="w-4 h-4" />;
    if (mood >= 3.5) return <Smile className="w-4 h-4" />;
    if (mood >= 2.5) return <Activity className="w-4 h-4" />;
    return <AlertTriangle className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Employee Wellness Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Monitor the happiness and wellbeing of your team members
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="this-week">This Week</SelectItem>
                <SelectItem value="last-week">Last Week</SelectItem>
                <SelectItem value="this-month">This Month</SelectItem>
                <SelectItem value="last-month">Last Month</SelectItem>
                <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                <SelectItem value="last-6-months">Last 6 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-emerald-800">Average Mood</CardTitle>
              <Heart className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-emerald-900">
                  {averageMood.toFixed(1)}/5.0
                </div>
                <Badge className={getMoodColor(averageMood)}>
                  {getMoodIcon(averageMood)}
                </Badge>
              </div>
              <p className="text-xs text-emerald-600 mt-1">Based on recent meetings</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">Total Employees</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{totalEmployees}</div>
              <p className="text-xs text-blue-600 mt-1">Under your care</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-800">Happy Employees</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{happyEmployees}</div>
              <p className="text-xs text-green-600 mt-1">Mood score 4+ this week</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-amber-800">Need Attention</CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-900">{concernedEmployees}</div>
              <p className="text-xs text-amber-600 mt-1">Mood score ≤2 this week</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-fit">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="individuals">Individuals</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Mood Distribution */}
              <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-600" />
                    Wellness Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={wellnessDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {wellnessDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {wellnessDistribution.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span>{item.name}: {item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Mood Trend Chart */}
              <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    30-Day Mood Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="date" 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <YAxis 
                        domain={[0, 5]} 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <Tooltip />
                      <defs>
                        <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <Area 
                        type="monotone" 
                        dataKey="mood" 
                        stroke="hsl(var(--chart-1))" 
                        fill="url(#moodGradient)"
                        strokeWidth={2}
                        connectNulls={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Long-term Mood Chart */}
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  Team Mood Over Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <MoodChart />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle>Detailed Mood Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <PeopleMoodChart />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="individuals" className="space-y-6">
            <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle>Individual Employee Wellness</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {employees.slice(0, 10).map((employee) => {
                    const employeeMeetings = meetings.filter(m => m.employee_id === employee.id);
                    const recentMood = employeeMeetings.length > 0 
                      ? employeeMeetings[employeeMeetings.length - 1]?.mood_score || 0 
                      : 0;
                    
                    return (
                      <div key={employee.id} className="flex items-center justify-between p-4 bg-white/50 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                            {employee.first_name?.[0]}{employee.last_name?.[0]}
                          </div>
                          <div>
                            <div className="font-medium">{employee.first_name} {employee.last_name}</div>
                            <div className="text-sm text-muted-foreground">{employee.position}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getMoodColor(recentMood)}>
                            {getMoodIcon(recentMood)}
                            {recentMood > 0 ? recentMood.toFixed(1) : 'N/A'}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
                <CardHeader>
                  <CardTitle className="text-green-800">Positive Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <div className="text-sm text-green-700">
                      {happyEmployees} employees reported high satisfaction this week
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <div className="text-sm text-green-700">
                      Overall team mood is trending {averageMood >= 3.5 ? 'positive' : 'stable'}
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <div className="text-sm text-green-700">
                      Regular check-ins are maintaining team connection
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-50 to-yellow-100 border-amber-200">
                <CardHeader>
                  <CardTitle className="text-amber-800">Areas for Attention</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {concernedEmployees > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-amber-500 mt-2"></div>
                      <div className="text-sm text-amber-700">
                        {concernedEmployees} employees may need additional support
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-2"></div>
                    <div className="text-sm text-amber-700">
                      Consider scheduling more frequent check-ins with lower-scoring employees
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-2"></div>
                    <div className="text-sm text-amber-700">
                      Team building activities could boost overall morale
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PeopleDeveloperDashboard;