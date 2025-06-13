
import React from 'react';
import { Calendar, User } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';

const getMoodEmoji = (mood: number) => {
  const emojis = ['😔', '😕', '😐', '😊', '😄'];
  return emojis[mood - 1] || '😐';
};

const RecentMeetings = () => {
  const { data: meetings = [], isLoading, error } = useMeetings();
  
  // Get the 3 most recent meetings for the recent meetings widget
  const recentMeetings = meetings.slice(0, 3);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Meetings</h3>
        </div>
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">Loading meetings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Meetings</h3>
        </div>
        <div className="text-center py-4">
          <p className="text-red-600 text-sm">Error loading meetings</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Meetings</h3>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          View all
        </button>
      </div>
      
      {recentMeetings.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No recent meetings found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recentMeetings.map((meeting) => (
            <div key={meeting.id} className="flex items-center space-x-4 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-gray-600" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {meeting.employee_name}
                  </p>
                  <div className="flex items-center space-x-2">
                    {meeting.mood_score && (
                      <span className="text-lg">{getMoodEmoji(meeting.mood_score)}</span>
                    )}
                    <span className="text-xs text-gray-500">{formatDate(meeting.date)}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-500">{meeting.position}</p>
                
                <div className="flex items-center space-x-2 mt-2">
                  <div className="flex flex-wrap gap-1">
                    {meeting.topic_count > 0 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {meeting.topic_count} topics
                      </span>
                    )}
                    {meeting.action_item_count > 0 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {meeting.action_item_count} action items
                      </span>
                    )}
                    {meeting.summary && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Summary available
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentMeetings;
