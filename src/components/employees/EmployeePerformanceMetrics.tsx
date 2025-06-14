
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const EmployeePerformanceMetrics = () => {
  const metrics = [
    { label: 'Productivity', value: 80, color: '#8B5CF6' },
    { label: 'Adaptability', value: 90, color: '#8B5CF6' },
    { label: 'Efficiency', value: 90, color: '#8B5CF6' },
    { label: 'Leadership', value: 70, color: '#8B5CF6' },
    { label: 'Collaboration', value: 80, color: '#8B5CF6' },
    { label: 'Innovation', value: 60, color: '#8B5CF6' }
  ];

  const maxValue = 100;
  const centerX = 150;
  const centerY = 150;
  const radius = 100;

  const createPath = (startAngle: number, endAngle: number, value: number) => {
    const angle = (endAngle - startAngle) * (value / maxValue);
    const x1 = centerX + radius * Math.cos((startAngle * Math.PI) / 180);
    const y1 = centerY + radius * Math.sin((startAngle * Math.PI) / 180);
    const x2 = centerX + radius * Math.cos(((startAngle + angle) * Math.PI) / 180);
    const y2 = centerY + radius * Math.sin(((startAngle + angle) * Math.PI) / 180);

    const largeArcFlag = angle > 180 ? 1 : 0;

    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Performance Metrics (2024)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-80 flex items-center justify-center">
          <svg width="300" height="300" className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx={centerX}
              cy={centerY}
              r={radius}
              fill="none"
              stroke="#f3f4f6"
              strokeWidth="20"
            />
            
            {metrics.map((metric, index) => {
              const startAngle = (index * 60) - 90; // 60 degrees per segment, starting from top
              const endAngle = startAngle + 50; // 50 degrees for each segment with 10 degree gap
              const angle = 50 * (metric.value / maxValue);
              
              const x1 = centerX + (radius - 10) * Math.cos((startAngle * Math.PI) / 180);
              const y1 = centerY + (radius - 10) * Math.sin((startAngle * Math.PI) / 180);
              const x2 = centerX + (radius - 10) * Math.cos(((startAngle + angle) * Math.PI) / 180);
              const y2 = centerY + (radius - 10) * Math.sin(((startAngle + angle) * Math.PI) / 180);
              
              const largeArcFlag = angle > 180 ? 1 : 0;
              
              return (
                <path
                  key={metric.label}
                  d={`M ${centerX} ${centerY} L ${x1} ${y1} A ${radius - 10} ${radius - 10} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                  fill={metric.color}
                  opacity="0.8"
                />
              );
            })}
          </svg>
          
          {/* Labels */}
          <div className="absolute inset-0 flex items-center justify-center">
            {metrics.map((metric, index) => {
              const angle = (index * 60) - 90 + 25; // Center of each segment
              const labelRadius = radius + 30;
              const x = centerX + labelRadius * Math.cos((angle * Math.PI) / 180);
              const y = centerY + labelRadius * Math.sin((angle * Math.PI) / 180);
              
              return (
                <div
                  key={metric.label}
                  className="absolute text-sm font-medium text-gray-700"
                  style={{
                    left: `${x - 150}px`,
                    top: `${y - 150}px`,
                    transform: 'translate(50%, 50%)'
                  }}
                >
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">{metric.value}</div>
                    <div className="text-xs text-gray-500">{metric.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeePerformanceMetrics;
