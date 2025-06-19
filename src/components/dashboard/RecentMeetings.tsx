import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Calendar, Clock, MessageSquare, ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';
import { Button } from '../ui/button';

const RecentMeetings = () => {
  const { data: meetings, isLoading } = useMeetings();
  const [expandedMeeting, setExpandedMeeting] = useState<string | null>(null);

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
    if (moodScore >= 5) return '😄';
    if (moodScore >= 4) return '😊';
    if (moodScore >= 3) return '😐';
    if (moodScore >= 2) return '😟';
    return '😔';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const parseActionPoints = (actionPoints: any): any[] => {
    if (!actionPoints) return [];
    if (Array.isArray(actionPoints)) return actionPoints;
    if (typeof actionPoints === 'string') {
      try {
        return JSON.parse(actionPoints);
      } catch {
        return [];
      }
    }
    return [];
  };

  const getTopics = (actionPoints: any[]) => {
    return actionPoints.filter(item => item.type === 'topic') || [];
  };

  const getFollowups = (followups: any) => {
    if (!followups) return [];
    if (Array.isArray(followups)) return followups;
    if (typeof followups === 'string') {
      try {
        return JSON.parse(followups);
      } catch {
        return [];
      }
    }
    return [];
  };

  const toggleExpanded = (meetingId: string) => {
    setExpandedMeeting(expandedMeeting === meetingId ? null : meetingId);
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
            recentMeetings.map((meeting) => {
              const actionPoints = parseActionPoints(meeting.action_points);
              const topics = getTopics(actionPoints);
              const followups = getFollowups(meeting.followups);
              const isExpanded = expandedMeeting === meeting.id;
              const hasDetails = topics.length > 0 || followups.length > 0;

              return (
                <div key={meeting.id} className="border rounded-lg hover:bg-gray-50 transition-colors">
                  {/* Main Meeting Row */}
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="text-2xl">{getMoodEmoji(meeting.mood_score)}</div>
                      <div className="flex-1">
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
                          {hasDetails && (
                            <div className="flex items-center space-x-3">
                              {topics.length > 0 && (
                                <div className="flex items-center space-x-1">
                                  <MessageSquare className="w-3 h-3" />
                                  <span>{topics.length} topic{topics.length !== 1 ? 's' : ''}</span>
                                </div>
                              )}
                              {followups.length > 0 && (
                                <div className="flex items-center space-x-1">
                                  <ArrowRight className="w-3 h-3" />
                                  <span>{followups.length} follow-up{followups.length !== 1 ? 's' : ''}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          Mood: {meeting.mood_score || 'N/A'}/5
                        </div>
                        {meeting.summary && (
                          <div className="text-xs text-gray-500 mt-1 max-w-48 truncate">
                            {meeting.summary}
                          </div>
                        )}
                      </div>
                      
                      {hasDetails && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpanded(meeting.id)}
                          className="h-8 w-8 p-0"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && hasDetails && (
                    <div className="px-4 pb-4 border-t bg-gray-50/50">
                      <div className="pt-3 space-y-3">
                        {/* Topics */}
                        {topics.length > 0 && (
                          <div>
                            <div className="flex items-center space-x-2 mb-2">
                              <MessageSquare className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">Discussion Topics</span>
                            </div>
                            <div className="space-y-2">
                              {topics.map((topic, index) => (
                                <div key={index} className="bg-white rounded p-2 border-l-2 border-blue-200">
                                  <div className="text-sm font-medium text-gray-900">
                                    {topic.description || topic.topic || 'Topic'}
                                  </div>
                                  {topic.notes && (
                                    <div className="text-xs text-gray-600 mt-1">
                                      {topic.notes}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Follow-ups */}
                        {followups.length > 0 && (
                          <div>
                            <div className="flex items-center space-x-2 mb-2">
                              <ArrowRight className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-gray-700">Follow-ups</span>
                            </div>
                            <div className="space-y-2">
                              {followups.map((followup, index) => (
                                <div key={index} className="bg-white rounded p-2 border-l-2 border-green-200">
                                  <div className="text-sm text-gray-900">
                                    {followup.description}
                                  </div>
                                  {followup.status && (
                                    <div className="text-xs text-gray-500 mt-1">
                                      Status: {followup.status}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentMeetings;
