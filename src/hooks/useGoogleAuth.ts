import { useMutation } from '@tanstack/react-query'
import { getEnvVar } from '@/lib/env'

interface GoogleAuthParams {
  includeCalendar?: boolean
  includeSlack?: boolean
}

interface GoogleAuthResponse {
  success: boolean
  access_token: string
  refresh_token: string
  expires_in: number
  email: string
  expires_at: string
  user_info: {
    id: string
    email: string
    name: string
    picture: string
  }
  error?: string
}

interface ExchangeCodeParams {
  code: string
  redirectUri: string
  includeCalendar?: boolean
}

/**
 * Hook for initiating Google OAuth login flow
 * This will redirect the user to Google's OAuth consent screen
 */
export const useGoogleLogin = () => {
  const initiateLogin = ({ includeCalendar = true, includeSlack = false }: GoogleAuthParams = {}) => {
    const clientId = getEnvVar('VITE_GOOGLE_CALENDAR_CLIENT_ID') || getEnvVar('VITE_GOOGLE_CLIENT_ID') || getEnvVar('GOOGLE_CALENDAR_CLIENT_ID')
    
    if (!clientId) {
      throw new Error('Google OAuth Client ID not configured. Please check environment variables.')
    }

    const redirectUri = `${window.location.origin}/auth/google/callback`
    
    // Build scopes based on what integrations are requested
    const baseScopes = [
      'openid',
      'profile', 
      'email'
    ]
    
    if (includeCalendar) {
      baseScopes.push(
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/userinfo.email'
      )
    }
    
    const scope = baseScopes.join(' ')
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `access_type=offline&` +
      `prompt=select_account&` +
      `state=${encodeURIComponent(JSON.stringify({ includeCalendar, includeSlack }))}`

    window.location.href = authUrl
  }

  const initiateIncrementalAuth = ({ existingEmail, additionalScopes = [] }: { existingEmail?: string, additionalScopes?: string[] } = {}) => {
    const clientId = getEnvVar('VITE_GOOGLE_CALENDAR_CLIENT_ID') || getEnvVar('VITE_GOOGLE_CLIENT_ID') || getEnvVar('GOOGLE_CALENDAR_CLIENT_ID')
    
    if (!clientId) {
      throw new Error('Google OAuth Client ID not configured. Please check environment variables.')
    }

    const redirectUri = `${window.location.origin}/auth/google/callback`
    
    // Only request additional scopes for incremental authorization
    const scope = additionalScopes.join(' ')
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `access_type=offline&` +
      `include_granted_scopes=true&` +
      (existingEmail ? `login_hint=${encodeURIComponent(existingEmail)}&` : '') +
      `state=${encodeURIComponent(JSON.stringify({ incremental: true, additionalScopes }))}`

    window.location.href = authUrl
  }

  return { initiateLogin, initiateIncrementalAuth }
}

/**
 * Hook for exchanging Google OAuth code for tokens and user info
 */
export const useExchangeGoogleCode = () => {
  return useMutation({
    mutationFn: async ({ code, redirectUri, includeCalendar = true }: ExchangeCodeParams): Promise<GoogleAuthResponse> => {
      const supabaseUrl = getEnvVar('VITE_SUPABASE_URL')
      const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY')
      
      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Missing Supabase configuration')
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/google-calendar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`
        },
        body: JSON.stringify({
          action: 'exchange_oauth_code',
          code,
          redirectUri
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to exchange authorization code')
      }

      return {
        success: true,
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_in: data.expires_in,
        email: data.email,
        expires_at: data.expires_at,
        user_info: {
          id: data.user_info?.id || '',
          email: data.email,
          name: data.user_info?.name || '',
          picture: data.user_info?.picture || ''
        }
      }
    },
  })
}

/**
 * Hook for finding or creating user based on Google authentication
 */
export const useFindOrCreateUser = () => {
  return useMutation({
    mutationFn: async (googleAuth: GoogleAuthResponse) => {
      const supabaseUrl = getEnvVar('VITE_SUPABASE_URL')
      const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY')
      
      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Missing Supabase configuration')
      }

      // Call a new function to handle user authentication with Google
      const response = await fetch(`${supabaseUrl}/functions/v1/google-auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`
        },
        body: JSON.stringify({
          action: 'authenticate_user',
          google_access_token: googleAuth.access_token,
          google_refresh_token: googleAuth.refresh_token,
          google_email: googleAuth.email,
          google_expires_at: googleAuth.expires_at,
          user_info: googleAuth.user_info
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to authenticate user')
      }

      return data.user
    },
  })
}
