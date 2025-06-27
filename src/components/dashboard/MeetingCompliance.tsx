
import React, { useState } from 'react';
import { User, CalendarIcon } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Button } from '../ui/button';
import { useMeetingCompliance, ComplianceTimeRange, getTimeRangeLabel } from '../../hooks/useMeetingCompliance';
import { format } from 'date-fns';

const timeRangeOptions = [
  { value: 'this-week', label: 'This Week' },
  { value: 'last-week', label: 'Last Week' },
  { value: 'this-month', label: 'This Month' },
  { value: 'last-month', label: 'Last Month' },
  { value: 'custom', label: 'Custom' },
];

interface ComplianceManager {
  id: string;
  full_name: string;
  email: string;
  role: string;
  scheduled_count: number;
  completed_count: number;
  completion_rate: number;
}

const ComplianceList = ({ data, isLoading }: { data: ComplianceManager[]; isLoading: boolean }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between animate-pulse">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="h-4 bg-gray-200 rounded w-8"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <User className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p className="text-lg font-medium mb-2">No managers found</p>
        <p>No managers with this role found for the selected period.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header row */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg font-medium text-sm text-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8"></div> {/* Avatar placeholder */}
          <span>Manager</span>
        </div>
        <div className="flex items-center space-x-8">
          <span className="w-16 text-center">Scheduled</span>
          <span className="w-16 text-center">Completed</span>
        </div>
      </div>
      
      {/* Data rows */}
      {data.map((manager) => (
        <div key={manager.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <span className="text-sm font-medium text-gray-900">{manager.full_name}</span>
              <div className="text-xs text-gray-500">{manager.email}</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-8">
            <div className="w-16 text-center">
              <span className="text-sm font-medium text-gray-900">
                {manager.scheduled_count}
              </span>
            </div>
            <div className="w-16 text-center">
              <span className="text-sm font-medium text-gray-900">
                {manager.completed_count}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const MeetingCompliance = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<ComplianceTimeRange>('this-month');
  const [customStartDate, setCustomStartDate] = useState<Date>();
  const [customEndDate, setCustomEndDate] = useState<Date>();
  const [isCustomDateOpen, setIsCustomDateOpen] = useState(false);

  const { data: complianceData, isLoading, error } = useMeetingCompliance(
    selectedTimeRange,
    customStartDate,
    customEndDate
  );

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value as ComplianceTimeRange);
    if (value !== 'custom') {
      setCustomStartDate(undefined);
      setCustomEndDate(undefined);
    }
  };

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Meeting Compliance</h3>
        </div>
        <div className="text-center py-8 text-red-600">
          <p className="mb-2">Error loading compliance data</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Meeting Compliance - {getTimeRangeLabel(selectedTimeRange, customStartDate, customEndDate)}
        </h3>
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
      
      <Tabs defaultValue="people-managers" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="people-managers">People Managers</TabsTrigger>
          <TabsTrigger value="people-developers">People Developers</TabsTrigger>
        </TabsList>
        
        <TabsContent value="people-managers">
          <ComplianceList 
            data={complianceData?.people_managers || []} 
            isLoading={isLoading}
          />
        </TabsContent>
        
        <TabsContent value="people-developers">
          <ComplianceList 
            data={complianceData?.people_developers || []} 
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MeetingCompliance;
