
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Calendar, Clock, MessageSquare, ArrowRight, ChevronDown, ChevronRight, Eye } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { useMeetings } from '../../hooks/useMeetings';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/button';
import Register11Modal from '../meetings/Register11Modal';

const RecentMeetings = () => {
  const { data: meetings, isLoading } = useMeetings();
  const { userRole } = useAuth();
  const [expandedMeeting, setExpandedMeeting] = useState<string | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const getStatusLabel = (status?: string) => {
    if (!status) return 'unknown';
    return status.replace('_', ' ');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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

  const handleMeetingClick = (meetingId: string) => {
    console.log('🎯 Meeting clicked, ID:', meetingId);
    const meeting = meetings?.find(m => m.id === meetingId);
    console.log('📋 Opening modal with meeting:', meeting?.id, 'selectedMeetingId:', meetingId);
    setSelectedMeetingId(meetingId);
    setIsModalOpen(true);
  };

  const getTooltipContent = (meeting: any) => {
    const followups = getFollowups(meeting.followups);
    
    return (
      <div className="max-w-sm">
        <div className="font-semibold mb-2">Meeting Details</div>
        <div className="space-y-1 text-xs">
          <div><strong>Date:</strong> {formatDate(meeting.date)}</div>
          <div><strong>Mood:</strong> {meeting.mood_score}/5 {getMoodEmoji(meeting.mood_score)}</div>
          <div><strong>Status:</strong> {getStatusLabel(meeting.status)}</div>
          {meeting.summary && (
            <div><strong>Summary:</strong> {meeting.summary}</div>
          )}
          <div><strong>Action Points:</strong> See Action Points page</div>
          {followups.length > 0 && (
            <div><strong>Follow-ups:</strong> {followups.length} items</div>
          )}
        </div>
        <div className="mt-2 text-xs text-gray-400">Click to view full details</div>
      </div>
    );
  };

  const selectedMeeting = selectedMeetingId ? meetings?.find(m => m.id === selectedMeetingId) : null;

  return (
    <TooltipProvider>
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="w-4 h-4" />
            Recent Meetings
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto pt-0">
          <div className="space-y-2">
            {recentMeetings.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No recent meetings</p>
              </div>
            ) : (
              recentMeetings.map((meeting) => {
                const followups = getFollowups(meeting.followups);
                const topics = Array.isArray((meeting as any).topics) ? (meeting as any).topics : [];
                const isExpanded = expandedMeeting === meeting.id;
                const hasDetails = followups.length > 0; // Only followups, action points are in separate table

                return (
                  <Tooltip key={meeting.id}>
                    <TooltipTrigger asChild>
                      <div 
                        className="border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => handleMeetingClick(meeting.id)}
                      >
                        {/* Main Meeting Row */}
                        <div className="flex items-center justify-between p-3">
                          <div className="flex items-center space-x-2 flex-1">
                            <div className="text-lg hidden md:block">{getMoodEmoji(meeting.mood_score)}</div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-gray-900 text-sm">
                                  {userRole === 'employee' ? `With: ${meeting.manager_name}` : meeting.employee_name}
                                </span>
                                <Badge variant="secondary" className={`${getStatusColor(meeting.status)} text-xs px-2 py-0.5`}>
                                  {getStatusLabel(meeting.status)}
                                </Badge>
                              </div>
                              <div className="flex items-center space-x-3 text-xs text-gray-500 mt-0.5">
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
                          
                          <div className="flex items-center space-x-2">
                            <div className="text-right hidden md:block">
                              <div className="text-xs font-medium text-gray-900">
                                Mood: {meeting.mood_score || 'N/A'}/5
                              </div>
                              {meeting.summary && (
                                <div className="text-xs text-gray-500 mt-0.5 max-w-32 truncate">
                                  {meeting.summary}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Eye className="w-3 h-3 text-gray-400" />
                              {hasDetails && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleExpanded(meeting.id);
                                  }}
                                  className="h-6 w-6 p-0"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="h-3 w-3" />
                                  ) : (
                                    <ChevronRight className="h-3 w-3" />
                                  )}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && hasDetails && (
                          <div className="px-3 pb-3 border-t bg-gray-50/50">
                            <div className="pt-2 space-y-2">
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
                    </TooltipTrigger>
                    <TooltipContent side="left" className="w-auto">
                      {getTooltipContent(meeting)}
                    </TooltipContent>
                  </Tooltip>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Read-only Meeting Modal */}
      {selectedMeetingId && (
        <Register11Modal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          existingMeetingId={selectedMeetingId}
          isReadOnly={true}
        />
      )}
    </TooltipProvider>
  );
};

export default RecentMeetings;
