// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to get environment variables with ENV -> Secret fallback
const getEnvVar = (key: string): string | undefined => {
  // First try regular environment variables
  const envValue = Deno.env.get(key)
  if (envValue) return envValue
  
  // Then try environment variables
  const secretKey = `SECRET_${key}`
  const secretValue = Deno.env.get(secretKey)
  if (secretValue) return secretValue
  
  return undefined
}

interface GoogleCalendarPayload {
  action: 'exchange_oauth_code' | 'test_connection' | 'create_event' | 'update_event' | 'delete_event' | 'get_event' | 'refresh_token' | 'list_calendars' | 'list_events';
  code?: string;
  redirectUri?: string;
  userId?: string;
  eventData?: {
    summary: string;
    description?: string;
    startDateTime: string;
    endDateTime: string;
    attendeeEmails?: string[];
    location?: string;
  };
  eventId?: string;
  refreshToken?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const {
      action,
      code,
      redirectUri,
      userId,
      eventData,
      eventId,
      refreshToken
    }: GoogleCalendarPayload = await req.json()

    const supabaseClient = createClient(
      getEnvVar('SUPABASE_URL') ?? '',
      getEnvVar('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Exchange OAuth code for access token
    if (action === 'exchange_oauth_code' && code && redirectUri) {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: getEnvVar('GOOGLE_CALENDAR_CLIENT_ID') ?? '',
          client_secret: getEnvVar('GOOGLE_CALENDAR_CLIENT_SECRET') ?? '',
          code,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri
        })
      })

      const result = await response.json()

      if (result.error) {
        throw new Error(`Google OAuth error: ${result.error_description || result.error}`)
      }

      // Get user info to get email and profile
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${result.access_token}`
        }
      })

      const userInfo = await userInfoResponse.json()

      return new Response(
        JSON.stringify({
          success: true,
          access_token: result.access_token,
          refresh_token: result.refresh_token,
          expires_in: result.expires_in,
          email: userInfo.email,
          expires_at: new Date(Date.now() + (result.expires_in * 1000)).toISOString(),
          user_info: {
            id: userInfo.id,
            email: userInfo.email,
            name: userInfo.name,
            picture: userInfo.picture
          }
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Refresh access token
    if (action === 'refresh_token' && refreshToken) {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: getEnvVar('GOOGLE_CALENDAR_CLIENT_ID') ?? '',
          client_secret: getEnvVar('GOOGLE_CALENDAR_CLIENT_SECRET') ?? '',
          refresh_token: refreshToken,
          grant_type: 'refresh_token'
        })
      })

      const result = await response.json()

      if (result.error) {
        throw new Error(`Google token refresh error: ${result.error_description || result.error}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          access_token: result.access_token,
          expires_in: result.expires_in,
          expires_at: new Date(Date.now() + (result.expires_in * 1000)).toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Get access token for user operations
    const getAccessToken = async (userId: string) => {
      const { data: user, error } = await supabaseClient
        .from('users')
        .select('google_calendar_access_token, google_calendar_refresh_token, google_calendar_token_expires_at')
        .eq('id', userId)
        .single()

      if (error || !user) {
        throw new Error('User not found')
      }

      if (!user.google_calendar_access_token || user.google_calendar_access_token.trim() === '') {
        throw new Error('User not connected to Google Calendar. Please complete the OAuth flow first.')
      }

      // Check if token is expired and refresh if needed
      const now = new Date()
      const expiresAt = new Date(user.google_calendar_token_expires_at)

      if (now >= expiresAt && user.google_calendar_refresh_token) {
        // Refresh token
        const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            client_id: getEnvVar('GOOGLE_CALENDAR_CLIENT_ID') ?? '',
            client_secret: getEnvVar('GOOGLE_CALENDAR_CLIENT_SECRET') ?? '',
            refresh_token: user.google_calendar_refresh_token,
            grant_type: 'refresh_token'
          })
        })

        const refreshResult = await refreshResponse.json()

        if (refreshResult.error) {
          throw new Error(`Token refresh failed: ${refreshResult.error_description || refreshResult.error}`)
        }

        // Update user with new token
        await supabaseClient
          .from('users')
          .update({
            google_calendar_access_token: refreshResult.access_token,
            google_calendar_token_expires_at: new Date(Date.now() + (refreshResult.expires_in * 1000)).toISOString()
          })
          .eq('id', userId)

        return refreshResult.access_token
      }

      return user.google_calendar_access_token
    }

    // Test Google Calendar connection
    if (action === 'test_connection' && userId) {
      try {
        const accessToken = await getAccessToken(userId)

        const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        })

        const result = await response.json()

        if (result.error) {
          throw new Error(`Google Calendar API error: ${result.error.message}`)
        }

        return new Response(
          JSON.stringify({
            success: true,
            calendar: {
              id: result.id,
              summary: result.summary,
              timeZone: result.timeZone
            }
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        )
      } catch (error) {
        // Return a more user-friendly error for test connection
        return new Response(
          JSON.stringify({
            success: false,
            error: error.message,
            needsConnection: error.message.includes('not connected to Google Calendar')
          }),
          {
            status: 400, // Use 400 instead of 500 for user errors
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        )
      }
    }

    // Create calendar event
    if (action === 'create_event' && userId && eventData) {
      const accessToken = await getAccessToken(userId)

      const calendarEvent = {
        summary: eventData.summary,
        description: eventData.description || '',
        start: {
          dateTime: eventData.startDateTime,
          timeZone: 'UTC'
        },
        end: {
          dateTime: eventData.endDateTime,
          timeZone: 'UTC'
        },
        attendees: eventData.attendeeEmails?.map(email => ({ 
          email,
          responseStatus: 'needsAction'
        })) || [],
        location: eventData.location || '',
        visibility: eventData.visibility || 'default',
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 30 } // 30 minutes before
          ]
        },
        guestsCanInviteOthers: false,
        guestsCanModify: false,
        guestsCanSeeOtherGuests: true
      }

      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?sendNotifications=true&sendUpdates=all', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(calendarEvent)
      })

      const result = await response.json()

      if (result.error) {
        throw new Error(`Failed to create calendar event: ${result.error.message}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          eventId: result.id,
          htmlLink: result.htmlLink,
          event: result
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Update calendar event
    if (action === 'update_event' && userId && eventId && eventData) {
      const accessToken = await getAccessToken(userId)

      // eventData can be in either legacy format or standard Google Calendar API format
      let calendarEvent: any

      if (eventData.startDateTime && eventData.endDateTime) {
        // Legacy format - convert to Google Calendar API format
        calendarEvent = {
          summary: eventData.summary,
          description: eventData.description || '',
          start: {
            dateTime: eventData.startDateTime,
            timeZone: 'UTC'
          },
          end: {
            dateTime: eventData.endDateTime,
            timeZone: 'UTC'
          },
          attendees: eventData.attendeeEmails?.map(email => ({ email })) || [],
          location: eventData.location || '',
          visibility: eventData.visibility || 'default'
        }
      } else {
        // Standard Google Calendar API format - use as-is
        calendarEvent = eventData
      }

      const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}?sendNotifications=true&sendUpdates=all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(calendarEvent)
      })

      const result = await response.json()

      if (result.error) {
        throw new Error(`Failed to update calendar event: ${result.error.message}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          eventId: result.id,
          htmlLink: result.htmlLink,
          event: result
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Get calendar event
    if (action === 'get_event' && userId && eventId) {
      const accessToken = await getAccessToken(userId)

      const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      })

      const result = await response.json()

      if (result.error) {
        throw new Error(`Failed to get calendar event: ${result.error.message}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          event: result
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Delete calendar event
    if (action === 'delete_event' && userId && eventId) {
      const accessToken = await getAccessToken(userId)

      const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      })

      // 204 No Content is success for delete
      if (response.status !== 204 && response.status !== 410) { // 410 = already deleted
        const result = await response.json()
        throw new Error(`Failed to delete calendar event: ${result.error?.message || 'Unknown error'}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Calendar event deleted successfully'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // List Google Calendars
    if (action === 'list_calendars' && userId) {
      const accessToken = await getAccessToken(userId)

      const response = await fetch(
        'https://www.googleapis.com/calendar/v3/users/me/calendarList',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
          }
        })

      const result = await response.json()

      if (result.error) {
        throw new Error(`Failed to list Google calendars: ${result.error.message}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          calendars: result.items
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // List Calendar Events
    if (action === 'list_events' && userId) {
      const accessToken = await getAccessToken(userId)

      // Get events from the primary calendar
      // You can customize this to get events from a specific time range
      const now = new Date()
      const oneMonthFromNow = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)) // 30 days from now

      const response = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
        `timeMin=${now.toISOString()}&` +
        `timeMax=${oneMonthFromNow.toISOString()}&` +
        `singleEvents=true&` +
        `orderBy=startTime&` +
        `maxResults=100`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
          }
        }
      )

      const result = await response.json()

      if (result.error) {
        throw new Error(`Failed to list calendar events: ${result.error.message}`)
      }

      return new Response(
        JSON.stringify({
          success: true,
          events: result.items || [],
          nextPageToken: result.nextPageToken,
          timeMin: now.toISOString(),
          timeMax: oneMonthFromNow.toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    throw new Error('Invalid action or missing parameters')

  } catch (error) {
    console.error('Error in google-calendar function:', error)
    return new Response(
      JSON.stringify({
        error: error.message,
        success: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
}) 