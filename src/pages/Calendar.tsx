import { useAuth } from '@/hooks/useAuth'
import { Navigate } from 'react-router-dom'
import CalendarManager from '@/components/calendar/CalendarManager'
import RoleBasedSidebar from '@/components/layout/RoleBasedSidebar'
import SharedActionButtons from '@/components/layout/SharedActionButtons'
import UserSwitcher from '@/components/UserSwitcher'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'

const Calendar = () => {
  const { user, userRole, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <UserSwitcher />
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center mb-6">
                <SidebarTrigger className="mr-4" />
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
                  <p className="text-muted-foreground">
                    Create and manage your Google Calendar events with attendee management
                  </p>
                </div>
              </div>
              
              <CalendarManager defaultTab="create" showSettings={true} />
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

export default Calendar
