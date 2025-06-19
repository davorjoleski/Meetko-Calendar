import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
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
  User, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Target,
  Brain,
  Lightbulb,
  Shield,
  Users,
  BarChart3,
  Activity,
  ArrowRight,
  MessageSquare,
  Heart,
  Zap,
  Star,
  Award,
  AlertCircle
} from 'lucide-react';

const WeeklyReport = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedPerson, setSelectedPerson] = useState('Sarah Chen');

  // Redirect to login if no user and data has loaded
  useEffect(() => {
    if (!loading && !user) {
      const delay = 500;
      const timer = setTimeout(() => {
        navigate('/login');
      }, delay);
      
      return () => clearTimeout(timer);
    }
  }, [loading, user, navigate]);

  // Show loading while data is being fetched
  if (loading || (!user && !loading)) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if redirecting to login
  if (!user) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="mr-2" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">Weekly Report</h1>
                  <p className="text-gray-600">Weekly insights and analytics for people development</p>
                </div>
              </div>
            </div>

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
                      <CardDescription>Week of January 13-19, 2025 • 47 People Under Care</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    All Systems Healthy
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Key Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="text-2xl font-bold text-green-900">34</div>
                    <div className="text-sm text-green-700">Healthy Status</div>
                    <div className="text-xs text-green-600 mt-1">+3 from last week</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      <TrendingDown className="w-4 h-4 text-yellow-500" />
                    </div>
                    <div className="text-2xl font-bold text-yellow-900">11</div>
                    <div className="text-sm text-yellow-700">Action Needed</div>
                    <div className="text-xs text-yellow-600 mt-1">-2 from last week</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
                    <div className="flex items-center justify-between mb-2">
                      <Shield className="w-5 h-5 text-red-600" />
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    </div>
                    <div className="text-2xl font-bold text-red-900">2</div>
                    <div className="text-sm text-red-700">Critical</div>
                    <div className="text-xs text-red-600 mt-1">Immediate attention</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <Activity className="w-5 h-5 text-blue-600" />
                      <Star className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="text-2xl font-bold text-blue-900">4.2</div>
                    <div className="text-sm text-blue-700">Avg Mood Score</div>
                    <div className="text-xs text-blue-600 mt-1">+0.3 improvement</div>
                  </div>
                </div>

                {/* Critical Alerts */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <h3 className="font-semibold text-red-900">Critical Alerts Requiring GM Attention</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-white p-3 rounded border border-red-100">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="font-medium">Alex Rodriguez - Engineering</span>
                        <Badge variant="destructive" className="text-xs">Critical</Badge>
                      </div>
                      <div className="text-sm text-gray-600">Mood declined 60% over 3 meetings</div>
                    </div>
                    <div className="flex items-center justify-between bg-white p-3 rounded border border-red-100">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="font-medium">Maria Santos - Design</span>
                        <Badge variant="destructive" className="text-xs">Critical</Badge>
                      </div>
                      <div className="text-sm text-gray-600">No contact for 45 days</div>
                    </div>
                  </div>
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
                        <span className="font-medium">87%</span>
                      </div>
                      <Progress value={87} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Action Items Resolved</span>
                        <span className="font-medium">92%</span>
                      </div>
                      <Progress value={92} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>People Development Goals</span>
                        <span className="font-medium">78%</span>
                      </div>
                      <Progress value={78} className="h-2" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pre-Meeting Intelligence Panel (#13) */}
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Brain className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Pre-Meeting Intelligence Panel</CardTitle>
                      <CardDescription>AI-powered insights for your next 1:1 meetings</CardDescription>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Meeting
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="sarah" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="sarah" className="text-xs">Sarah Chen</TabsTrigger>
                    <TabsTrigger value="alex" className="text-xs">Alex Rodriguez</TabsTrigger>
                    <TabsTrigger value="maria" className="text-xs">Maria Santos</TabsTrigger>
                    <TabsTrigger value="john" className="text-xs">John Kim</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="sarah" className="space-y-6 mt-6">
                    {/* Person Header */}
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Sarah Chen</h3>
                          <p className="text-sm text-gray-600">Senior Product Manager • Engineering</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                            <Badge variant="outline" className="text-xs">Last meeting: 5 days ago</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">4.5</div>
                        <div className="text-sm text-gray-600">Mood Score</div>
                        <div className="flex items-center gap-1 text-xs text-green-600">
                          <TrendingUp className="w-3 h-3" />
                          +0.5 trending up
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Context & Recent Changes */}
                      <div className="space-y-4">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Activity className="w-4 h-4 text-blue-500" />
                          Recent Context
                        </h4>
                        <div className="space-y-3">
                          <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                            <div className="flex items-center gap-2 mb-1">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="font-medium text-blue-900">Mood Improvement</span>
                            </div>
                            <p className="text-sm text-blue-800">Mood increased from 4.0 to 4.5 over last 2 meetings. Positive response to new project assignment.</p>
                          </div>
                          <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                            <div className="flex items-center gap-2 mb-1">
                              <Award className="w-4 h-4 text-green-600" />
                              <span className="font-medium text-green-900">Recent Achievement</span>
                            </div>
                            <p className="text-sm text-green-800">Successfully launched new feature ahead of schedule. Team recognition received.</p>
                          </div>
                          <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                            <div className="flex items-center gap-2 mb-1">
                              <Clock className="w-4 h-4 text-yellow-600" />
                              <span className="font-medium text-yellow-900">Workload Concern</span>
                            </div>
                            <p className="text-sm text-yellow-800">Mentioned feeling stretched thin across 3 projects. Monitor for burnout signs.</p>
                          </div>
                        </div>

                        <h4 className="font-semibold flex items-center gap-2 mt-6">
                          <MessageSquare className="w-4 h-4 text-purple-500" />
                          Outstanding Action Items
                        </h4>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between p-2 bg-white border rounded">
                            <span className="text-sm">Career development plan review</span>
                            <Badge variant="outline" className="text-xs">Due in 3 days</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-white border rounded">
                            <span className="text-sm">Team lead training enrollment</span>
                            <Badge className="bg-green-100 text-green-800 text-xs">Completed</Badge>
                          </div>
                        </div>
                      </div>

                      {/* AI Suggestions */}
                      <div className="space-y-4">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Zap className="w-4 h-4 text-yellow-500" />
                          AI-Powered Suggestions
                        </h4>
                        
                        <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                          <h5 className="font-medium text-purple-900 mb-2 flex items-center gap-2">
                            <Lightbulb className="w-4 h-4" />
                            Recommended Discussion Topics
                          </h5>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                              <span>Explore leadership opportunities given recent success</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                              <span>Discuss workload prioritization strategies</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                              <span>Address career growth timeline expectations</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg border border-orange-200">
                          <h5 className="font-medium text-orange-900 mb-2 flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            Risk Factors to Monitor
                          </h5>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <AlertTriangle className="w-3 h-3 text-orange-600" />
                              <span>Potential burnout from multiple projects</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="w-3 h-3 text-orange-600" />
                              <span>Watch for declining work-life balance signals</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200">
                          <h5 className="font-medium text-green-900 mb-2 flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            Success Metrics for This Meeting
                          </h5>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-3 h-3 text-green-600" />
                              <span>Maintain or improve mood score (target: 4.5+)</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-3 h-3 text-green-600" />
                              <span>Clear action plan for workload management</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-3 h-3 text-green-600" />
                              <span>Defined next steps for leadership development</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button size="sm" className="flex-1">
                            <Calendar className="w-4 h-4 mr-2" />
                            Start Meeting
                          </Button>
                          <Button variant="outline" size="sm">
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Send Pre-Meeting Note
                          </Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="alex" className="space-y-6 mt-6">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-red-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Alex Rodriguez</h3>
                          <p className="text-sm text-gray-600">Senior Developer • Engineering</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="destructive">Critical</Badge>
                            <Badge variant="outline" className="text-xs">Last meeting: 3 days ago</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-red-600">2.1</div>
                        <div className="text-sm text-gray-600">Mood Score</div>
                        <div className="flex items-center gap-1 text-xs text-red-600">
                          <TrendingDown className="w-3 h-3" />
                          -1.4 trending down
                        </div>
                      </div>
                    </div>
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Critical Alert: Immediate Intervention Required
                      </h4>
                      <p className="text-sm text-red-800 mb-3">
                        Mood has declined 60% over the last 3 meetings. Multiple concerning signals detected.
                      </p>
                      <Button variant="destructive" size="sm">
                        <Shield className="w-4 h-4 mr-2" />
                        Escalate to GM
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="maria" className="space-y-6 mt-6">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Maria Santos</h3>
                          <p className="text-sm text-gray-600">UX Designer • Design</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className="bg-yellow-100 text-yellow-800">Action Needed</Badge>
                            <Badge variant="outline" className="text-xs">No contact: 45 days</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-400">N/A</div>
                        <div className="text-sm text-gray-600">Mood Score</div>
                        <div className="text-xs text-gray-500">No recent data</div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="john" className="space-y-6 mt-6">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">John Kim</h3>
                          <p className="text-sm text-gray-600">Data Analyst • Analytics</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                            <Badge variant="outline" className="text-xs">Last meeting: 1 week ago</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">4.1</div>
                        <div className="text-sm text-gray-600">Mood Score</div>
                        <div className="flex items-center gap-1 text-xs text-blue-600">
                          <Activity className="w-3 h-3" />
                          Stable
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default WeeklyReport; 