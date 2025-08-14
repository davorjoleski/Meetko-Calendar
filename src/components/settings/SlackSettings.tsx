import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { MessageSquare, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useEmployees } from '../../hooks/useEmployees';
import { useTestSlackConnection, useSendSlackTestMessage, useUpdateUserSlackId } from '../../hooks/useSlackIntegration';
import { useMeetingReminder } from '../../hooks/useMeetingReminder';
import { usePreMeetingSurvey } from '../../hooks/usePreMeetingSurvey';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { getEnvVar } from '@/lib/env';

const SlackSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: employees = [], isLoading: employeesLoading } = useEmployees();
  const [slackUserId, setSlackUserId] = useState(user?.slack_user_id || '');
  const [testMessage, setTestMessage] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [connectionInfo, setConnectionInfo] = useState<{ user?: string; team?: string; bot_id?: string } | null>(null);
  const [selectedEmployeeForReminder, setSelectedEmployeeForReminder] = useState<string>('');
  const [selectedEmployeeForSurvey, setSelectedEmployeeForSurvey] = useState<string>('');

  const testConnection = useTestSlackConnection();
  const sendTestMessage = useSendSlackTestMessage();
  const updateUserSlackId = useUpdateUserSlackId();
  const sendMeetingReminder = useMeetingReminder();
  const sendPreMeetingSurvey = usePreMeetingSurvey();

  const handleTestConnection = async () => {
    setConnectionStatus('testing');
    try {
      const result = await testConnection.mutateAsync();
      if (result.success) {
        setConnectionStatus('success');
        setConnectionInfo(result);
        toast({
          title: 'Success!',
          description: 'Slack connection is working properly.',
        });
      }
    } catch (error) {
      setConnectionStatus('error');
      toast({
        title: 'Connection Failed',
        description: error instanceof Error ? error.message : 'Failed to connect to Slack',
        variant: 'destructive',
      });
    }
  };

  const handleSendTestMessage = async () => {
    if (!slackUserId.trim()) {
      toast({
        title: 'Missing Slack User ID',
        description: 'Please enter your Slack User ID first.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const result = await sendTestMessage.mutateAsync({
        slackUserId: slackUserId.trim(),
        message: testMessage.trim() || undefined
      });

      if (result.success) {
        toast({
          title: 'Test Message Sent!',
          description: 'Check your Slack DMs for the test message.',
        });
      }
    } catch (error) {
      toast({
        title: 'Failed to Send Message',
        description: error instanceof Error ? error.message : 'Failed to send test message',
        variant: 'destructive',
      });
    }
  };

  const handleSaveSlackId = async () => {
    if (!user?.id) return;

    try {
      await updateUserSlackId.mutateAsync({
        userId: user.id,
        slackUserId: slackUserId.trim(),
      });

      toast({
        title: 'Slack ID Saved',
        description: 'Your Slack User ID has been saved successfully.',
      });
    } catch (error) {
      toast({
        title: 'Failed to Save',
        description: 'Failed to save your Slack User ID.',
        variant: 'destructive',
      });
    }
  };

  const handleTestMeetingReminder = async () => {
    if (!selectedEmployeeForReminder) {
      toast({
        title: 'No Employee Selected',
        description: 'Please select an employee to send the test reminder to.',
        variant: 'destructive',
      });
      return;
    }

    const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeForReminder);
    
    if (!selectedEmployee?.slack_user_id) {
      toast({
        title: 'Missing Slack User ID',
        description: `${selectedEmployee?.first_name} ${selectedEmployee?.last_name} doesn't have a Slack User ID configured.`,
        variant: 'destructive',
      });
      return;
    }
    
    // Mock meeting data for testing
    const mockMeetingData = {
      employeeName: `${selectedEmployee.first_name} ${selectedEmployee.last_name || ''}`.trim(),
      managerName: user?.full_name || 'Test Manager',
      meetingDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      meetingTime: '2:00 PM',
      agenda: 'Q1 Performance Review & Goal Setting',
      lastMeetingDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    };

    try {
      const result = await sendMeetingReminder.mutateAsync({
        slackUserId: selectedEmployee.slack_user_id,
        meetingData: mockMeetingData
      });

      if (result.success) {
        toast({
          title: 'Meeting Reminder Sent!',
          description: `Test reminder sent to ${selectedEmployee.first_name}. They should receive it in their Slack DMs.`,
        });
      }
    } catch (error) {
      toast({
        title: 'Failed to Send Reminder',
        description: error instanceof Error ? error.message : 'Failed to send meeting reminder',
        variant: 'destructive',
      });
    }
  };

  const handleTestPreMeetingSurvey = async () => {
    if (!selectedEmployeeForSurvey) {
      toast({
        title: 'No Employee Selected',
        description: 'Please select an employee to send the test survey to.',
        variant: 'destructive',
      });
      return;
    }

    const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeForSurvey);
    
    if (!selectedEmployee?.slack_user_id) {
      toast({
        title: 'Missing Slack User ID',
        description: `${selectedEmployee?.first_name} ${selectedEmployee?.last_name} doesn't have a Slack User ID configured.`,
        variant: 'destructive',
      });
      return;
    }
    
    // Mock survey data for testing
    const mockSurveyData = {
      employeeName: `${selectedEmployee.first_name} ${selectedEmployee.last_name || ''}`.trim(),
      managerName: user?.full_name || 'Test Manager',
      meetingDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      meetingId: `test-meeting-${Date.now()}`
    };

    try {
      const result = await sendPreMeetingSurvey.mutateAsync({
        slackUserId: selectedEmployee.slack_user_id,
        surveyData: mockSurveyData
      });

      if (result.success) {
        toast({
          title: 'Pre-Meeting Survey Sent!',
          description: `Interactive survey sent to ${selectedEmployee.first_name}. They should receive it in their Slack DMs with clickable buttons.`,
        });
      }
    } catch (error) {
      toast({
        title: 'Failed to Send Survey',
        description: error instanceof Error ? error.message : 'Failed to send pre-meeting survey',
        variant: 'destructive',
      });
    }
  };

  const getConnectionStatusBadge = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Testing...</Badge>;
      case 'success':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Connected</Badge>;
      case 'error':
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="outline">Not Tested</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Slack Integration
              </CardTitle>
              <CardDescription>
                Configure Slack integration for meeting reminders and notifications
              </CardDescription>
            </div>
            {getConnectionStatusBadge()}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* OAuth Setup */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">Setup Slack App</Label>
              <p className="text-sm text-gray-600 mb-3">
                Connect your Slack app to get the bot token automatically
              </p>
              <Button 
                onClick={() => {
                  const clientId = getEnvVar('VITE_SLACK_CLIENT_ID');
                  if (!clientId) {
                    toast({
                      title: 'Configuration Missing',
                      description: 'VITE_SLACK_CLIENT_ID not found in environment variables',
                      variant: 'destructive',
                    });
                    return;
                  }
                  const redirectUri = `https://localhost:8080/auth/slack/callback`;
                  const scopes = 'chat:write,users:read,channels:read';
                  const slackAuthUrl = `https://slack.com/oauth/v2/authorize?client_id=${clientId}&scope=${scopes}&redirect_uri=${encodeURIComponent(redirectUri)}`;
                  window.location.href = slackAuthUrl;
                }}
                className="w-full sm:w-auto"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Connect Slack App
              </Button>
            </div>
          </div>

          {/* Connection Test */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">Connection Test</Label>
              <p className="text-sm text-gray-600 mb-3">
                Test if the Slack bot token is configured correctly
              </p>
              <Button 
                onClick={handleTestConnection}
                disabled={testConnection.isPending}
                variant="outline"
                className="w-full sm:w-auto"
              >
                {testConnection.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing Connection...
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Test Slack Connection
                  </>
                )}
              </Button>
            </div>

            {connectionInfo && connectionStatus === 'success' && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Connection Successful!</strong><br />
                  Bot: {connectionInfo.user} | Team: {connectionInfo.team} | Bot ID: {connectionInfo.bot_id}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* User Configuration */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="slack-user-id" className="text-base font-medium">Your Slack User ID</Label>
              <p className="text-sm text-gray-600 mb-3">
                Enter your Slack User ID to receive meeting reminders. You can find this in your Slack profile.
              </p>
              <div className="flex gap-2">
                <Input
                  id="slack-user-id"
                  placeholder="e.g., U1234567890"
                  value={slackUserId}
                  onChange={(e) => setSlackUserId(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSaveSlackId}
                  disabled={updateUserSlackId.isPending || !slackUserId.trim()}
                  variant="outline"
                >
                  {updateUserSlackId.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Save'
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Test Message */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="test-message" className="text-base font-medium">Send Test Message</Label>
              <p className="text-sm text-gray-600 mb-3">
                Send a test message to your Slack DMs to verify the integration is working
              </p>
              <div className="space-y-3">
                <Input
                  id="test-message"
                  placeholder="Custom test message (optional)"
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                />
                <Button 
                  onClick={handleSendTestMessage}
                  disabled={sendTestMessage.isPending || !slackUserId.trim()}
                  className="w-full sm:w-auto"
                >
                  {sendTestMessage.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Send Test Message
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Meeting Reminder Test */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">🧪 Meeting Reminder Test</Label>
              <p className="text-sm text-gray-600 mb-3">
                Test the 1:1 meeting reminder functionality with mock data. Select an employee to send the test reminder to.
              </p>
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="employee-reminder-select" className="text-sm font-medium">Select Employee</Label>
                  <Select value={selectedEmployeeForReminder} onValueChange={setSelectedEmployeeForReminder}>
                    <SelectTrigger>
                      <SelectValue placeholder={employeesLoading ? "Loading employees..." : "Choose an employee"} />
                    </SelectTrigger>
                    <SelectContent>
                      {employees
                        .filter(emp => emp.slack_user_id) // Only show employees with Slack IDs
                        .map((employee) => (
                          <SelectItem key={employee.id} value={employee.id}>
                            {employee.first_name} {employee.last_name} {employee.slack_user_id ? '✓' : '⚠️'}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {employees.filter(emp => emp.slack_user_id).length === 0 && !employeesLoading && (
                    <p className="text-xs text-amber-600 mt-1">
                      ⚠️ No employees have Slack User IDs configured
                    </p>
                  )}
                </div>
                
                <Button 
                  onClick={handleTestMeetingReminder}
                  disabled={sendMeetingReminder.isPending || !selectedEmployeeForReminder}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
                >
                  {sendMeetingReminder.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending Reminder...
                    </>
                  ) : (
                    <>
                      🗓️ Send Test Meeting Reminder
                    </>
                  )}
                </Button>
                <p className="text-xs text-blue-600 mt-2">
                  📝 This will send a mock 1:1 meeting reminder with sample data (meeting tomorrow at 2:00 PM)
                </p>
              </div>
            </div>
            
            <div>
              <Label className="text-base font-medium">📊 Pre-Meeting Survey Test</Label>
              <p className="text-sm text-gray-600 mb-3">
                Test the interactive pre-meeting survey with buttons that open modals for collecting employee feedback.
              </p>
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="employee-survey-select" className="text-sm font-medium">Select Employee</Label>
                  <Select value={selectedEmployeeForSurvey} onValueChange={setSelectedEmployeeForSurvey}>
                    <SelectTrigger>
                      <SelectValue placeholder={employeesLoading ? "Loading employees..." : "Choose an employee"} />
                    </SelectTrigger>
                    <SelectContent>
                      {employees
                        .filter(emp => emp.slack_user_id) // Only show employees with Slack IDs
                        .map((employee) => (
                          <SelectItem key={employee.id} value={employee.id}>
                            {employee.first_name} {employee.last_name} {employee.slack_user_id ? '✓' : '⚠️'}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {employees.filter(emp => emp.slack_user_id).length === 0 && !employeesLoading && (
                    <p className="text-xs text-amber-600 mt-1">
                      ⚠️ No employees have Slack User IDs configured
                    </p>
                  )}
                </div>
                
                <Button 
                  onClick={handleTestPreMeetingSurvey}
                  disabled={sendPreMeetingSurvey.isPending || !selectedEmployeeForSurvey}
                  className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700"
                >
                  {sendPreMeetingSurvey.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending Survey...
                    </>
                  ) : (
                    <>
                      📊 Send Interactive Survey
                    </>
                  )}
                </Button>
                <p className="text-xs text-purple-600 mt-2">
                  🔄 This will send an interactive message with buttons for Wellbeing, Growth, and Work Relationships
                </p>
              </div>
            </div>
          </div>

          {/* Signing Secret Test */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">🔐 Signing Secret Test</Label>
              <p className="text-sm text-gray-600 mb-3">
                Test if the Slack Signing Secret is properly configured for interactive components.
              </p>
              <Button 
                onClick={async () => {
                  try {
                    const { data } = await supabase.functions.invoke('slack-test', {
                      body: { action: 'test_signing_secret' }
                    });
                    
                    toast({
                      title: 'Signing Secret Test',
                      description: `Exists: ${data.signing_secret_exists}, Length: ${data.signing_secret_length}`,
                    });
                  } catch (error) {
                    toast({
                      title: 'Error',
                      description: error.message,
                      variant: 'destructive',
                    });
                  }
                }}
                className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700"
              >
                🔐 Test Signing Secret
              </Button>
              <p className="text-xs text-orange-600 mt-2">
                🔍 This checks if SLACK_SIGNING_SECRET is configured in Supabase
              </p>
            </div>
          </div>

          {/* Instructions */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>How to find your Slack User ID:</strong><br />
              1. Open Slack and click on your profile picture<br />
              2. Click "Profile" then "More" → "Copy member ID"<br />
              3. Paste the ID (starts with 'U') in the field above
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};

export default SlackSettings; 