
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '../ui/chart';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

const EmployeePerformanceMetrics = () => {
  const skillsData = [
    { skill: 'Leadership', rating: 85, fullMark: 100 },
    { skill: 'Communication', rating: 92, fullMark: 100 },
    { skill: 'Technical Skills', rating: 78, fullMark: 100 },
    { skill: 'Problem Solving', rating: 88, fullMark: 100 },
    { skill: 'Teamwork', rating: 95, fullMark: 100 },
    { skill: 'Adaptability', rating: 82, fullMark: 100 },
    { skill: 'Time Management', rating: 76, fullMark: 100 },
    { skill: 'Creativity', rating: 89, fullMark: 100 },
  ];

  const chartConfig = {
    rating: {
      label: "Rating",
      color: "#8B5CF6",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Skills Assessment</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-80 w-full">
          <RadarChart data={skillsData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
            <PolarGrid />
            <PolarAngleAxis 
              dataKey="skill" 
              tick={{ fontSize: 12, fill: '#6B7280' }}
              className="text-xs"
            />
            <PolarRadiusAxis 
              angle={90} 
              domain={[0, 100]} 
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              tickCount={5}
            />
            <Radar
              name="Skills Rating"
              dataKey="rating"
              stroke="#8B5CF6"
              fill="#8B5CF6"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <ChartTooltip 
              content={
                <ChartTooltipContent 
                  formatter={(value, name) => [
                    `${value}%`, 
                    name
                  ]}
                  labelFormatter={(label) => `${label}`}
                />
              }
            />
          </RadarChart>
        </ChartContainer>
        
        {/* Skills Legend */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {skillsData.map((skill) => (
            <div key={skill.skill} className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{skill.skill}</span>
              <span className="font-medium text-purple-600">{skill.rating}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeePerformanceMetrics;
