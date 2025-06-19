import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, User, Clock, Monitor, Users } from 'lucide-react'
import { useScheduledMeetings } from '@/hooks/useScheduledMeetings'
import { useAuth } from '@/hooks/useAuth'

interface ScheduledMeetingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ScheduledMeetingsModal: React.FC<ScheduledMeetingsModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { data: scheduledMeetings, isLoading } = useScheduledMeetings()
  const { user } = useAuth()

  const getScheduledMeetingsThisMonth = () => {
    if (!scheduledMeetings || !user) return []
    
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    
    return scheduledMeetings
      .filter(meeting => {
        const meetingDate = new Date(meeting.scheduled_date)
        return meetingDate.getMonth() === currentMonth && 
               meetingDate.getFullYear() === currentYear &&
               meeting.status === 'scheduled' && // Only non-completed meetings
               meeting.manager_id === user.id
      })
      .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime()) // Sort by upcoming first
  }

  const monthlyScheduledMeetings = getScheduledMeetingsThisMonth()
  const currentMonthName = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date()
  }

  const isPast = (dateString: string) => {
    return new Date(dateString) < new Date()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Scheduled Meetings - {currentMonthName}
          </DialogTitle>
          <DialogDescription>
            All your scheduled meetings for this month that are not yet completed ({monthlyScheduledMeetings.length} total)
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-4 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : monthlyScheduledMeetings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No scheduled meetings</p>
              <p>You don't have any scheduled meetings for {currentMonthName}.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {monthlyScheduledMeetings.map((meeting) => (
                <div 
                  key={meeting.id} 
                  className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${
                    isPast(meeting.scheduled_date) 
                      ? 'bg-orange-50 border-orange-200' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          {meeting.employee ? `${meeting.employee.first_name} ${meeting.employee.last_name || ''}`.trim() : 'Unknown Employee'}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {meeting.employee?.department || 'No Department'}
                        </Badge>
                        <Badge className={getStatusColor(meeting.status)}>
                          {meeting.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDateTime(meeting.scheduled_date)}
                        </div>
                        
                        <div className="flex items-center gap-1">
                          {meeting.meeting_type === 'online' ? (
                            <Monitor className="w-3 h-3 text-green-600" />
                          ) : (
                            <Users className="w-3 h-3 text-blue-600" />
                          )}
                          <span className="capitalize">{meeting.meeting_type || 'online'}</span>
                        </div>

                        {isPast(meeting.scheduled_date) && (
                          <div className="flex items-center gap-1 text-orange-600">
                            <Clock className="w-3 h-3" />
                            <span className="text-xs font-medium">Overdue</span>
                          </div>
                        )}

                        {isUpcoming(meeting.scheduled_date) && (
                          <div className="flex items-center gap-1 text-green-600">
                            <Clock className="w-3 h-3" />
                            <span className="text-xs font-medium">Upcoming</span>
                          </div>
                        )}
                      </div>

                      {meeting.notes && (
                        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                          <span className="font-medium">Notes:</span> {meeting.notes}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Created: {new Date(meeting.created_at).toLocaleDateString()}</span>
                        {meeting.updated_at !== meeting.created_at && (
                          <span>Updated: {new Date(meeting.updated_at).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="border-t pt-4 flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ScheduledMeetingsModal 