import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Calendar, CheckCircle2, AlertCircle, Copy } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useExchangeGoogleCalendarCode, useUpdateUserGoogleCalendar } from '@/hooks/useGoogleCalendar'

export function GoogleCalendarCallback() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [calendarInfo, setCalendarInfo] = useState<any>(null)

  const exchangeCode = useExchangeGoogleCalendarCode()
  const updateUserCalendar = useUpdateUserGoogleCalendar()

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code')
      const error = searchParams.get('error')

      if (error) {
        setStatus('error')
        setMessage(`Google Calendar authorization was denied: ${error}`)
        return
      }

      if (!code) {
        setStatus('error')
        setMessage('No authorization code received from Google Calendar')
        return
      }

      if (!user?.id) {
        setStatus('error')
        setMessage('User not authenticated. Please log in and try again.')
        return
      }

      try {
        // Exchange code for tokens
        const redirectUri = `${window.location.origin}/auth/google-calendar/callback`
        const result = await exchangeCode.mutateAsync({
          code,
          redirectUri
        })

        if (result.success && result.access_token && result.refresh_token && result.email) {
          // Save tokens to user profile
          await updateUserCalendar.mutateAsync({
            userId: user.id,
            accessToken: result.access_token,
            refreshToken: result.refresh_token,
            email: result.email,
            expiresAt: result.expires_at || new Date(Date.now() + 3600000).toISOString() // 1 hour default
          })

          setCalendarInfo({
            email: result.email,
            expiresAt: result.expires_at
          })
          setStatus('success')
          setMessage('Google Calendar successfully connected! You can now create calendar events for meetings.')
        } else {
          setStatus('error')
          setMessage(`Failed to exchange code for tokens: ${result.error || 'Unknown error'}`)
        }
      } catch (err) {
        setStatus('error')
        setMessage(`Error connecting to Google Calendar: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    }

    // Only run once when the component mounts with the initial search params
    if (status === 'loading') {
      handleCallback()
    }
  }, [searchParams, user?.id, status]) // Removed exchangeCode and updateUserCalendar from dependencies

  const handleGoToSettings = () => {
    navigate('/settings')
  }

  const handleCopyEmail = () => {
    if (calendarInfo?.email) {
      navigator.clipboard.writeText(calendarInfo.email)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Connecting Google Calendar
            </CardTitle>
            <CardDescription>
              Processing your Google Calendar authorization...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            {status === 'success' ? (
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            ) : (
              <AlertCircle className="h-6 w-6 text-red-600" />
            )}
            Google Calendar {status === 'success' ? 'Connected' : 'Connection Failed'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant={status === 'success' ? 'default' : 'destructive'}>
            <Calendar className="h-4 w-4" />
            <AlertDescription>{message}</AlertDescription>
          </Alert>

          {status === 'success' && calendarInfo && (
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h3 className="font-medium text-green-800 mb-2">✅ Connection Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-green-700">Calendar Email:</span>
                    <div className="flex items-center gap-2">
                      <code className="bg-green-100 px-2 py-1 rounded text-green-800">
                        {calendarInfo.email}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleCopyEmail}
                        className="h-6 w-6 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  {calendarInfo.expiresAt && (
                    <div className="flex items-center justify-between">
                      <span className="text-green-700">Token Expires:</span>
                      <span className="text-green-800">
                        {new Date(calendarInfo.expiresAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">🎉 What's Next?</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Your Google Calendar is now connected</li>
                  <li>• Meeting events will be automatically created</li>
                  <li>• Attendees will receive calendar invitations</li>
                  <li>• Test the connection in Settings to verify everything works</li>
                </ul>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h4 className="font-medium text-red-800 mb-2">❌ What to do next:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Go back to Settings and try connecting again</li>
                <li>• Make sure you grant all requested permissions</li>
                <li>• Check that your Google account has calendar access</li>
                <li>• Contact your administrator if the problem persists</li>
              </ul>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button 
              onClick={handleGoToSettings}
              className="flex-1"
              variant={status === 'success' ? 'default' : 'outline'}
            >
              Go to Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 