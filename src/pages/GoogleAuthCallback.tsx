import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Calendar, CheckCircle2, AlertCircle, User, ArrowRight } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useExchangeGoogleCode, useFindOrCreateUser } from '@/hooks/useGoogleAuth'
import { useUpdateUserGoogleCalendar } from '@/hooks/useGoogleCalendar'
import { toast } from 'sonner'

export function GoogleAuthCallback() {
  const { switchUser, user: currentUser } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [userInfo, setUserInfo] = useState<any>(null)

  const exchangeCode = useExchangeGoogleCode()
  const findOrCreateUser = useFindOrCreateUser()
  const updateUserCalendar = useUpdateUserGoogleCalendar()

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code')
      const error = searchParams.get('error')
      const state = searchParams.get('state')

      if (error) {
        setStatus('error')
        setMessage(`Google authentication was denied: ${error}`)
        return
      }

      if (!code) {
        setStatus('error')
        setMessage('No authorization code received from Google')
        return
      }

      try {
        // Parse state to understand what integrations were requested
        let requestedIntegrations = { includeCalendar: true, includeSlack: false, incremental: false, additionalScopes: [] }
        if (state) {
          try {
            requestedIntegrations = { ...requestedIntegrations, ...JSON.parse(decodeURIComponent(state)) }
          } catch (e) {
            console.warn('Failed to parse state parameter:', e)
          }
        }

        setMessage('Exchanging authorization code for tokens...')

        // Exchange code for tokens
        const redirectUri = `${window.location.origin}/auth/google/callback`
        const googleAuth = await exchangeCode.mutateAsync({
          code,
          redirectUri,
          includeCalendar: requestedIntegrations.includeCalendar
        })

        // Handle incremental authorization (just updating existing user with new permissions)
        if (requestedIntegrations.incremental && currentUser) {
          setMessage('Updating your account permissions...')
          
          // Update calendar tokens for existing user
          await updateUserCalendar.mutateAsync({
            userId: currentUser.id,
            accessToken: googleAuth.access_token,
            refreshToken: googleAuth.refresh_token,
            email: googleAuth.email,
            expiresAt: googleAuth.expires_at
          })

          setUserInfo({
            ...currentUser,
            hasCalendar: true,
            hasSlack: requestedIntegrations.includeSlack
          })

          setStatus('success')
          setMessage('Calendar permissions successfully added!')

          toast.success('Calendar Connected!', {
            description: 'Your Google Calendar is now connected and ready to use.',
          })

          // Navigate to settings page after a short delay
          setTimeout(() => {
            navigate('/settings')
          }, 2000)
          return
        }

        setMessage('Finding or creating your user account...')

        // Find or create user account (for full authentication)
        const user = await findOrCreateUser.mutateAsync(googleAuth)

        // Set user info for display
        setUserInfo({
          ...user,
          hasCalendar: requestedIntegrations.includeCalendar,
          hasSlack: requestedIntegrations.includeSlack
        })

        // Login the user
        switchUser(user)

        setStatus('success')
        setMessage('Successfully authenticated! Welcome to Meetko.')

        // Show success toast
        toast.success(`Welcome, ${user.full_name}!`, {
          description: 'Your Google Calendar is now connected and ready to use.',
        })

        // Navigate to dashboard after a short delay
        setTimeout(() => {
          navigate('/')
        }, 2000)

      } catch (err) {
        setStatus('error')
        setMessage(`Authentication failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
        console.error('Authentication error:', err)
      }
    }

    // Only run once when the component mounts with the initial search params
    if (status === 'loading') {
      handleCallback()
    }
  }, [searchParams, status]) // Removed hooks from dependencies to prevent loops

  const handleGoToLogin = () => {
    navigate('/login')
  }

  const handleGoToDashboard = () => {
    navigate('/')
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              Authenticating with Google
            </CardTitle>
            <CardDescription>
              Setting up your Meetko account...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
              <p className="text-sm text-center text-gray-600">
                {message || 'Processing your authentication...'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            {status === 'success' ? (
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            ) : (
              <AlertCircle className="h-6 w-6 text-red-600" />
            )}
            {status === 'success' ? 'Welcome to Meetko!' : 'Authentication Failed'}
          </CardTitle>
          {status === 'success' && userInfo && (
            <CardDescription>
              Hi {userInfo.full_name.split(' ')[0]}, your account is ready!
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant={status === 'success' ? 'default' : 'destructive'}>
            {status === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertDescription>{message}</AlertDescription>
          </Alert>

          {status === 'success' && userInfo && (
            <div className="space-y-4">
              {/* User Info */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    {userInfo.profile_picture ? (
                      <img 
                        src={userInfo.profile_picture} 
                        alt={userInfo.full_name}
                        className="w-10 h-10 rounded-full"
                      />
                    ) : (
                      <User className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium text-blue-800">{userInfo.full_name}</h3>
                    <p className="text-sm text-blue-600">{userInfo.email}</p>
                    {userInfo.position && (
                      <p className="text-xs text-blue-500">{userInfo.position}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Integrations Status */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-medium text-green-800 mb-2">🎉 Connected Integrations</h4>
                <div className="space-y-2 text-sm">
                  {userInfo.hasCalendar && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-green-600" />
                        <span className="text-green-700">Google Calendar</span>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </div>
                  )}
                  {userInfo.has_google_calendar && (
                    <div className="text-xs text-green-600 mt-1">
                      ✓ Calendar events will be automatically created for your meetings
                    </div>
                  )}
                </div>
              </div>

              {/* What's Next */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <h4 className="font-medium text-purple-800 mb-2">🚀 What's Next?</h4>
                <ul className="text-sm text-purple-700 space-y-1">
                  <li>• Your account is ready to use</li>
                  <li>• Schedule 1:1 meetings with your team</li>
                  <li>• Track meeting compliance and mood</li>
                  <li>• Get insights from your dashboard</li>
                  {!userInfo.hasSlack && (
                    <li>• Connect Slack in Settings for notifications</li>
                  )}
                </ul>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h4 className="font-medium text-red-800 mb-2">❌ What to do next:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Go back to the login page and try again</li>
                <li>• Make sure you're using a work Google account</li>
                <li>• Grant all requested permissions during OAuth</li>
                <li>• Contact your administrator if the problem persists</li>
              </ul>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {status === 'success' ? (
              <Button 
                onClick={handleGoToDashboard}
                className="flex-1"
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                Go to Dashboard
              </Button>
            ) : (
              <Button 
                onClick={handleGoToLogin}
                variant="outline"
                className="flex-1"
              >
                Back to Login
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
