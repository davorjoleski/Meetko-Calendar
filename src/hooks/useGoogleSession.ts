import { useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useGetUserGoogleCalendar, useTestGoogleCalendarConnection } from '@/hooks/useGoogleCalendar'

interface GoogleSessionInfo {
  isAuthenticated: boolean
  hasCalendarAccess: boolean
  needsCalendarPermission: boolean
  tokenExpired: boolean
  email?: string
}

/**
 * Hook to manage Google authentication session state
 * Automatically checks token validity and provides session information
 */
export const useGoogleSession = (): GoogleSessionInfo => {
  const { user } = useAuth()
  const { data: userCalendar, refetch } = useGetUserGoogleCalendar(user?.id || '')

  // Check token expiration
  const tokenExpired = userCalendar?.google_calendar_token_expires_at 
    ? new Date() >= new Date(userCalendar.google_calendar_token_expires_at)
    : false

  // Auto-refresh tokens on app load if they're close to expiring (within 5 minutes)
  useEffect(() => {
    const autoRefreshTokens = async () => {
      if (!user?.id || !userCalendar?.google_calendar_refresh_token) return

      const expiresAt = userCalendar.google_calendar_token_expires_at
      if (!expiresAt) return

      const now = new Date()
      const expiry = new Date(expiresAt)
      const minutesUntilExpiry = (expiry.getTime() - now.getTime()) / (1000 * 60)

      // Refresh if token expires within 5 minutes
      if (minutesUntilExpiry <= 5 && minutesUntilExpiry > 0) {
        try {
          // Trigger a calendar operation to force token refresh
          await refetch()
        } catch (error) {
          console.warn('Failed to auto-refresh Google tokens:', error)
        }
      }
    }

    autoRefreshTokens()
  }, [user?.id, userCalendar?.google_calendar_refresh_token, userCalendar?.google_calendar_token_expires_at, refetch])

  return {
    isAuthenticated: !!user?.email,
    hasCalendarAccess: !!(userCalendar?.google_calendar_access_token && userCalendar?.google_calendar_access_token.trim() !== ''),
    needsCalendarPermission: !!user?.email && !userCalendar?.google_calendar_access_token,
    tokenExpired,
    email: user?.email
  }
}

/**
 * Hook to check if user needs to re-authenticate
 */
export const useGoogleAuthStatus = () => {
  const session = useGoogleSession()
  
  const needsReauth = session.isAuthenticated && session.hasCalendarAccess && session.tokenExpired
  const needsCalendarAuth = session.isAuthenticated && session.needsCalendarPermission
  const fullyAuthenticated = session.isAuthenticated && session.hasCalendarAccess && !session.tokenExpired

  return {
    ...session,
    needsReauth,
    needsCalendarAuth,
    fullyAuthenticated
  }
}

/**
 * Hook to validate and refresh Google authentication automatically
 * This should be used in components that need Google Calendar access
 */
export const useGoogleSessionValidator = () => {
  const { user } = useAuth()
  const testConnection = useTestGoogleCalendarConnection()
  const { fullyAuthenticated, needsReauth } = useGoogleAuthStatus()

  const validateSession = useCallback(async (): Promise<boolean> => {
    if (!user?.id) return false
    
    if (fullyAuthenticated) {
      try {
        // Test if the token actually works
        await testConnection.mutateAsync(user.id)
        return true
      } catch (error) {
        // Token might be invalid, needs refresh
        console.warn('Google session validation failed:', error)
        return false
      }
    }
    
    return false
  }, [user?.id, fullyAuthenticated, testConnection])

  // Auto-validate session on mount
  useEffect(() => {
    if (user?.id && fullyAuthenticated) {
      validateSession().catch(console.warn)
    }
  }, [user?.id, fullyAuthenticated, validateSession])

  return {
    validateSession,
    isValid: fullyAuthenticated && !needsReauth
  }
}
