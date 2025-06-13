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
import { MoreHorizontal, Calendar, Clock, User } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';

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
  const { data: meetings = [], isLoading, error } = useMeetings();

  const filteredMeetings = meetings.filter((meeting) => {
    const matchesSearch = meeting.employee_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meeting.employee_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (meeting.summary || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Mood filter
    const matchesMood = selectedMood === 'all' || 
      (meeting.mood_score && meeting.mood_score.toString() === selectedMood);
    
    // Actions filter based on action items count
    let matchesActions = true;
    if (selectedActions !== 'all') {
      const actionItemCount = meeting.action_item_count || 0;
      if (selectedActions === 'healthy') {
        matchesActions = actionItemCount === 0;
      } else if (selectedActions === 'action-needed') {
        matchesActions = actionItemCount >= 1 && actionItemCount <= 3;
      } else if (selectedActions === 'critical') {
        matchesActions = actionItemCount > 3;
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
    if (score >= 8) return '😊';
    if (score >= 6) return '😐';
    return '😟';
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
        </div>
      </div>
    );
  }

  return (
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
            <TableHead>Duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action Items</TableHead>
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
                <div className="text-gray-900">60 min</div>
              </TableCell>
              <TableCell>
                {getStatusBadge(meeting)}
              </TableCell>
              <TableCell>
                <div className="text-gray-900">{meeting.action_item_count || 0}</div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getMoodEmoji(meeting.mood_score)}</span>
                  {meeting.mood_score && (
                    <span className="text-sm text-gray-600">{meeting.mood_score}/10</span>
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
  );
};

export default MeetingTable;
