import { useState, useCallback, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import { useListGoogleCalendarEvents } from './useGoogleCalendar'
import { supabase } from '@/integrations/supabase/client'
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types'

// Type definitions
export type DatabaseCalendarEvent = Tables<'calendar_events'>
export type GoogleCalendarEvent = {
  id: string
  summary: string
  description?: string
  start: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  end: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  attendees?: Array<{
    email: string
    displayName?: string
    responseStatus: 'needsAction' | 'declined' | 'tentative' | 'accepted'
  }>
  location?: string
  htmlLink: string
  status: 'confirmed' | 'tentative' | 'cancelled'
  created: string
  updated: string
  organizer: {
    email: string
    displayName?: string
  }
  eventType?: string
  visibility?: string
  recurringEventId?: string
  recurrence?: string[]
}

export type EventSyncDelta = {
  newInGoogle: GoogleCalendarEvent[]
  updatedInGoogle: Array<{
    googleEvent: GoogleCalendarEvent
    dbEvent: DatabaseCalendarEvent
  }>
  deletedFromGoogle: DatabaseCalendarEvent[]
}

export const useCalendarSync = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const listGoogleEvents = useListGoogleCalendarEvents()
  
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'complete' | 'error'>('idle')
  const [syncError, setSyncError] = useState<string | null>(null)
  const [delta, setDelta] = useState<EventSyncDelta | null>(null)

  // Fetch database events
  const {
    data: dbEvents = [],
    isLoading: isLoadingDbEvents,
    error: dbEventsError,
    refetch: refetchDbEvents
  } = useQuery({
    queryKey: ['database-calendar-events', user?.id],
    queryFn: async () => {
      if (!user?.id) return []
      
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .eq('user_id', user.id)
        .order('start_datetime', { ascending: true })
      
      if (error) throw error
      return data || []
    },
    enabled: Boolean(user?.id)
  })

  // Fetch Google Calendar events
  const fetchGoogleEvents = useCallback(async (): Promise<GoogleCalendarEvent[]> => {
    if (!user?.id) return []
    
    const result = await listGoogleEvents.mutateAsync(user.id)
    if (result.success && result.events) {
      return result.events as GoogleCalendarEvent[]
    }
    throw new Error(result.error || 'Failed to fetch Google Calendar events')
  }, [user?.id, listGoogleEvents])

  // Convert Google event to database format
  const googleEventToDbFormat = useCallback((googleEvent: GoogleCalendarEvent, userId: string): TablesInsert<'calendar_events'> => {
    return {
      user_id: userId,
      google_event_id: googleEvent.id,
      summary: googleEvent.summary,
      description: googleEvent.description || null,
      location: googleEvent.location || null,
      html_link: googleEvent.htmlLink,
      start_datetime: googleEvent.start.dateTime ? new Date(googleEvent.start.dateTime).toISOString() : null,
      end_datetime: googleEvent.end.dateTime ? new Date(googleEvent.end.dateTime).toISOString() : null,
      start_date: googleEvent.start.date || null,
      end_date: googleEvent.end.date || null,
      timezone: googleEvent.start.timeZone || null,
      status: googleEvent.status || 'confirmed',
      event_type: googleEvent.eventType || 'default',
      visibility: googleEvent.visibility || 'default',
      attendees: googleEvent.attendees ? JSON.parse(JSON.stringify(googleEvent.attendees)) : null,
      organizer: googleEvent.organizer ? JSON.parse(JSON.stringify(googleEvent.organizer)) : null,
      recurring_event_id: googleEvent.recurringEventId || null,
      recurrence_rule: googleEvent.recurrence?.join(',') || null,
      is_recurring: Boolean(googleEvent.recurringEventId || googleEvent.recurrence),
      google_created_at: new Date(googleEvent.created).toISOString(),
      google_updated_at: new Date(googleEvent.updated).toISOString(),
      last_synced_at: new Date().toISOString(),
      sync_status: 'synced'
    }
  }, [])

  // Compare events to find differences
  const compareEvents = useCallback((googleEvents: GoogleCalendarEvent[], dbEvents: DatabaseCalendarEvent[]): EventSyncDelta => {
    const dbEventMap = new Map(dbEvents.map(event => [event.google_event_id, event]))
    const googleEventMap = new Map(googleEvents.map(event => [event.id, event]))

    const newInGoogle: GoogleCalendarEvent[] = []
    const updatedInGoogle: Array<{ googleEvent: GoogleCalendarEvent; dbEvent: DatabaseCalendarEvent }> = []
    const deletedFromGoogle: DatabaseCalendarEvent[] = []

    // Find new and updated events in Google Calendar
    for (const googleEvent of googleEvents) {
      const dbEvent = dbEventMap.get(googleEvent.id)
      
      if (!dbEvent) {
        // New event in Google Calendar
        newInGoogle.push(googleEvent)
      } else {
        // Check if event was updated in Google Calendar
        const googleUpdated = new Date(googleEvent.updated)
        const dbGoogleUpdated = new Date(dbEvent.google_updated_at || '')
        
        if (googleUpdated > dbGoogleUpdated) {
          updatedInGoogle.push({ googleEvent, dbEvent })
        }
      }
    }

    // Find events deleted from Google Calendar
    for (const dbEvent of dbEvents) {
      if (!googleEventMap.has(dbEvent.google_event_id)) {
        deletedFromGoogle.push(dbEvent)
      }
    }

    return { newInGoogle, updatedInGoogle, deletedFromGoogle }
  }, [])

  // Insert new events into database
  const insertEventsMutation = useMutation({
    mutationFn: async (events: TablesInsert<'calendar_events'>[]) => {
      const { data, error } = await supabase
        .from('calendar_events')
        .insert(events)
        .select()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['database-calendar-events', user?.id] })
    }
  })

  // Update existing events in database
  const updateEventsMutation = useMutation({
    mutationFn: async (updates: Array<{ id: string; data: TablesUpdate<'calendar_events'> }>) => {
      const promises = updates.map(({ id, data }) =>
        supabase
          .from('calendar_events')
          .update(data)
          .eq('id', id)
          .select()
          .single()
      )
      
      const results = await Promise.all(promises)
      const errors = results.filter(result => result.error)
      
      if (errors.length > 0) {
        throw new Error(`Failed to update ${errors.length} events`)
      }
      
      return results.map(result => result.data).filter(Boolean)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['database-calendar-events', user?.id] })
    }
  })

  // Delete events from database
  const deleteEventsMutation = useMutation({
    mutationFn: async (eventIds: string[]) => {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .in('id', eventIds)
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['database-calendar-events', user?.id] })
    }
  })

  // Update importance flag
  const updateImportanceMutation = useMutation({
    mutationFn: async ({ eventId, importance }: { eventId: string; importance: string }) => {
      const { data, error } = await supabase
        .from('calendar_events')
        .update({
          importance_flag: importance as any,
          importance_set_at: new Date().toISOString(),
          importance_set_by: user?.id
        })
        .eq('id', eventId)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['database-calendar-events', user?.id] })
    }
  })

  // Update database event after Google Calendar update
  const updateDatabaseEventMutation = useMutation({
    mutationFn: async ({ eventId, googleEventData }: { eventId: string; googleEventData: any }) => {
      const { data, error } = await supabase
        .from('calendar_events')
        .update({
          summary: googleEventData.summary,
          description: googleEventData.description || null,
          location: googleEventData.location || null,
          start_datetime: googleEventData.start?.dateTime ? new Date(googleEventData.start.dateTime).toISOString() : null,
          end_datetime: googleEventData.end?.dateTime ? new Date(googleEventData.end.dateTime).toISOString() : null,
          start_date: googleEventData.start?.date || null,
          end_date: googleEventData.end?.date || null,
          timezone: googleEventData.start?.timeZone || null,
          status: googleEventData.status || 'confirmed',
          google_updated_at: new Date().toISOString(),
          last_synced_at: new Date().toISOString(),
          sync_status: 'synced'
        })
        .eq('id', eventId)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['database-calendar-events', user?.id] })
    }
  })

  // Perform full sync
  const performSync = useCallback(async (autoResolveConflicts = false) => {
    if (!user?.id) {
      setSyncError('User not authenticated')
      return
    }

    setSyncStatus('syncing')
    setSyncError(null)

    try {
      // Fetch both Google and database events
      const [googleEvents] = await Promise.all([
        fetchGoogleEvents(),
        refetchDbEvents()
      ])

      // Compare and find differences
      const eventDelta = compareEvents(googleEvents, dbEvents)
      setDelta(eventDelta)

      if (autoResolveConflicts) {
        // Automatically sync all changes
        await applySyncChanges(eventDelta)
        setDelta(null)
      }

      setSyncStatus('complete')
    } catch (error) {
      console.error('Sync failed:', error)
      setSyncError(error instanceof Error ? error.message : 'Sync failed')
      setSyncStatus('error')
    }
  }, [user?.id, fetchGoogleEvents, refetchDbEvents, compareEvents, dbEvents])

  // Apply sync changes
  const applySyncChanges = useCallback(async (syncDelta: EventSyncDelta) => {
    if (!user?.id) return

    const promises: Promise<any>[] = []

    // Insert new events
    if (syncDelta.newInGoogle.length > 0) {
      const newEvents = syncDelta.newInGoogle.map(event => 
        googleEventToDbFormat(event, user.id)
      )
      promises.push(insertEventsMutation.mutateAsync(newEvents))
    }

    // Update existing events
    if (syncDelta.updatedInGoogle.length > 0) {
      const updates = syncDelta.updatedInGoogle.map(({ googleEvent, dbEvent }) => ({
        id: dbEvent.id,
        data: {
          ...googleEventToDbFormat(googleEvent, user.id),
          // Preserve custom fields that aren't from Google
          importance_flag: dbEvent.importance_flag,
          importance_set_at: dbEvent.importance_set_at,
          importance_set_by: dbEvent.importance_set_by
        }
      }))
      promises.push(updateEventsMutation.mutateAsync(updates))
    }

    // Delete removed events
    if (syncDelta.deletedFromGoogle.length > 0) {
      const eventIds = syncDelta.deletedFromGoogle.map(event => event.id)
      promises.push(deleteEventsMutation.mutateAsync(eventIds))
    }

    await Promise.all(promises)
  }, [user?.id, googleEventToDbFormat, insertEventsMutation, updateEventsMutation, deleteEventsMutation])

  // Auto-sync on mount if user is connected
  useEffect(() => {
    if (user?.id && dbEvents.length === 0) {
      // Perform initial sync if no events in database
      performSync(true)
    }
  }, [user?.id, dbEvents.length])

  return {
    // Data
    dbEvents,
    delta,
    
    // Status
    isLoading: isLoadingDbEvents || listGoogleEvents.isPending,
    syncStatus,
    syncError,
    
    // Actions
    performSync,
    applySyncChanges,
    updateImportance: updateImportanceMutation.mutate,
    updateDatabaseEvent: updateDatabaseEventMutation.mutate,
    clearDelta: () => setDelta(null),
    
    // Mutations
    isUpdatingImportance: updateImportanceMutation.isPending,
    isUpdatingDatabaseEvent: updateDatabaseEventMutation.isPending,
    isApplyingChanges: insertEventsMutation.isPending || updateEventsMutation.isPending || deleteEventsMutation.isPending
  }
}
