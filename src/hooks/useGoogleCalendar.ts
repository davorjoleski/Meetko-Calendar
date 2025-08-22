import { useMutation, useQuery } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { getEnvVar } from '@/lib/env'

interface GoogleCalendarResponse {
  success: boolean
  access_token?: string
  refresh_token?: string
  expires_in?: number
  email?: string
  expires_at?: string
  calendar?: {
    id: string
    summary: string
    timeZone: string
  }
  eventId?: string
  htmlLink?: string
  event?: any
  events?: any[]
  nextPageToken?: string
  timeMin?: string
  timeMax?: string
  error?: string
  message?: string
}

interface GoogleCalendarEventData {
  summary: string
  description?: string
  startDateTime: string
  endDateTime: string
  attendeeEmails?: string[]
  location?: string
}

interface ExchangeCodeParams {
  code: string
  redirectUri: string
}

interface CreateEventParams {
  userId: string
  eventData: GoogleCalendarEventData
}

interface UpdateEventParams {
  userId: string
  eventId: string
  eventData: GoogleCalendarEventData
}

interface DeleteEventParams {
  userId: string
  eventId: string
}

export const useExchangeGoogleCalendarCode = () => {
  return useMutation({
    mutationFn: async ({ code, redirectUri }: ExchangeCodeParams): Promise<GoogleCalendarResponse> => {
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
        throw new Error(data.error || 'Failed to exchange Google Calendar code')
      }

      return data
    },
  })
}

export const useTestGoogleCalendarConnection = () => {
  return useMutation({
    mutationFn: async (userId: string): Promise<GoogleCalendarResponse> => {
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
          action: 'test_connection',
          userId
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      // Handle the case where user needs to connect first
      if (data && !data.success && data.needsConnection) {
        throw new Error(data.error || 'Please connect your Google Calendar first by clicking "Connect Organizational Calendar"')
      }

      return data
    },
  })
}

export const useCreateGoogleCalendarEvent = () => {
  return useMutation({
    mutationFn: async ({ userId, eventData }: CreateEventParams): Promise<GoogleCalendarResponse> => {
      const supabaseUrl = getEnvVar('VITE_SUPABASE_URL')
      const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY')
      
      // Debug logging
      console.log('🔍 Debug Google Calendar Event Creation:')
      console.log('- Supabase URL:', supabaseUrl ? `${supabaseUrl.substring(0, 20)}...` : 'NOT FOUND')
      console.log('- Anon Key:', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'NOT FOUND')
      console.log('- User ID:', userId)
      console.log('- Event Data:', eventData)
      
      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Missing Supabase configuration')
      }

      const requestBody = {
        action: 'create_event',
        userId,
        eventData
      }

      console.log('- Request Body:', requestBody)
      console.log('- Full URL:', `${supabaseUrl}/functions/v1/google-calendar`)

      const response = await fetch(`${supabaseUrl}/functions/v1/google-calendar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`
        },
        body: JSON.stringify(requestBody)
      })

      console.log('- Response Status:', response.status)
      console.log('- Response Headers:', Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        const errorText = await response.text()
        console.log('- Error Response Body:', errorText)
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      console.log('- Success Response:', data)
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to create calendar event')
      }

      return data
    },
  })
}

export const useUpdateGoogleCalendarEvent = () => {
  return useMutation({
    mutationFn: async ({ userId, eventId, eventData }: UpdateEventParams): Promise<GoogleCalendarResponse> => {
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
          action: 'update_event',
          userId,
          eventId,
          eventData
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to update calendar event')
      }

      return data
    },
  })
}

export const useGetGoogleCalendarEvent = () => {
  return useMutation({
    mutationFn: async ({ userId, eventId }: { userId: string; eventId: string }): Promise<GoogleCalendarResponse> => {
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
          action: 'get_event',
          userId,
          eventId
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to get calendar event')
      }

      return data
    },
  })
}

export const useDeleteGoogleCalendarEvent = () => {
  return useMutation({
    mutationFn: async ({ userId, eventId }: DeleteEventParams): Promise<GoogleCalendarResponse> => {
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
          action: 'delete_event',
          userId,
          eventId
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to delete calendar event')
      }

      return data
    },
  })
}

export const useUpdateUserGoogleCalendar = () => {
  return useMutation({
    mutationFn: async ({
      userId,
      accessToken,
      refreshToken,
      email,
      expiresAt
    }: {
      userId: string
      accessToken: string
      refreshToken: string
      email: string
      expiresAt: string
    }) => {
      const { error } = await supabase
        .from('users')
        .update({
          google_calendar_access_token: accessToken,
          google_calendar_refresh_token: refreshToken,
          google_calendar_email: email,
          google_calendar_token_expires_at: expiresAt
        })
        .eq('id', userId)

      if (error) {
        throw error
      }
    },
  })
}

export const useListGoogleCalendars = (userId: string) => {
  return useQuery({
    queryKey: ['google-calendars', userId],
    queryFn: async () => {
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
          action: 'list_calendars',
          userId
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to list calendars')
      }

      return data
    },
    enabled: !!userId,
  })
}

export const useGetUserGoogleCalendar = (userId: string) => {
  return useQuery({
    queryKey: ['user-google-calendar', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('google_calendar_email, google_calendar_token_expires_at')
        .eq('id', userId)
        .single()

      if (error) {
        throw error
      }

      return data
    },
    enabled: !!userId,
  })
}

export const useListGoogleCalendarEvents = () => {
  return useMutation({
    mutationFn: async (userId: string): Promise<GoogleCalendarResponse> => {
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
          action: 'list_events',
          userId
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch calendar events')
      }

      return data
    },
  })
} 