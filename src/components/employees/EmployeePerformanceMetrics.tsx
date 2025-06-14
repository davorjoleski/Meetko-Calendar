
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
        <CardTitle className="text-xl font-semibold">Skills Assessment</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Radar Chart - Larger */}
          <div className="lg:col-span-1">
            <ChartContainer config={chartConfig} className="h-96 w-full">
              <RadarChart data={skillsData} margin={{ top: 30, right: 40, bottom: 30, left: 40 }}>
                <PolarGrid />
                <PolarAngleAxis 
                  dataKey="skill" 
                  tick={{ fontSize: 13, fill: '#6B7280' }}
                  className="text-sm"
                />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]} 
                  tick={{ fontSize: 11, fill: '#9CA3AF' }}
                  tickCount={6}
                />
                <Radar
                  name="Skills Rating"
                  dataKey="rating"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.3}
                  strokeWidth={3}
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
          </div>
          
          {/* Skills Legend - Enhanced Layout */}
          <div className="lg:col-span-1 flex flex-col justify-center">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Skill Breakdown</h3>
            <div className="space-y-4">
              {skillsData.map((skill) => (
                <div key={skill.skill} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">{skill.skill}</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${skill.rating}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-purple-600 w-10 text-right">{skill.rating}%</span>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Summary Stats */}
            <div className="mt-8 p-4 bg-purple-50 rounded-lg">
              <h4 className="text-sm font-medium text-purple-900 mb-2">Performance Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-purple-600">Average Score:</span>
                  <span className="font-semibold text-purple-900 ml-2">
                    {Math.round(skillsData.reduce((acc, skill) => acc + skill.rating, 0) / skillsData.length)}%
                  </span>
                </div>
                <div>
                  <span className="text-purple-600">Top Skill:</span>
                  <span className="font-semibold text-purple-900 ml-2">
                    {skillsData.reduce((max, skill) => skill.rating > max.rating ? skill : max).skill}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeePerformanceMetrics;
