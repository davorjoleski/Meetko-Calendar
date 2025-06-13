import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import { MoreHorizontal, Calendar, Clock, User } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';
import { useAuth } from '../../hooks/useAuth';

interface MeetingTableProps {
  searchTerm: string;
  selectedMood: string;
  selectedActions: string;
  selectedDateRange: string;
}

const MeetingTable: React.FC<MeetingTableProps> = ({
  searchTerm,
  selectedMood,
  selectedActions,
  selectedDateRange,
}) => {
  const { user, userRole } = useAuth();
  const { data: meetings = [], isLoading, error } = useMeetings();

  // Calculate filtered meetings
  const filteredMeetings = meetings.filter((meeting) => {
    const matchesSearch = meeting.employee_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meeting.employee_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (meeting.summary || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Mood filter
    const matchesMood = selectedMood === 'all' || 
      (meeting.mood_score && meeting.mood_score.toString() === selectedMood);
    
    // Actions filter based on action points count
    let matchesActions = true;
    if (selectedActions !== 'all') {
      const actionPointsCount = meeting.action_points_count || 0;
      if (selectedActions === 'healthy') {
        matchesActions = actionPointsCount === 0;
      } else if (selectedActions === 'action-needed') {
        matchesActions = actionPointsCount >= 1 && actionPointsCount <= 3;
      } else if (selectedActions === 'critical') {
        matchesActions = actionPointsCount > 3;
      }
    }
    
    // Date range filter
    let matchesDateRange = true;
    if (selectedDateRange !== 'all' && meeting.date) {
      const meetingDate = new Date(meeting.date);
      const now = new Date();
      
      if (selectedDateRange === 'this-week') {
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        matchesDateRange = meetingDate >= weekStart;
      } else if (selectedDateRange === 'this-month') {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        matchesDateRange = meetingDate >= monthStart;
      } else if (selectedDateRange === 'last-30-days') {
        const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));
        matchesDateRange = meetingDate >= thirtyDaysAgo;
      } else if (selectedDateRange === 'last-60-days') {
        const sixtyDaysAgo = new Date(now.setDate(now.getDate() - 60));
        matchesDateRange = meetingDate >= sixtyDaysAgo;
      }
    }
    
    return matchesSearch && matchesMood && matchesActions && matchesDateRange;
  });

  const getStatusBadge = (meeting: any) => {
    // Use the actual status from database if available
    if (meeting.status) {
      switch (meeting.status) {
        case 'healthy':
          return <Badge variant="default" className="bg-green-100 text-green-800">Healthy</Badge>;
        case 'action_needed':
          return <Badge variant="default" className="bg-yellow-100 text-yellow-800">Action Needed</Badge>;
        case 'critical':
          return <Badge variant="default" className="bg-red-100 text-red-800">Critical</Badge>;
        default:
          return <Badge variant="default" className="bg-gray-100 text-gray-800">Unknown</Badge>;
      }
    }

    // Fallback to old logic if no status field
    const now = new Date();
    const meetingDate = new Date(meeting.date || '');
    
    if (meetingDate < now && meeting.summary) {
      return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>;
    } else if (meetingDate < now && !meeting.summary) {
      return <Badge variant="secondary" className="bg-red-100 text-red-800">Overdue</Badge>;
    } else {
      return <Badge variant="default" className="bg-blue-100 text-blue-800">Scheduled</Badge>;
    }
  };

  const getMoodEmoji = (score: number | null) => {
    if (!score) return '-';
    // Updated for 1-5 scale instead of 1-10
    const emojis = ['😔', '😟', '😐', '😊', '😄'];
    return emojis[score - 1] || '😐';
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };



  const renderActionPoints = (meeting: any) => {
    const actionPoints = Array.isArray(meeting.action_points) ? meeting.action_points : [];
    
    if (actionPoints.length === 0) {
      return <span className="text-gray-400">-</span>;
    }

    const truncateText = (text: string, maxLength: number = 20) => {
      if (!text) return '';
      if (text.length <= maxLength) return text;
      return text.substring(0, maxLength) + '...';
    };

    const formatActionPointTooltip = (point: any, index: number) => (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
        <div className="flex items-start justify-between mb-3">
          <h4 className="font-semibold text-gray-900 text-sm">
            Action Point {index + 1}
          </h4>
          {point.priority && (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              point.priority === 'high' 
                ? 'bg-red-100 text-red-700' 
                : point.priority === 'medium'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {point.priority}
            </span>
          )}
        </div>
        
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Description
            </p>
            <p className="text-sm text-gray-900 leading-relaxed">
              {point.description || 'No description provided'}
            </p>
          </div>
          
          {point.notes && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                Notes
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                {point.notes}
              </p>
            </div>
          )}
          
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            {point.status && (
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  point.status === 'completed' 
                    ? 'bg-green-500' 
                    : point.status === 'pending'
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}></div>
                <span className="text-xs text-gray-600 capitalize">
                  {point.status}
                </span>
              </div>
            )}
            
            {point.created_at && (
              <span className="text-xs text-gray-400">
                {new Date(point.created_at).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>
    );

    if (actionPoints.length === 1) {
      const point = actionPoints[0];
      return (
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <span className="inline-block">
              <Badge 
                variant="outline" 
                className="cursor-help max-w-[120px] truncate hover:bg-gray-50 transition-colors"
              >
                {truncateText(point.description || 'Action Point', 15)}
              </Badge>
            </span>
          </TooltipTrigger>
          <TooltipContent 
            side="top" 
            className="p-0 border-0 bg-transparent shadow-none"
            sideOffset={8}
          >
            {formatActionPointTooltip(point, 0)}
          </TooltipContent>
        </Tooltip>
      );
    }

    // Multiple action points - show bubbles
    return (
      <div className="flex flex-wrap gap-1 max-w-[200px]">
        {actionPoints.slice(0, 2).map((point, index) => (
          <Tooltip key={point.id || index} delayDuration={300}>
            <TooltipTrigger asChild>
              <span className="inline-block">
                <Badge 
                  variant="outline" 
                  className="cursor-help text-xs px-2 py-1 max-w-[80px] truncate hover:bg-gray-50 transition-colors"
                >
                  {truncateText(point.description || `Point ${index + 1}`, 12)}
                </Badge>
              </span>
            </TooltipTrigger>
            <TooltipContent 
              side="top" 
              className="p-0 border-0 bg-transparent shadow-none"
              sideOffset={8}
            >
              {formatActionPointTooltip(point, index)}
            </TooltipContent>
          </Tooltip>
        ))}
        
        {actionPoints.length > 2 && (
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <span className="inline-block">
                <Badge 
                  variant="secondary" 
                  className="cursor-help text-xs px-2 py-1 hover:bg-gray-200 transition-colors"
                >
                  +{actionPoints.length - 2}
                </Badge>
              </span>
            </TooltipTrigger>
            <TooltipContent 
              side="top" 
              className="p-0 border-0 bg-transparent shadow-none"
              sideOffset={8}
            >
                <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-md">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900 text-sm">
                      Additional Action Points ({actionPoints.length - 2})
                    </h4>
                    <span className="text-xs text-gray-500">
                      {actionPoints.length} total
                    </span>
                  </div>
                  
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {actionPoints.slice(2).map((point, index) => (
                      <div 
                        key={point.id || index + 2} 
                        className="border-l-2 border-blue-200 pl-3 py-2"
                      >
                        <div className="flex items-start justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900">
                            {point.description || `Action Point ${index + 3}`}
                          </p>
                          {point.priority && (
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ml-2 ${
                              point.priority === 'high' 
                                ? 'bg-red-100 text-red-700' 
                                : point.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {point.priority}
                            </span>
                          )}
                        </div>
                        
                        {point.notes && (
                          <p className="text-xs text-gray-600 mb-2">
                            {point.notes}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          {point.status && (
                            <div className="flex items-center space-x-1">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                point.status === 'completed' 
                                  ? 'bg-green-500' 
                                  : point.status === 'pending'
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}></div>
                              <span className="text-xs text-gray-500 capitalize">
                                {point.status}
                              </span>
                            </div>
                          )}
                          
                          {point.created_at && (
                            <span className="text-xs text-gray-400">
                              {new Date(point.created_at).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading meetings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center">
          <p className="text-red-600">Error loading meetings. Please try again.</p>
          <p className="text-red-500 text-sm mt-2">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Meetings ({filteredMeetings.length})
            </h3>
          </div>
        </div>
        
        <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Date & Time</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action Points</TableHead>
            <TableHead>Follow-ups</TableHead>
            <TableHead>Mood</TableHead>
            <TableHead>Summary</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredMeetings.map((meeting) => (
            <TableRow key={meeting.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-blue-500 text-white text-sm">
                      {getInitials(meeting.employee_name || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-gray-900">{meeting.employee_name}</div>
                    <div className="text-sm text-gray-500">{meeting.position}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-sm">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-900">{formatDate(meeting.date || '')}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-600">{formatTime(meeting.date || '')}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {getStatusBadge(meeting)}
              </TableCell>
              <TableCell>
                {renderActionPoints(meeting)}
              </TableCell>
              <TableCell>
                <div className="text-gray-900">{meeting.followups_count || 0}</div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getMoodEmoji(meeting.mood_score)}</span>
                  {meeting.mood_score && (
                    <span className="text-sm text-gray-600">{meeting.mood_score}/5</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="max-w-xs truncate text-gray-600 text-sm">
                  {meeting.summary || '-'}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {filteredMeetings.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-gray-500">No meetings found matching your criteria.</p>
        </div>
      )}
    </div>
    </TooltipProvider>
  );
};

export default MeetingTable;
