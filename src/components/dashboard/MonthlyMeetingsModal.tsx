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
import { Calendar, User, MessageSquare, ArrowRight, Monitor, Users } from 'lucide-react'
import { useMeetings } from '@/hooks/useMeetings'
import { useAuth } from '@/hooks/useAuth'

interface MonthlyMeetingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const MonthlyMeetingsModal: React.FC<MonthlyMeetingsModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { data: meetings, isLoading } = useMeetings()
  const { user } = useAuth()

  const getMonthlyMeetings = () => {
    if (!meetings || !user) return []
    
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    
    return meetings
      .filter(meeting => {
        const meetingDate = new Date(meeting.date)
        return meetingDate.getMonth() === currentMonth && 
               meetingDate.getFullYear() === currentYear &&
               meeting.manager_id === user.id
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const monthlyMeetings = getMonthlyMeetings()
  const currentMonthName = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getMoodColor = (score: number) => {
    if (score >= 4) return 'bg-green-100 text-green-800'
    if (score >= 3) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const getMoodEmoji = (score: number) => {
    if (score >= 4) return '😊'
    if (score >= 3) return '😐'
    return '😞'
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            1:1 Meetings - {currentMonthName}
          </DialogTitle>
          <DialogDescription>
            All your 1:1 meetings conducted this month ({monthlyMeetings.length} total)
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
          ) : monthlyMeetings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No meetings this month</p>
              <p>You haven't conducted any 1:1 meetings in {currentMonthName}.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {monthlyMeetings.map((meeting) => (
                <div key={meeting.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          {meeting.employee_name}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {meeting.department || 'No Department'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(meeting.date)}
                        </div>
                        
                        <div className="flex items-center gap-1">
                          {meeting.meeting_type === 'online' ? (
                            <Monitor className="w-3 h-3 text-green-600" />
                          ) : (
                            <Users className="w-3 h-3 text-blue-600" />
                          )}
                          <span className="capitalize">{meeting.meeting_type || 'online'}</span>
                        </div>

                        {meeting.mood_score && (
                          <div className="flex items-center gap-1">
                            <span className="text-lg">{getMoodEmoji(meeting.mood_score)}</span>
                            <Badge className={getMoodColor(meeting.mood_score)}>
                              {meeting.mood_score}/5
                            </Badge>
                          </div>
                        )}
                      </div>

                      {meeting.summary && (
                        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                          {meeting.summary}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        {meeting.action_points_count > 0 && (
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            <span>{meeting.action_points_count} topic{meeting.action_points_count !== 1 ? 's' : ''}</span>
                          </div>
                        )}
                        
                        {meeting.followups_count > 0 && (
                          <div className="flex items-center gap-1">
                            <ArrowRight className="w-3 h-3" />
                            <span>{meeting.followups_count} follow-up{meeting.followups_count !== 1 ? 's' : ''}</span>
                          </div>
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

export default MonthlyMeetingsModal 