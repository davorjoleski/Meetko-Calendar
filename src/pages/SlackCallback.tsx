import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'

export function SlackCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [botToken, setBotToken] = useState('')

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code')
      const state = searchParams.get('state')
      const error = searchParams.get('error')

      // Handle OAuth errors
      if (error) {
        setStatus('error')
        setMessage(`Slack authorization failed: ${error}`)
        return
      }

      // Validate required parameters
      if (!code) {
        setStatus('error')
        setMessage('Missing authorization code from Slack')
        return
      }

      try {
        // Exchange code for access token via Supabase Edge Function
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL
        const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
        
        if (!supabaseUrl || !supabaseAnonKey) {
          setStatus('error')
          setMessage('Missing Supabase configuration. Please check your environment variables.')
          return
        }
        
        const response = await fetch(`${supabaseUrl}/functions/v1/slack-test`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseAnonKey}`
          },
          body: JSON.stringify({
            action: 'exchange_oauth_code',
            code,
            redirectUri: `https://localhost:8080/auth/slack/callback`
          })
        })

        const data = await response.json()

        if (data.success && data.bot_token) {
          setBotToken(data.bot_token)
          setStatus('success')
          setMessage('Slack app successfully connected! Please copy the bot token below and add it to your Supabase secrets.')
        } else {
          setStatus('error')
          setMessage(`Failed to exchange code for token: ${data.error || 'Unknown error'}`)
        }
      } catch (err) {
        setStatus('error')
        setMessage(`Network error: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    }

    handleCallback()
  }, [searchParams])

  const handleCopyToken = () => {
    navigator.clipboard.writeText(botToken)
  }

  const handleGoToSettings = () => {
    navigate('/settings')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            {status === 'loading' && <Loader2 className="h-5 w-5 animate-spin" />}
            {status === 'success' && <CheckCircle className="h-5 w-5 text-green-500" />}
            {status === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
            Slack Integration
          </CardTitle>
          <CardDescription>
            {status === 'loading' && 'Processing Slack authorization...'}
            {status === 'success' && 'Successfully connected to Slack!'}
            {status === 'error' && 'Connection failed'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Alert className={status === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
            <AlertDescription>{message}</AlertDescription>
          </Alert>

          {status === 'success' && botToken && (
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Bot Token:</label>
                <div className="mt-1 p-2 bg-gray-100 rounded border text-xs font-mono break-all">
                  {botToken}
                </div>
              </div>
              
              <div className="space-y-2">
                <Button onClick={handleCopyToken} className="w-full" variant="outline">
                  Copy Token
                </Button>
                <p className="text-xs text-gray-600 text-center">
                  Add this token to Supabase → Edge Functions → Secrets as "SLACK_BOT_TOKEN"
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              onClick={handleGoToSettings} 
              className="flex-1"
              variant={status === 'success' ? 'default' : 'outline'}
            >
              Go to Settings
            </Button>
            {status === 'error' && (
              <Button 
                onClick={() => window.location.href = '/settings'} 
                variant="outline"
                className="flex-1"
              >
                Try Again
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 