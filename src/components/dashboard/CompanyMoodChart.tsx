import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useCompanyMoodData, TimeRange } from '../../hooks/useMoodData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Button } from '../ui/button';
import { CalendarIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { format } from 'date-fns';

const timeRangeOptions = [
  { value: 'this-week', label: 'This Week' },
  { value: 'last-week', label: 'Last Week' },
  { value: 'this-month', label: 'This Month' },
  { value: 'last-month', label: 'Last Month' },
  { value: 'mom', label: 'MOM' },
  { value: 'wow', label: 'WOW' },
  { value: 'custom', label: 'Custom' },
];

const CompanyMoodChart = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('this-month');
  const [customStartDate, setCustomStartDate] = useState<Date>();
  const [customEndDate, setCustomEndDate] = useState<Date>();
  const [isCustomDateOpen, setIsCustomDateOpen] = useState(false);

  const { data: moodData, isLoading, error } = useCompanyMoodData(
    selectedTimeRange,
    customStartDate,
    customEndDate
  );

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value as TimeRange);
    if (value !== 'custom') {
      setCustomStartDate(undefined);
      setCustomEndDate(undefined);
    }
  };

  const getTitle = (range: TimeRange): string => {
    switch (range) {
      case 'this-week':
        return 'Overall Company Mood - This Week';
      case 'last-week':
        return 'Overall Company Mood - Last Week';
      case 'this-month':
        return 'Overall Company Mood - This Month';
      case 'last-month':
        return 'Overall Company Mood - Last Month';
      case 'mom':
        return 'Overall Company Mood - Month over Month';
      case 'wow':
        return 'Overall Company Mood - Week over Week';
      case 'custom':
        return 'Overall Company Mood - Custom Period';
      default:
        return 'Overall Company Mood';
    }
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

  const renderComparisonData = () => {
    if (!moodData?.comparisonData) return null;

    const current = moodData.chartData.reduce((sum, point) => sum + point.mood * point.count, 0) / 
                   moodData.chartData.reduce((sum, point) => sum + point.count, 0);
    const comparison = moodData.comparisonData.averageMood;
    const difference = current - comparison;
    const percentageChange = comparison > 0 ? ((difference / comparison) * 100) : 0;

    const getTrendIcon = () => {
      if (Math.abs(difference) < 0.1) return <Minus className="w-4 h-4 text-gray-500" />;
      return difference > 0 ? 
        <TrendingUp className="w-4 h-4 text-green-500" /> : 
        <TrendingDown className="w-4 h-4 text-red-500" />;
    };

    const getTrendColor = () => {
      if (Math.abs(difference) < 0.1) return 'text-gray-600';
      return difference > 0 ? 'text-green-600' : 'text-red-600';
    };

    return (
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">vs {moodData.comparisonData.period}</p>
            <p className="text-xs text-gray-500">
              {moodData.comparisonData.count} meeting{moodData.comparisonData.count !== 1 ? 's' : ''}
            </p>
          </div>
          <div className={`flex items-center gap-2 ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="font-medium">
              {difference > 0 ? '+' : ''}{difference.toFixed(1)} 
              ({percentageChange.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>
    );
  };

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 h-full flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{getTitle(selectedTimeRange)}</h3>
          <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
            <SelectTrigger className="w-48">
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
    <div className="bg-white rounded-lg border border-gray-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{getTitle(selectedTimeRange)}</h3>
        <div className="flex items-center gap-2">
          <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
            <SelectTrigger className="w-48">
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
          
          {selectedTimeRange === 'custom' && (
            <Popover open={isCustomDateOpen} onOpenChange={setIsCustomDateOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-auto">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {customStartDate && customEndDate
                    ? `${format(customStartDate, 'MMM dd')} - ${format(customEndDate, 'MMM dd')}`
                    : 'Select dates'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <div className="p-4">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Start Date</label>
                      <Calendar
                        mode="single"
                        selected={customStartDate}
                        onSelect={setCustomStartDate}
                        className="rounded-md border"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">End Date</label>
                      <Calendar
                        mode="single"
                        selected={customEndDate}
                        onSelect={setCustomEndDate}
                        className="rounded-md border"
                      />
                    </div>
                    <Button 
                      onClick={() => setIsCustomDateOpen(false)}
                      className="w-full"
                      disabled={!customStartDate || !customEndDate}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
      
      <div className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-gray-600 text-sm">Loading company mood data...</p>
            </div>
          </div>
        ) : !moodData?.chartData || moodData.chartData.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-gray-500 mb-2">No mood data available</p>
              <p className="text-sm text-gray-400">
                No meetings with mood scores found for the selected period
              </p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={moodData.chartData}>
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
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      
      {moodData?.chartData && moodData.chartData.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
            <span>
              Total meetings: {moodData.chartData.reduce((sum, point) => sum + point.count, 0)}
            </span>
            <span>
              Average: {(moodData.chartData.reduce((sum, point) => sum + point.mood * point.count, 0) / 
                       moodData.chartData.reduce((sum, point) => sum + point.count, 0)).toFixed(1)}/5.0
            </span>
          </div>
          {renderComparisonData()}
        </div>
      )}
    </div>
  );
};

export default CompanyMoodChart; 