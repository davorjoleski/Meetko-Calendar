
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { ChevronDown } from 'lucide-react';

const WorkReport = () => {
  // Generate chart data points for the curve
  const chartData = [
    { day: 'S 5', hours: 4.5 },
    { day: 'M 6', hours: 5.2 },
    { day: 'T 7', hours: 6.8 },
    { day: 'W 8', hours: 7.9 },
    { day: 'T 9', hours: 8.2 },
    { day: 'F 9', hours: 5.5 },
    { day: 'S 11', hours: 7.2 }
  ];

  const maxHours = 9;
  const chartHeight = 200;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Work Report
          </CardTitle>
          <Button variant="outline" size="sm">
            Weekly
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 py-4">
            <span>9h</span>
            <span>8h</span>
            <span>7h</span>
            <span>6h</span>
            <span>5h</span>
            <span>4h</span>
            <span>3h</span>
            <span>2h</span>
            <span>1h</span>
            <span>0h</span>
          </div>

          {/* Chart area */}
          <div className="ml-8 relative" style={{ height: chartHeight }}>
            {/* Grid lines */}
            <div className="absolute inset-0">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-full border-t border-gray-100"
                  style={{ top: `${(i / 9) * 100}%` }}
                />
              ))}
            </div>

            {/* Chart line */}
            <svg className="absolute inset-0 w-full h-full">
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </linearGradient>
              </defs>
              
              {/* Generate path */}
              <path
                d={`M ${chartData.map((point, index) => {
                  const x = (index / (chartData.length - 1)) * 100;
                  const y = (1 - point.hours / maxHours) * 100;
                  return `${index === 0 ? 'M' : 'L'} ${x}% ${y}%`;
                }).join(' ')}`}
                stroke="#3B82F6"
                strokeWidth="3"
                fill="none"
                className="drop-shadow-sm"
              />
              
              {/* Fill area under curve */}
              <path
                d={`M ${chartData.map((point, index) => {
                  const x = (index / (chartData.length - 1)) * 100;
                  const y = (1 - point.hours / maxHours) * 100;
                  return `${index === 0 ? 'M' : 'L'} ${x}% ${y}%`;
                }).join(' ')} L 100% 100% L 0% 100% Z`}
                fill="url(#gradient)"
              />

              {/* Data points */}
              {chartData.map((point, index) => {
                const x = (index / (chartData.length - 1)) * 100;
                const y = (1 - point.hours / maxHours) * 100;
                return (
                  <circle
                    key={index}
                    cx={`${x}%`}
                    cy={`${y}%`}
                    r="4"
                    fill="#3B82F6"
                    className="drop-shadow-sm"
                  />
                );
              })}

              {/* Highlight point (Thursday) */}
              <circle
                cx="57.14%"
                cy="8.89%"
                r="6"
                fill="#1F2937"
                className="drop-shadow"
              />
              <circle
                cx="57.14%"
                cy="8.89%"
                r="3"
                fill="white"
              />
            </svg>

            {/* Hours tooltip */}
            <div 
              className="absolute bg-gray-900 text-white text-xs px-2 py-1 rounded"
              style={{ 
                left: '57.14%', 
                top: '5%',
                transform: 'translateX(-50%)'
              }}
            >
              5.5 Hours
            </div>
          </div>

          {/* X-axis labels */}
          <div className="ml-8 flex justify-between text-xs text-gray-500 mt-4">
            {chartData.map((point) => (
              <span key={point.day}>{point.day}</span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WorkReport;
