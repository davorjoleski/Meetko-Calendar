
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Calendar, Clock, Users } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';

const RecentMeetings = () => {
  const { data: meetings, isLoading } = useMeetings();

  if (isLoading) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>Recent Meetings</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center py-4">Loading meetings...</div>
        </CardContent>
      </Card>
    );
  }

  const recentMeetings = meetings?.slice(0, 5) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'at_risk':
        return 'bg-yellow-100 text-yellow-800';
      case 'needs_attention':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMoodEmoji = (moodScore: number | null) => {
    if (!moodScore) return '😐';
    if (moodScore >= 8) return '😊';
    if (moodScore >= 6) return '🙂';
    if (moodScore >= 4) return '😐';
    if (moodScore >= 2) return '😕';
    return '😢';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Recent Meetings
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        <div className="space-y-4">
          {recentMeetings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No recent meetings</p>
            </div>
          ) : (
            recentMeetings.map((meeting) => (
              <div key={meeting.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{getMoodEmoji(meeting.mood_score)}</div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">
                        {meeting.employee_name}
                      </span>
                      <Badge variant="secondary" className={getStatusColor(meeting.status)}>
                        {meeting.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(meeting.date)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{meeting.action_points_count || 0} action points</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>{meeting.followups_count || 0} follow-ups</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    Mood: {meeting.mood_score || 'N/A'}/10
                  </div>
                  {meeting.summary && (
                    <div className="text-xs text-gray-500 mt-1 max-w-48 truncate">
                      {meeting.summary}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentMeetings;
