import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useEmployees } from '../hooks/useEmployees';
import { useEmployeeMeetings } from '../hooks/useEmployeeMeetings';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import SharedActionButtons from '../components/layout/SharedActionButtons';
import UserSwitcher from '../components/UserSwitcher';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '../components/ui/sidebar';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, Calendar, MapPin, Clock, User, Mail, Building, Briefcase, ChevronDown, ChevronRight, Target, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const EmployeeDetails = () => {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  const { user, userRole, loading: authLoading } = useAuth();
  const { data: employees, isLoading: employeesLoading } = useEmployees();
  const { data: meetings, isLoading: meetingsLoading } = useEmployeeMeetings(employeeId);
  const [expandedMeetings, setExpandedMeetings] = useState<Set<string>>(new Set());

  const employee = employees?.find(emp => emp.id === employeeId);

  const toggleMeetingExpansion = (meetingId: string) => {
    const newExpanded = new Set(expandedMeetings);
    if (newExpanded.has(meetingId)) {
      newExpanded.delete(meetingId);
    } else {
      newExpanded.add(meetingId);
    }
    setExpandedMeetings(newExpanded);
  };

  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const calculateTenure = (hireDateString: string) => {
    if (!hireDateString) return 'N/A';

    const hireDate = new Date(hireDateString);
    const currentDate = new Date();

    let years = currentDate.getFullYear() - hireDate.getFullYear();
    let months = currentDate.getMonth() - hireDate.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years === 0) {
      return `${months} ${months === 1 ? 'month' : 'months'}`;
    } else if (months === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'}`;
    } else {
      return `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${months === 1 ? 'month' : 'months'}`;
    }
  };

  const getMoodBadgeColor = (moodScore: number) => {
    if (moodScore >= 8) return 'bg-green-100 text-green-800 border-green-200';
    if (moodScore >= 6) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (moodScore >= 4) return 'bg-orange-100 text-orange-800 border-orange-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'rescheduled':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getActionPointStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'in_progress':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Target className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActionPointStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'on_hold':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  if (authLoading || employeesLoading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <SidebarProvider defaultOpen={false}>
        <div className="flex h-screen bg-gray-50 w-full">
          <UserSwitcher />
          <SharedActionButtons />
          <RoleBasedSidebar userRole={userRole} />
          
          <SidebarInset className="flex-1 overflow-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <SidebarTrigger className="mr-2" />
                  <Button
                    variant="ghost"
                    onClick={() => navigate('/employees')}
                    className="flex items-center space-x-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Employees</span>
                  </Button>
                </div>
              </div>
              
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Employee Not Found</h2>
                <p className="text-gray-600">The requested employee could not be found.</p>
              </div>
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );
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
                <Button
                  variant="ghost"
                  onClick={() => navigate('/employees')}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Employees</span>
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {employee.first_name} {employee.last_name || ''}
                  </h1>
                  <p className="text-gray-600">Employee Details & Meeting History</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Employee Information */}
              <div className="xl:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="w-5 h-5" />
                      <span>Employee Information</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Profile Section */}
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={undefined} />
                        <AvatarFallback className="bg-blue-500 text-white text-lg">
                          {getInitials(employee.first_name, employee.last_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {employee.first_name} {employee.last_name || ''}
                        </h3>
                        <p className="text-gray-600">{employee.position || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 text-sm">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Email:</span>
                        <span className="text-gray-900">{employee.email || 'N/A'}</span>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-sm">
                        <Building className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Department:</span>
                        <span className="text-gray-900">{employee.department || 'N/A'}</span>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-sm">
                        <Briefcase className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Position:</span>
                        <span className="text-gray-900">{employee.position || 'N/A'}</span>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-sm">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Hire Date:</span>
                        <span className="text-gray-900">
                          {employee.hire_date ? format(new Date(employee.hire_date), 'MMM dd, yyyy') : 'N/A'}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-sm">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Tenure:</span>
                        <span className="text-gray-900">{calculateTenure(employee.hire_date)}</span>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Status:</span>
                        <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                          {employee.status || 'Active'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Meeting History */}
              <div className="xl:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-5 h-5" />
                        <span>Meeting History</span>
                      </div>
                      <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                        {meetings?.length || 0} meetings
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {meetingsLoading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading meetings...</p>
                      </div>
                    ) : meetings && meetings.length > 0 ? (
                      <div className="space-y-4">
                        {meetings.map((meeting) => {
                          const isExpanded = expandedMeetings.has(meeting.id);
                          const hasActionPoints = meeting.action_points_count > 0;
                          const hasFollowUps = meeting.followups_count > 0;
                          const hasDetails = meeting.summary || meeting.agenda || meeting.personal_message || hasActionPoints || hasFollowUps;

                          return (
                            <div
                              key={meeting.id}
                              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                            >
                              {/* Meeting Header */}
                              <div className="p-4 bg-white">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-2">
                                      <h4 className="font-medium text-gray-900">
                                        {meeting.meeting_type_name}
                                      </h4>
                                      <Badge 
                                        variant="outline" 
                                        className={getStatusBadgeColor(meeting.status)}
                                      >
                                        {meeting.status}
                                      </Badge>
                                      {meeting.mood_score && (
                                        <Badge 
                                          variant="outline" 
                                          className={getMoodBadgeColor(meeting.mood_score)}
                                        >
                                          Mood: {meeting.mood_score}/10
                                        </Badge>
                                      )}
                                    </div>
                                    
                                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                                      <div className="flex items-center space-x-1">
                                        <Calendar className="w-4 h-4" />
                                        <span>{format(new Date(meeting.date), 'MMM dd, yyyy')}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <User className="w-4 h-4" />
                                        <span>with {meeting.manager_name}</span>
                                      </div>
                                      {meeting.location && (
                                        <div className="flex items-center space-x-1">
                                          <MapPin className="w-4 h-4" />
                                          <span>{meeting.location}</span>
                                        </div>
                                      )}
                                    </div>
                                    
                                    {/* Quick Stats */}
                                    <div className="flex items-center space-x-4 text-sm">
                                      {hasActionPoints && (
                                        <div className="flex items-center space-x-1 text-blue-600">
                                          <Target className="w-4 h-4" />
                                          <span>{meeting.action_points_count} action points</span>
                                        </div>
                                      )}
                                      {hasFollowUps && (
                                        <div className="flex items-center space-x-1 text-purple-600">
                                          <Briefcase className="w-4 h-4" />
                                          <span>{meeting.followups_count} follow-ups</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  
                                  {/* Expand/Collapse Button */}
                                  {hasDetails && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => toggleMeetingExpansion(meeting.id)}
                                      className="flex items-center space-x-1"
                                    >
                                      {isExpanded ? (
                                        <>
                                          <ChevronDown className="w-4 h-4" />
                                          <span>Less</span>
                                        </>
                                      ) : (
                                        <>
                                          <ChevronRight className="w-4 h-4" />
                                          <span>Details</span>
                                        </>
                                      )}
                                    </Button>
                                  )}
                                </div>
                              </div>
                              
                              {/* Expanded Content */}
                              {isExpanded && hasDetails && (
                                <div className="border-t border-gray-200 bg-gray-50">
                                  <div className="p-4 space-y-4">
                                    
                                    {/* Summary */}
                                    {meeting.summary && (
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center space-x-2">
                                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                          <span>Summary</span>
                                        </h5>
                                        <p className="text-sm text-gray-700">{meeting.summary}</p>
                                      </div>
                                    )}
                                    
                                    {/* Agenda */}
                                    {meeting.agenda && (
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center space-x-2">
                                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                          <span>Agenda</span>
                                        </h5>
                                        <p className="text-sm text-gray-700">{meeting.agenda}</p>
                                      </div>
                                    )}
                                    
                                    {/* Personal Message - Only visible to the meeting creator */}
                                    {meeting.personal_message && meeting.manager_id === user?.id && (
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center space-x-2">
                                          <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                                          <span>Private Notes</span>
                                        </h5>
                                        <p className="text-sm text-gray-700">{meeting.personal_message}</p>
                                      </div>
                                    )}
                                    
                                    {/* Action Points */}
                                    {hasActionPoints && (
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <h5 className="text-sm font-medium text-gray-900 mb-3 flex items-center justify-between">
                                          <div className="flex items-center space-x-2">
                                            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                                            <span>Action Points</span>
                                          </div>
                                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                                            <span>{meeting.completed_action_points_count} completed</span>
                                            <span>•</span>
                                            <span>{meeting.pending_action_points_count} pending</span>
                                          </div>
                                        </h5>
                                        <div className="space-y-2">
                                          {meeting.action_points.map((actionPoint) => (
                                            <div 
                                              key={actionPoint.id} 
                                              className="flex items-start space-x-3 p-2 bg-gray-50 rounded border"
                                            >
                                              <div className="flex-shrink-0 mt-0.5">
                                                {getActionPointStatusIcon(actionPoint.status)}
                                              </div>
                                              <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-2 mb-1">
                                                  <h6 className="text-sm font-medium text-gray-900 truncate">
                                                    {actionPoint.title}
                                                  </h6>
                                                  <Badge 
                                                    variant="outline" 
                                                    className={`text-xs ${getActionPointStatusColor(actionPoint.status)}`}
                                                  >
                                                    {actionPoint.status}
                                                  </Badge>
                                                  {actionPoint.priority !== 'medium' && (
                                                    <Badge 
                                                      variant="outline" 
                                                      className={`text-xs ${getPriorityBadgeColor(actionPoint.priority)}`}
                                                    >
                                                      {actionPoint.priority}
                                                    </Badge>
                                                  )}
                                                </div>
                                                {actionPoint.description && (
                                                  <p className="text-xs text-gray-600 mb-1">{actionPoint.description}</p>
                                                )}
                                                <div className="flex items-center space-x-3 text-xs text-gray-500">
                                                  <span>Assigned to: {actionPoint.owner_name}</span>
                                                  {actionPoint.due_date && (
                                                    <span>Due: {format(new Date(actionPoint.due_date), 'MMM dd')}</span>
                                                  )}
                                                  {actionPoint.completion_percentage > 0 && actionPoint.completion_percentage < 100 && (
                                                    <span>{actionPoint.completion_percentage}% complete</span>
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {/* Legacy Follow-ups */}
                                    {hasFollowUps && Array.isArray(meeting.followups) && (
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <h5 className="text-sm font-medium text-gray-900 mb-3 flex items-center space-x-2">
                                          <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                                          <span>Follow-ups</span>
                                        </h5>
                                        <div className="space-y-2">
                                          {meeting.followups.map((followup: any, index: number) => (
                                            <div key={index} className="p-2 bg-yellow-50 rounded border border-yellow-200">
                                              <p className="text-sm text-gray-700">{followup.description || followup}</p>
                                              {followup.due_date && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                  Due: {format(new Date(followup.due_date), 'MMM dd, yyyy')}
                                                </p>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings found</h3>
                        <p className="text-gray-600">
                          {userRole === 'people_developer' 
                            ? 'No meetings have been recorded with this employee yet.'
                            : userRole === 'general_manager'
                            ? 'This employee has no meeting history in the system.'
                            : 'No meetings found for this employee.'
                          }
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default EmployeeDetails;
