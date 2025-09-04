
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMoodData, TimeRange } from '../../hooks/useMoodData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const timeRangeOptions = [
  { value: 'this-month', label: 'This Month' },
  { value: 'last-month', label: 'Last Month' },
  { value: 'last-3-months', label: 'Last 3 Months' },
  { value: 'last-6-months', label: 'Last 6 Months' },
  { value: 'last-year', label: 'Last Year' },
  { value: 'this-quarter-last-year', label: 'This Quarter Last Year' },
];

const PeopleMoodChart = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('last-6-months');
  const { data: moodData = [], isLoading, error } = useMoodData(selectedTimeRange);

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value as TimeRange);
  };

  const formatTooltipContent = (value: any, name: string, props: any) => {
    if (name === 'mood') {
      const count = props.payload?.count || 0;
      return [
        `${value}/5.0`,
        `Average Mood (${count} meeting${count !== 1 ? 's' : ''})`
      ];
    }
    return [value, name];
  };

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 h-full flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Average Employee Mood</h3>
          <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
            <SelectTrigger className="w-40 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRangeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-2">Error loading mood data</p>
            <p className="text-sm text-gray-500">{error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Average Employee Mood</h3>
        <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
          <SelectTrigger className="w-40 h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timeRangeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-500 mx-auto mb-1"></div>
              <p className="text-gray-600 text-xs">Loading mood data...</p>
            </div>
          </div>
        ) : moodData.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-gray-500 mb-1 text-sm">No mood data available</p>
              <p className="text-xs text-gray-400">
                No meetings with mood scores found for the selected period
              </p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="period" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis 
                domain={[1, 5]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickFormatter={(value) => `${value}.0`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={formatTooltipContent}
                labelStyle={{ color: '#374151', fontWeight: 'medium' }}
              />
              <Line 
                type="monotone" 
                dataKey="mood" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      
      {moodData.length > 0 && (
        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
          <span>
            Total meetings: {moodData.reduce((sum, point) => sum + point.count, 0)}
          </span>
          <span>
            Average: {(moodData.reduce((sum, point) => sum + point.mood, 0) / moodData.length).toFixed(1)}/5.0
          </span>
        </div>
      )}
    </div>
  );
};

export default PeopleMoodChart;
