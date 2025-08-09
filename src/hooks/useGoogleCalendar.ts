import { useMutation, useQuery } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'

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
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: {
          action: 'exchange_oauth_code',
          code,
          redirectUri
        }
      })

      if (error) {
        throw new Error(error.message || 'Failed to exchange Google Calendar code')
      }

      return data
    },
  })
}

export const useTestGoogleCalendarConnection = () => {
  return useMutation({
    mutationFn: async (userId: string): Promise<GoogleCalendarResponse> => {
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: {
          action: 'test_connection',
          userId
        }
      })

      if (error) {
        throw new Error(error.message || 'Failed to test Google Calendar connection')
      }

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
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: {
          action: 'create_event',
          userId,
          eventData
        }
      })

      if (error) {
        throw new Error(error.message || 'Failed to create calendar event')
      }

      return data
    },
  })
}

export const useUpdateGoogleCalendarEvent = () => {
  return useMutation({
    mutationFn: async ({ userId, eventId, eventData }: UpdateEventParams): Promise<GoogleCalendarResponse> => {
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: {
          action: 'update_event',
          userId,
          eventId,
          eventData
        }
      })

      if (error) {
        throw new Error(error.message || 'Failed to update calendar event')
      }

      return data
    },
  })
}

export const useDeleteGoogleCalendarEvent = () => {
  return useMutation({
    mutationFn: async ({ userId, eventId }: DeleteEventParams): Promise<GoogleCalendarResponse> => {
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: {
          action: 'delete_event',
          userId,
          eventId
        }
      })

      if (error) {
        throw new Error(error.message || 'Failed to delete calendar event')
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
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: { action: 'list_calendars', userId }
      })
      if (error) throw error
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
      const { data, error } = await supabase.functions.invoke('google-calendar', {
        body: {
          action: 'list_events',
          userId
        }
      })

      if (error) {
        throw new Error(error.message || 'Failed to fetch calendar events')
      }

      return data
    },
  })
} 