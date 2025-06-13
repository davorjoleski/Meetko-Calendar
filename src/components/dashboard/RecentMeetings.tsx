
import React from 'react';
import { Calendar, User } from 'lucide-react';

const recentMeetings = [
  {
    id: 1,
    employee: 'Sarah Johnson',
    role: 'Frontend Developer',
    date: '2024-01-15',
    mood: 4,
    topics: ['Career Goals', 'Project Feedback']
  },
  {
    id: 2,
    employee: 'Mike Chen',
    role: 'Backend Developer',
    date: '2024-01-14',
    mood: 3,
    topics: ['Performance Review', 'Training Needs']
  },
  {
    id: 3,
    employee: 'Emily Davis',
    role: 'UX Designer',
    date: '2024-01-14',
    mood: 5,
    topics: ['Well-being Check', 'Team Collaboration']
  },
];

const getMoodEmoji = (mood: number) => {
  const emojis = ['😔', '😕', '😐', '😊', '😄'];
  return emojis[mood - 1] || '😐';
};

const RecentMeetings = () => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Meetings</h3>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          View all
        </button>
      </div>
      
      <div className="space-y-4">
        {recentMeetings.map((meeting) => (
          <div key={meeting.id} className="flex items-center space-x-4 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-gray-600" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {meeting.employee}
                </p>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getMoodEmoji(meeting.mood)}</span>
                  <span className="text-xs text-gray-500">{meeting.date}</span>
                </div>
              </div>
              
              <p className="text-sm text-gray-500">{meeting.role}</p>
              
              <div className="flex items-center space-x-2 mt-2">
                <div className="flex flex-wrap gap-1">
                  {meeting.topics.map((topic, index) => (
                    <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentMeetings;
