
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Calendar, Clock, User } from 'lucide-react';
import { useScheduledMeetings } from '../../hooks/useScheduledMeetings';
import { format, isWithinInterval, addDays } from 'date-fns';

const UpcomingScheduledMeetings = () => {
  const { data: scheduledMeetings, isLoading } = useScheduledMeetings();

  if (isLoading) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>Upcoming Scheduled Meetings</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center py-4">Loading meetings...</div>
        </CardContent>
      </Card>
    );
  }

  // Filter meetings for the next 10 days
  const now = new Date();
  const tenDaysFromNow = addDays(now, 10);
  
  const upcomingMeetings = scheduledMeetings?.filter(meeting => {
    const meetingDate = new Date(meeting.scheduled_date);
    return isWithinInterval(meetingDate, { start: now, end: tenDaysFromNow });
  }).slice(0, 8) || []; // Limit to 8 meetings

  const getInitials = (firstName: string, lastName?: string) => {
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    return initials.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'MMM dd');
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'HH:mm');
  };

  const getMeetingTypeColor = (type: string) => {
    switch (type) {
      case 'weekly':
        return 'bg-blue-100 text-blue-800';
      case 'monthly':
        return 'bg-green-100 text-green-800';
      case 'quarterly':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Upcoming Scheduled Meetings
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        <div className="space-y-3">
          {upcomingMeetings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No upcoming meetings in the next 10 days</p>
            </div>
          ) : (
            upcomingMeetings.map((meeting) => (
              <div key={meeting.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={undefined} />
                    <AvatarFallback className="bg-blue-500 text-white text-sm">
                      {getInitials(meeting.employee.first_name, meeting.employee.last_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900 text-sm">
                        {meeting.employee.first_name} {meeting.employee.last_name}
                      </span>
                      <Badge variant="secondary" className={getMeetingTypeColor(meeting.meeting_type)}>
                        {meeting.meeting_type}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(meeting.scheduled_date)} at {formatTime(meeting.scheduled_date)}</span>
                      </div>
                    </div>
                    {meeting.agenda && (
                      <div className="text-xs text-gray-600 mt-1 truncate max-w-48">
                        {meeting.agenda}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UpcomingScheduledMeetings;
