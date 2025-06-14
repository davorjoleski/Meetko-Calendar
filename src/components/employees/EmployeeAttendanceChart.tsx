
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { ChevronDown } from 'lucide-react';

const EmployeeAttendanceChart = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('Yearly');

  const chartData = [
    { month: 'Jan', totalWorkdays: 23, present: 18, lateCheckin: 5 },
    { month: 'Feb', totalWorkdays: 25, present: 19, lateCheckin: 4 },
    { month: 'Mar', totalWorkdays: 26, present: 20, lateCheckin: 3 },
    { month: 'Apr', totalWorkdays: 28, present: 26, lateCheckin: 2 },
    { month: 'May', totalWorkdays: 27, present: 25, lateCheckin: 3 },
    { month: 'Jun', totalWorkdays: 25, present: 23, lateCheckin: 5 },
    { month: 'Jul', totalWorkdays: 24, present: 23, lateCheckin: 2 },
    { month: 'Aug', totalWorkdays: 26, present: 25, lateCheckin: 3 },
    { month: 'Sept', totalWorkdays: 25, present: 24, lateCheckin: 2 },
    { month: 'Oct', totalWorkdays: 27, present: 25, lateCheckin: 3 },
    { month: 'Nov', totalWorkdays: 26, present: 24, lateCheckin: 4 },
    { month: 'Dec', totalWorkdays: 25, present: 23, lateCheckin: 3 }
  ];

  const maxValue = Math.max(...chartData.map(d => d.totalWorkdays));
  const chartHeight = 300;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Attendance overview</CardTitle>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              {selectedPeriod}
              <ChevronDown className="w-4 h-4 ml-1" />
            </Button>
            <Button variant="outline" size="sm">Monthly</Button>
            <Button variant="outline" size="sm">Weekly</Button>
            <Button variant="ghost" size="sm">⋯</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <div className="text-2xl font-bold text-gray-900 mb-2">June 2024</div>
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-600">Total Workdays</span>
              <span className="font-semibold text-gray-900">23</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-gray-600">Present</span>
              <span className="font-semibold text-gray-900">18</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span className="text-gray-600">Late Check-in</span>
              <span className="font-semibold text-gray-900">5</span>
            </div>
          </div>
        </div>

        <div className="relative" style={{ height: chartHeight }}>
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 py-4">
            <span>30</span>
            <span>25</span>
            <span>20</span>
            <span>15</span>
            <span>10</span>
            <span>5</span>
            <span>0</span>
          </div>

          {/* Chart area */}
          <div className="ml-8 relative h-full">
            {/* Grid lines */}
            <div className="absolute inset-0">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-full border-t border-gray-100"
                  style={{ top: `${(i / 6) * 100}%` }}
                />
              ))}
            </div>

            {/* Chart bars */}
            <div className="relative h-full flex items-end justify-between px-4">
              {chartData.map((data, index) => {
                const totalHeight = (data.totalWorkdays / maxValue) * (chartHeight - 40);
                const presentHeight = (data.present / maxValue) * (chartHeight - 40);
                const lateHeight = (data.lateCheckin / maxValue) * (chartHeight - 40);
                
                return (
                  <div key={data.month} className="flex flex-col items-center space-y-1">
                    <div className="flex space-x-1" style={{ height: totalHeight }}>
                      {/* Total workdays line */}
                      <div
                        className="w-1 bg-green-500 rounded-full"
                        style={{ height: totalHeight }}
                      />
                      {/* Present line */}
                      <div
                        className="w-1 bg-blue-500 rounded-full"
                        style={{ height: presentHeight }}
                      />
                      {/* Late check-in line */}
                      <div
                        className="w-1 bg-purple-500 rounded-full"
                        style={{ height: lateHeight }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 mt-2">{data.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeeAttendanceChart;
