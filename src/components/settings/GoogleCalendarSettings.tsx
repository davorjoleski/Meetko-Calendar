import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import { AlertCircle, Calendar, CheckCircle2, ExternalLink, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useEmployees } from '@/hooks/useEmployees'
import { useGoogleLogin } from '@/hooks/useGoogleAuth'
import { useGoogleAuthStatus } from '@/hooks/useGoogleSession'
import {
  useTestGoogleCalendarConnection,
  useGetUserGoogleCalendar,
  useUpdateUserGoogleCalendar,
  useCreateGoogleCalendarEvent
} from '@/hooks/useGoogleCalendar'

const GoogleCalendarSettings = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const { data: employees = [], isLoading: employeesLoading } = useEmployees()
  const [calendarEmail, setCalendarEmail] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)
  const [selectedEmployeeForMeeting, setSelectedEmployeeForMeeting] = useState<string>('')
  const [isTestingMeeting, setIsTestingMeeting] = useState(false)

  const testConnection = useTestGoogleCalendarConnection()
  const updateUserCalendar = useUpdateUserGoogleCalendar()
  const createEvent = useCreateGoogleCalendarEvent()
  const { data: userCalendar, isLoading: isLoadingCalendar, refetch: refetchCalendar } = useGetUserGoogleCalendar(user?.id || '')
  const { initiateIncrementalAuth } = useGoogleLogin()
  const { fullyAuthenticated, needsCalendarAuth, needsReauth, tokenExpired } = useGoogleAuthStatus()

  const handleConnectGoogleCalendar = () => {
    setIsConnecting(true)

    try {
      // Check if user is already authenticated with Google (has email)
      if (user?.email && user.email.includes('@')) {
        // Use incremental authorization to add calendar permissions to existing session
        initiateIncrementalAuth({
          existingEmail: user.email,
          additionalScopes: ['https://www.googleapis.com/auth/calendar']
        })
      } else {
        // Full authentication flow for new users
        const clientId = import.meta.env.VITE_GOOGLE_CALENDAR_CLIENT_ID || process.env.VITE_GOOGLE_CALENDAR_CLIENT_ID
        if (!clientId) {
          toast({
            title: 'Configuration Error',
            description: 'Google Calendar Client ID not configured. Please check environment variables.',
            variant: 'destructive',
          })
          setIsConnecting(false)
          return
        }

        const redirectUri = `${window.location.origin}/auth/google-calendar/callback`
        const scope = 'openid profile email https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/userinfo.email'

        const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
          `client_id=${clientId}&` +
          `redirect_uri=${encodeURIComponent(redirectUri)}&` +
          `scope=${encodeURIComponent(scope)}&` +
          `response_type=code&` +
          `access_type=offline&` +
          `prompt=select_account`

        window.location.href = authUrl
      }
    } catch (error) {
      toast({
        title: 'Connection Failed',
        description: error instanceof Error ? error.message : 'Failed to initiate Google Calendar connection',
        variant: 'destructive',
      })
      setIsConnecting(false)
    }
  }

  const handleTestConnection = async () => {
    if (!user?.id) {
      toast({
        title: 'Error',
        description: 'User not found',
        variant: 'destructive',
      })
      return
    }

    try {
      const result = await testConnection.mutateAsync(user.id)

      if (result.success) {
        toast({
          title: 'Connection Successful! 📅',
          description: `Connected to calendar: ${result.calendar?.summary || 'Primary Calendar'}`,
        })
      }
    } catch (error) {
      const errorMessage = error.message || 'Failed to connect to Google Calendar'

      // Show a more helpful message if the user needs to connect first
      if (errorMessage.includes('not connected to Google Calendar') || errorMessage.includes('complete the OAuth flow') || errorMessage.includes('User not found')) {
        toast({
          title: 'Google Calendar Not Connected',
          description: 'Your Google Calendar is not set up yet. Please click "Connect Organizational Calendar" below to complete the OAuth authorization first.',
          variant: 'destructive',
        })
      } else if (errorMessage.includes('HTTP 400')) {
        toast({
          title: 'Authentication Required',
          description: 'Your Google Calendar authorization has expired or was not completed. Please reconnect by clicking "Connect Organizational Calendar".',
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Connection Test Failed',
          description: errorMessage,
          variant: 'destructive',
        })
      }
    }
  }

  const handleUpdateCalendarEmail = async () => {
    if (!user?.id || !calendarEmail.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a valid email address',
        variant: 'destructive',
      })
      return
    }

    try {
      await updateUserCalendar.mutateAsync({
        userId: user.id,
        accessToken: '', // Will be set via OAuth
        refreshToken: '',
        email: calendarEmail.trim(),
        expiresAt: new Date().toISOString()
      })

      toast({
        title: 'Calendar Email Updated',
        description: 'Your calendar email has been saved successfully',
      })

      refetchCalendar()
      setCalendarEmail('')
    } catch (error) {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update calendar email',
        variant: 'destructive',
      })
    }
  }

  const handleTestCalendarMeeting = async () => {
    if (!selectedEmployeeForMeeting) {
      toast({
        title: 'No Employee Selected',
        description: 'Please select an employee to schedule a test meeting with.',
        variant: 'destructive',
      })
      return
    }

    if (!isConnected) {
      toast({
        title: 'Calendar Not Connected',
        description: 'Please connect your Google Calendar first before testing meeting creation.',
        variant: 'destructive',
      })
      return
    }

    const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeForMeeting)

    if (!selectedEmployee?.email) {
      toast({
        title: 'Missing Employee Email',
        description: `${selectedEmployee?.first_name} ${selectedEmployee?.last_name} doesn't have an email configured.`,
        variant: 'destructive',
      })
      return
    }

    setIsTestingMeeting(true)

    try {
      // Generate a test meeting time (tomorrow at 2:00 PM)
      const meetingDate = new Date()
      meetingDate.setDate(meetingDate.getDate() + 1) // Tomorrow
      meetingDate.setHours(14, 0, 0, 0) // 2:00 PM

      // End time (1 hour later)
      const endDate = new Date(meetingDate)
      endDate.setHours(15, 0, 0, 0) // 3:00 PM

      const meetingDateString = meetingDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })

      const meetingTimeString = meetingDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })

      // Create the actual calendar event
      const eventData = {
        summary: `1:1 Meeting Test - ${selectedEmployee.first_name} ${selectedEmployee.last_name}`,
        description: `Test 1:1 meeting created from Meetko settings.\n\nParticipants:\n- ${user?.full_name || 'Manager'} (${user?.email})\n- ${selectedEmployee.first_name} ${selectedEmployee.last_name} (${selectedEmployee.email})\n\nThis is a test meeting to verify Google Calendar integration.`,
        startDateTime: meetingDate.toISOString(),
        endDateTime: endDate.toISOString(),
        attendeeEmails: [selectedEmployee.email],
        location: 'Virtual Meeting'
      }

      const result = await createEvent.mutateAsync({
        userId: user!.id,
        eventData
      })

      if (result.success) {
        toast({
          title: 'Test Meeting Created! 📅',
          description: `1:1 meeting successfully created with ${selectedEmployee.first_name} ${selectedEmployee.last_name} (${selectedEmployee.email}) on ${meetingDateString} at ${meetingTimeString}. Check your calendar for the event!`,
        })
      } else {
        throw new Error(result.error || 'Failed to create calendar event')
      }
    } catch (error) {
      toast({
        title: 'Failed to Schedule Meeting',
        description: error instanceof Error ? error.message : 'Failed to create test calendar meeting',
        variant: 'destructive',
      })
    } finally {
      setIsTestingMeeting(false)
    }
  }

  // Check if properly connected using the new session management
  const isConnected = fullyAuthenticated

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Organizational Google Calendar Integration
          </CardTitle>
          <CardDescription>
            Connect your organization's Google Calendar to automatically create meeting events for all 1:1 meetings.
            All employees will receive calendar invitations from this central calendar account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Connection Status */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              {isConnected ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : needsReauth ? (
                <AlertCircle className="h-5 w-5 text-red-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-orange-500" />
              )}
              <div>
                <p className="font-medium">
                  {isConnected ? 'Connected' : needsReauth ? 'Authentication Expired' : needsCalendarAuth ? 'Calendar Permission Needed' : 'Not Connected'}
                </p>
                <p className="text-sm text-gray-600">
                  {isConnected
                    ? `Organizational Calendar: ${userCalendar?.google_calendar_email} (Session active)`
                    : needsReauth
                    ? `Your session has expired. Click "Reconnect" to refresh your authentication without losing your account.`
                    : needsCalendarAuth
                    ? `You're logged in as ${user?.email}, but need to grant calendar permissions. Click "Add Calendar Access" to continue with your existing account.`
                    : 'Connect your organization\'s Google Calendar to enable automatic event creation for all employees'
                  }
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {isConnected ? (
                <Button
                  onClick={handleTestConnection}
                  disabled={testConnection.isPending}
                  variant="outline"
                  size="sm"
                >
                  {testConnection.isPending ? 'Testing...' : 'Test Connection'}
                </Button>
              ) : needsReauth ? (
                <Button
                  onClick={handleConnectGoogleCalendar}
                  disabled={isConnecting}
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  {isConnecting ? 'Reconnecting...' : 'Reconnect Calendar'}
                </Button>
              ) : needsCalendarAuth ? (
                <Button
                  onClick={handleConnectGoogleCalendar}
                  disabled={isConnecting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isConnecting ? 'Adding Access...' : 'Add Calendar Access'}
                </Button>
              ) : (
                <Button
                  onClick={handleConnectGoogleCalendar}
                  disabled={isConnecting}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isConnecting ? 'Connecting...' : 'Connect Organizational Calendar'}
                </Button>
              )}
            </div>
          </div>

          {/* Manual Calendar Email Input */}
          <div>
            <Label htmlFor="calendar-email" className="text-base font-medium">
              📧 Organizational Calendar Email (Optional)
            </Label>
            <p className="text-sm text-gray-600 mb-3">
              Manually specify the organizational Google Calendar email for meeting invitations (e.g., meetko@yourcompany.com)
            </p>
            <div className="flex gap-2">
              <Input
                id="calendar-email"
                type="email"
                placeholder="meetko@yourcompany.com"
                value={calendarEmail}
                onChange={(e) => setCalendarEmail(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleUpdateCalendarEmail}
                disabled={updateUserCalendar.isPending || !calendarEmail.trim()}
                variant="outline"
              >
                {updateUserCalendar.isPending ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>

          {/* OAuth Setup Instructions */}
          {!isConnected && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>How to connect organizational calendar:</strong><br />
                {needsCalendarAuth ? (
                  <>
                    1. Click "Add Calendar Access" above (you'll stay logged in as {user?.email})<br />
                    2. Grant calendar permissions for your existing account<br />
                    3. No need to re-enter credentials - your session will be preserved
                  </>
                ) : (
                  <>
                    1. Create a dedicated Google account for your organization (e.g., meetko@yourcompany.com)<br />
                    2. Click "Connect Organizational Calendar" above<br />
                    3. Sign in with the organizational Google account<br />
                    4. Grant calendar permissions<br />
                    5. Your authentication will be saved for future use - no repeated logins required
                  </>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Calendar Meeting Test */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">🧪 Calendar Meeting Test</Label>
              <p className="text-sm text-gray-600 mb-3">
                Test the Google Calendar integration by scheduling a 1:1 meeting with a selected employee.
              </p>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="employee-meeting-select" className="text-sm font-medium">Select Employee</Label>
                  <Select value={selectedEmployeeForMeeting} onValueChange={setSelectedEmployeeForMeeting}>
                    <SelectTrigger>
                      <SelectValue placeholder={employeesLoading ? "Loading employees..." : "Choose an employee"} />
                    </SelectTrigger>
                    <SelectContent>
                      {employees
                        .filter(emp => emp.email) // Only show employees with emails
                        .map((employee) => (
                          <SelectItem key={employee.id} value={employee.id}>
                            {employee.first_name} {employee.last_name} ({employee.email})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {employees.filter(emp => emp.email).length === 0 && !employeesLoading && (
                    <p className="text-xs text-amber-600 mt-1">
                      ⚠️ No employees have email addresses configured
                    </p>
                  )}
                </div>

                <Button
                  onClick={handleTestCalendarMeeting}
                  disabled={isTestingMeeting || createEvent.isPending || !selectedEmployeeForMeeting || !isConnected}
                  className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
                >
                  {(isTestingMeeting || createEvent.isPending) ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Meeting...
                    </>
                  ) : (
                    <>
                      📅 Schedule Test 1:1 Meeting
                    </>
                  )}
                </Button>
                <p className="text-xs text-green-600 mt-2">
                  🗓️ This will create an actual 1-hour meeting for tomorrow at 2:00 PM and send an invitation to the selected employee
                </p>

                {!isConnected && (
                  <p className="text-xs text-amber-600 mt-1">
                    ⚠️ Connect your Google Calendar first to enable meeting creation
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Features List */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">📅 Centralized Calendar Benefits:</h4>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>• <strong>Single Setup:</strong> Only admin needs to connect organizational calendar</li>
              <li>• <strong>No User Friction:</strong> Employees don't need individual calendar connections</li>
              <li>• <strong>Automatic Invitations:</strong> All employees receive calendar invites from central account</li>
              <li>• <strong>Centralized Management:</strong> All 1:1 meetings visible in one organizational calendar</li>
              <li>• <strong>Professional Branding:</strong> All invites come from your organization's calendar</li>
              <li>• <strong>Easy Rescheduling:</strong> Managers can reschedule/cancel from central calendar</li>
            </ul>
          </div>

          {/* Environment Setup Link */}
          <Alert>
            <ExternalLink className="h-4 w-4" />
            <AlertDescription>
              <strong>For Administrators:</strong> Google Calendar integration requires OAuth credentials to be configured in environment variables.
              <br />Contact your system administrator to set up <code>VITE_GOOGLE_CALENDAR_CLIENT_ID</code> and <code>GOOGLE_CALENDAR_CLIENT_SECRET</code>.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}

export default GoogleCalendarSettings 