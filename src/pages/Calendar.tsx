import { useAuth } from '@/hooks/useAuth'
import { Navigate } from 'react-router-dom'
import CalendarManager from '@/components/calendar/CalendarManager'

const Calendar = () => {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">
            Create and manage your Google Calendar events with attendee management
          </p>
        </div>
        
        <CalendarManager defaultTab="create" showSettings={true} />
      </div>
    </div>
  )
}

export default Calendar
