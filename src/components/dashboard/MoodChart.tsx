import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMoodData, TimeRange } from '../../hooks/useMoodData';

const MoodChart = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('last-6-months');
  const { data: moodData, isLoading, error } = useMoodData(timeRange);

  const handleTimeRangeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setTimeRange(event.target.value as TimeRange);
  };

  const getTitle = (range: TimeRange): string => {
    switch (range) {
      case 'this-month':
        return 'Personal Mood for this month';
      case 'last-month':
        return 'Personal Mood for last month';
      case 'last-3-months':
        return 'Personal Mood for the last 3 months';
      case 'last-6-months':
        return 'Personal Mood for the last 6 months';
      case 'last-year':
        return 'Personal Mood for last year';
      case 'this-year':
        return 'Personal Mood for this year';
      case 'this-quarter-last-year':
        return 'Personal Mood for this quarter last year';
      default:
        return 'Personal Mood';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{getTitle(timeRange)}</h3>
        </div>
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{getTitle(timeRange)}</h3>
        </div>
        <div className="h-64 flex items-center justify-center">
          <p className="text-gray-500">Error loading mood data</p>
        </div>
      </div>
    );
  }

  const chartData = moodData || [];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{getTitle(timeRange)}</h3>
        <select 
          className="text-sm border border-gray-200 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={timeRange}
          onChange={handleTimeRangeChange}
        >
          <option value="last-6-months">Last 6 months</option>
          <option value="last-3-months">Last 3 months</option>
          <option value="this-year">This year</option>
          <option value="this-month">This month</option>
          <option value="last-month">Last month</option>
          <option value="last-year">Last year</option>
        </select>
      </div>
      <div className="h-64">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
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
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value: number, name: string) => [
                  `${value}/5`,
                  'Mood Score'
                ]}
              />
              <Line 
                type="monotone" 
                dataKey="mood" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 mb-2">No mood data available</p>
              <p className="text-sm text-gray-400">Complete some 1:1 meetings to see your mood trends</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodChart;
