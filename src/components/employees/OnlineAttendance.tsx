
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

const OnlineAttendance = () => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Online Attendance
          </CardTitle>
          <span className="text-sm text-gray-500">{currentDate}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Time Display */}
        <div className="text-center">
          <div className="text-4xl font-bold text-gray-900 mb-2">
            05:15:47
          </div>
        </div>

        {/* Attendance Details */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Schedule break</span>
            <span className="text-sm font-medium text-gray-900">12:00 AM - 01:00 PM</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Location</span>
            <span className="text-sm font-medium text-gray-900">Dipa Inhouse</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Check in</span>
            <span className="text-sm font-medium text-gray-900">09:15 AM</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Target working hours</span>
            <span className="text-sm font-medium text-gray-900">8 Hours/day</span>
          </div>
        </div>

        {/* Clock Out Button */}
        <div className="pt-4">
          <Button variant="outline" className="w-full text-blue-600 border-blue-600 hover:bg-blue-50">
            🕐 Clock Out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default OnlineAttendance;
