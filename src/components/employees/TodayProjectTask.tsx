
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

const TodayProjectTask = () => {
  const tasks = [
    {
      id: 1,
      title: 'User Research',
      time: '9AM - 01PM',
      color: 'bg-green-500',
      avatars: ['UR1', 'UR2', 'UR3'],
      isActive: true
    },
    {
      id: 2,
      title: 'Meeting with Client',
      time: '11AM - 04PM',
      color: 'bg-blue-500',
      avatars: ['MC1', 'MC2', 'MC3']
    },
    {
      id: 3,
      title: 'Hi-Fi Design',
      time: '12AM - 03PM',
      color: 'bg-orange-500',
      avatars: ['HF1', 'HF2', 'HF3']
    },
    {
      id: 4,
      title: 'Competitor Analysis',
      time: '01PM - 05PM',
      color: 'bg-purple-500',
      avatars: ['CA1', 'CA2', 'CA3']
    },
    {
      id: 5,
      title: 'Meeting with Client',
      time: '02AM - 04PM',
      color: 'bg-blue-500',
      avatars: ['MC4', 'MC5', 'MC6']
    }
  ];

  const timeSlots = ['9 AM', '10 AM', '11 AM', '12 AM', '01 PM', '02 PM', '03 PM', '04 PM', '05 PM'];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">
          Today Project Task <span className="text-gray-500 font-normal">(5)</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Time axis */}
          <div className="flex justify-between text-xs text-gray-500 mb-4 px-4">
            {timeSlots.map((time) => (
              <div key={time} className="text-center">
                {time}
              </div>
            ))}
          </div>

          {/* Current time indicator */}
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-px h-80 bg-gray-300">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-black rounded-full">
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full" />
            </div>
            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded">
              01 PM
            </div>
          </div>

          {/* Tasks timeline */}
          <div className="space-y-3 mt-8">
            {tasks.map((task, index) => (
              <div key={task.id} className="flex items-center space-x-4">
                <div className="w-32 text-right">
                  <div className={`w-2 h-2 rounded-full ${task.color} inline-block mr-2`} />
                  <span className="text-sm font-medium text-gray-900">{task.title}</span>
                  <div className="text-xs text-gray-500">{task.time}</div>
                </div>
                
                <div className="flex-1 relative">
                  <div 
                    className={`${task.color} text-white px-4 py-2 rounded-full flex items-center justify-between relative`}
                    style={{
                      marginLeft: `${index * 10}%`,
                      width: `${60 - index * 5}%`
                    }}
                  >
                    <span className="text-sm font-medium">{task.title}</span>
                    <div className="flex -space-x-1">
                      {task.avatars.map((avatar, idx) => (
                        <Avatar key={idx} className="h-6 w-6 border-2 border-white">
                          <AvatarFallback className="text-xs bg-white text-gray-600">
                            {avatar.slice(-1)}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TodayProjectTask;
