import { useState, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import {
    useGetUserGoogleCalendar,
    useListGoogleCalendarEvents,
    useCreateGoogleCalendarEvent,
    useDeleteGoogleCalendarEvent,
    useUpdateGoogleCalendarEvent
} from './useGoogleCalendar'

interface CalendarEvent {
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
}

interface EventFilters {
    searchTerm?: string
    status?: 'all' | 'upcoming' | 'past' | 'confirmed' | 'tentative' | 'cancelled'
    dateRange?: {
        start: Date
        end: Date
    }
}

export const useCalendarEvents = () => {
    const { user } = useAuth()
    const queryClient = useQueryClient()
    const { data: userCalendar } = useGetUserGoogleCalendar(user?.id || '')

    const [filters, setFilters] = useState<EventFilters>({
        searchTerm: '',
        status: 'all'
    })

    const isConnected = userCalendar?.google_calendar_email && userCalendar?.google_calendar_token_expires_at

    const listEventsMutation = useListGoogleCalendarEvents()

    // Query for fetching events
    const {
        data: events = [],
        isLoading,
        error,
        refetch
    } = useQuery<CalendarEvent[]>({
        queryKey: ['calendar-events', user?.id],
        queryFn: async () => {
            if (!user?.id || !isConnected) return []

            const result = await listEventsMutation.mutateAsync(user.id)

            if (result.success && result.events) {
                return result.events as CalendarEvent[]
            }

            throw new Error(result.error || 'Failed to fetch events')
        },
        enabled: Boolean(user?.id && isConnected),
        staleTime: 5 * 60 * 1000 // 5 minutes
    })

    // Create event mutation
    const createEventMutation = useCreateGoogleCalendarEvent()
    const createEvent = useCallback(async (eventData: any) => {
        if (!user?.id) throw new Error('User not authenticated')

        const result = await createEventMutation.mutateAsync({
            userId: user.id,
            eventData
        })

        if (result.success) {
            // Invalidate and refetch events
            queryClient.invalidateQueries({ queryKey: ['calendar-events', user.id] })
        }

        return result
    }, [user?.id, createEventMutation, queryClient])

    // Update event mutation
    const updateEventMutation = useUpdateGoogleCalendarEvent()
    const updateEvent = useCallback(async (eventId: string, eventData: any) => {
        if (!user?.id) throw new Error('User not authenticated')

        const result = await updateEventMutation.mutateAsync({
            userId: user.id,
            eventId,
            eventData
        })

        if (result.success) {
            queryClient.invalidateQueries({ queryKey: ['calendar-events', user.id] })
        }

        return result
    }, [user?.id, updateEventMutation, queryClient])

    // Delete event mutation
    const deleteEventMutation = useDeleteGoogleCalendarEvent()
    const deleteEvent = useCallback(async (eventId: string) => {
        if (!user?.id) throw new Error('User not authenticated')

        const result = await deleteEventMutation.mutateAsync({
            userId: user.id,
            eventId
        })

        if (result.success) {
            queryClient.invalidateQueries({ queryKey: ['calendar-events', user.id] })
        }

        return result
    }, [user?.id, deleteEventMutation, queryClient])

    // Filter events based on current filters
    const filteredEvents = useCallback(() => {
        let filtered = events

        if (filters.searchTerm) {
            const searchLower = filters.searchTerm.toLowerCase()
            filtered = filtered.filter(event =>
                event.summary.toLowerCase().includes(searchLower) ||
                event.description?.toLowerCase().includes(searchLower) ||
                event.location?.toLowerCase().includes(searchLower) ||
                event.attendees?.some(attendee =>
                    attendee.email.toLowerCase().includes(searchLower) ||
                    attendee.displayName?.toLowerCase().includes(searchLower)
                )
            )
        }

        if (filters.status && filters.status !== 'all') {
            if (filters.status === 'upcoming') {
                filtered = filtered.filter(event => {
                    const eventDate = new Date(event.start.dateTime || event.start.date || '')
                    return eventDate > new Date()
                })
            } else if (filters.status === 'past') {
                filtered = filtered.filter(event => {
                    const eventDate = new Date(event.start.dateTime || event.start.date || '')
                    return eventDate <= new Date()
                })
            } else {
                filtered = filtered.filter(event => event.status === filters.status)
            }
        }

        if (filters.dateRange) {
            filtered = filtered.filter(event => {
                const eventDate = new Date(event.start.dateTime || event.start.date || '')
                return eventDate >= filters.dateRange!.start && eventDate <= filters.dateRange!.end
            })
        }

        // Sort by start time (upcoming first)
        return filtered.sort((a, b) => {
            const dateA = new Date(a.start.dateTime || a.start.date || '')
            const dateB = new Date(b.start.dateTime || b.start.date || '')
            return dateA.getTime() - dateB.getTime()
        })
    }, [events, filters])

    // Get upcoming events (next 7 days)
    const upcomingEvents = useCallback(() => {
        const now = new Date()
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

        return events.filter(event => {
            const eventDate = new Date(event.start.dateTime || event.start.date || '')
            return eventDate >= now && eventDate <= nextWeek
        }).sort((a, b) => {
            const dateA = new Date(a.start.dateTime || a.start.date || '')
            const dateB = new Date(b.start.dateTime || b.start.date || '')
            return dateA.getTime() - dateB.getTime()
        })
    }, [events])

    // Get events for today
    const todayEvents = useCallback(() => {
        const today = new Date()
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)

        return events.filter(event => {
            const eventDate = new Date(event.start.dateTime || event.start.date || '')
            return eventDate >= startOfDay && eventDate <= endOfDay
        }).sort((a, b) => {
            const dateA = new Date(a.start.dateTime || a.start.date || '')
            const dateB = new Date(b.start.dateTime || b.start.date || '')
            return dateA.getTime() - dateB.getTime()
        })
    }, [events])

    // Statistics
    const stats = useCallback(() => {
        const now = new Date()
        const upcoming = events.filter(event => {
            const eventDate = new Date(event.start.dateTime || event.start.date || '')
            return eventDate > now
        })
        const past = events.filter(event => {
            const eventDate = new Date(event.start.dateTime || event.start.date || '')
            return eventDate <= now
        })
        const today = todayEvents()

        return {
            total: events.length,
            upcoming: upcoming.length,
            past: past.length,
            today: today.length,
            confirmed: events.filter(e => e.status === 'confirmed').length,
            tentative: events.filter(e => e.status === 'tentative').length,
            cancelled: events.filter(e => e.status === 'cancelled').length
        }
    }, [events, todayEvents])

    // Utility functions
    const formatEventDateTime = useCallback((event: CalendarEvent) => {
        const startDate = new Date(event.start.dateTime || event.start.date || '')
        const endDate = new Date(event.end.dateTime || event.end.date || '')

        if (event.start.date && !event.start.dateTime) {
            // All-day event
            return {
                isAllDay: true,
                startFormatted: startDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }),
                endFormatted: null
            }
        }

        return {
            isAllDay: false,
            startFormatted: startDate.toLocaleString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            }),
            endFormatted: endDate.toLocaleString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            })
        }
    }, [])

    const isEventUpcoming = useCallback((event: CalendarEvent) => {
        const eventDate = new Date(event.start.dateTime || event.start.date || '')
        return eventDate > new Date()
    }, [])

    const getEventDuration = useCallback((event: CalendarEvent) => {
        const startDate = new Date(event.start.dateTime || event.start.date || '')
        const endDate = new Date(event.end.dateTime || event.end.date || '')
        const durationMs = endDate.getTime() - startDate.getTime()
        const hours = Math.floor(durationMs / (1000 * 60 * 60))
        const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60))

        if (hours === 0) {
            return `${minutes} min`
        } else if (minutes === 0) {
            return `${hours} hr`
        } else {
            return `${hours} hr ${minutes} min`
        }
    }, [])

    return {
        // Data
        events,
        filteredEvents: filteredEvents(),
        upcomingEvents: upcomingEvents(),
        todayEvents: todayEvents(),
        stats: stats(),

        // State
        isLoading,
        error,
        isConnected,
        filters,

        // Actions
        createEvent,
        updateEvent,
        deleteEvent,
        refetch,
        setFilters,

        // Utilities
        formatEventDateTime,
        isEventUpcoming,
        getEventDuration,

        // Loading states
        isCreating: createEventMutation.isPending,
        isUpdating: updateEventMutation.isPending,
        isDeleting: deleteEventMutation.isPending
    }
}

export default useCalendarEvents
