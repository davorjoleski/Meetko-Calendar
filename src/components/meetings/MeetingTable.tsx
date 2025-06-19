import React, { useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Calendar, Clock, MessageSquare, TrendingUp, TrendingDown, Minus, Edit, Monitor, Users } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';
import { useAuth } from '../../hooks/useAuth';
import Register11Modal from './Register11Modal';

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
  const { user, getEffectiveUserId } = useAuth();
  const { data: meetings = [], isLoading, error } = useMeetings();
  const [editMeetingModalOpen, setEditMeetingModalOpen] = useState(false);
  const [selectedMeetingForEdit, setSelectedMeetingForEdit] = useState<any>(null);

  const getInitials = (firstName: string, lastName: string) => {
    if (!firstName || !lastName) return 'UN';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true
      })
    };
  };

  const getMoodIcon = (score: number) => {
    if (score >= 4) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (score <= 2) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-yellow-500" />;
  };

  const getMoodColor = (score: number) => {
    if (score >= 4) return 'text-green-600 bg-green-50';
    if (score <= 2) return 'text-red-600 bg-red-50';
    return 'text-yellow-600 bg-yellow-50';
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'healthy': return 'default';
      case 'action_needed': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'healthy': return 'Healthy';
      case 'action_needed': return 'Action Needed';
      case 'critical': return 'Critical';
      default: return status;
    }
  };

  const parseActionPoints = (actionPoints: any): any[] => {
    if (!actionPoints) return [];
    if (Array.isArray(actionPoints)) return actionPoints;
    if (typeof actionPoints === 'string') {
      try {
        return JSON.parse(actionPoints);
      } catch {
        return [];
      }
    }
    return [];
  };

  const hasActionItems = (actionPoints: any) => {
    const parsedActions = parseActionPoints(actionPoints);
    return parsedActions && parsedActions.length > 0 && parsedActions.some(item => item.status === 'pending');
  };

  // Parse employee name from employee_name field
  const parseEmployeeName = (employeeName: string) => {
    if (!employeeName) return { firstName: 'Unknown', lastName: 'Employee' };
    const nameParts = employeeName.trim().split(' ');
    return {
      firstName: nameParts[0] || 'Unknown',
      lastName: nameParts.slice(1).join(' ') || 'Employee'
    };
  };

  // Parse manager name from manager_name field
  const parseManagerName = (managerName: string) => {
    if (!managerName) return { firstName: 'Unknown', lastName: 'Manager' };
    const nameParts = managerName.trim().split(' ');
    return {
      firstName: nameParts[0] || 'Unknown',
      lastName: nameParts.slice(1).join(' ') || 'Manager'
    };
  };

  // Filter meetings based on search term and filters
  const filteredMeetings = meetings.filter((meeting) => {
    // Search filter
    if (searchTerm) {
      const employeeName = meeting.employee_name?.toLowerCase() || '';
      const managerName = meeting.manager_name?.toLowerCase() || '';
      const searchLower = searchTerm.toLowerCase();
      
      if (!employeeName.includes(searchLower) && !managerName.includes(searchLower)) {
        return false;
      }
    }

    // Mood filter
    if (selectedMood !== 'all') {
      const moodScore = meeting.mood_score || 3;
      if (selectedMood === 'positive' && moodScore < 4) return false;
      if (selectedMood === 'neutral' && (moodScore < 3 || moodScore > 3)) return false;
      if (selectedMood === 'negative' && moodScore > 2) return false;
    }

    // Actions filter
    if (selectedActions !== 'all') {
      const hasActions = hasActionItems(meeting.action_points);
      if (selectedActions === 'with_actions' && !hasActions) return false;
      if (selectedActions === 'without_actions' && hasActions) return false;
    }

    // Date range filter
    if (selectedDateRange !== 'all') {
      const meetingDate = new Date(meeting.date);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - meetingDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (selectedDateRange === 'last_week' && daysDiff > 7) return false;
      if (selectedDateRange === 'last_month' && daysDiff > 30) return false;
      if (selectedDateRange === 'last_quarter' && daysDiff > 90) return false;
    }

    return true;
  });

  const canEditMeeting = (meeting: any) => {
    const effectiveUserId = getEffectiveUserId();
    console.log('Checking edit permissions:', {
      effectiveUserId,
      meetingManagerId: meeting.manager_id,
      canEdit: effectiveUserId === meeting.manager_id
    });
    return effectiveUserId === meeting.manager_id;
  };

  const handleEditMeeting = (meeting: any) => {
    console.log('Opening edit modal for meeting:', {
      meetingId: meeting.id,
      managerId: meeting.manager_id,
      currentUser: getEffectiveUserId(),
      canEdit: canEditMeeting(meeting)
    });
    setSelectedMeetingForEdit(meeting);
    setEditMeetingModalOpen(true);
  };

  const getMeetingTypeIcon = (meetingType: string | null) => {
    if (meetingType === 'in_person') {
      return <Users className="w-3 h-3 text-blue-500" />;
    }
    return <Monitor className="w-3 h-3 text-green-500" />;
  };

  const getMeetingTypeLabel = (meetingType: string | null) => {
    if (meetingType === 'in_person') {
      return 'In Person';
    }
    return 'Online';
  };

  const convertMeetingToPreFilledData = (meeting: any) => {
    if (!meeting) return {};

    const meetingDate = new Date(meeting.date);
    const actionPoints = parseActionPoints(meeting.action_points);
    const topics = actionPoints.filter((item: any) => item.type === 'topic') || [];
    const followUp = Array.isArray(meeting.followups) 
      ? meeting.followups.map((item: any) => item.description).join('\n') 
      : '';
    const actionItems = actionPoints.filter((item: any) => item.type === 'action_item')
      .map((item: any) => item.description).join('\n') || '';

    // Only include personal message if user is the meeting owner
    const isOwner = canEditMeeting(meeting);

    return {
      agenda: meeting.agenda || '',
      meeting_date: meetingDate,
      meeting_time: meetingDate.toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      topics: topics.length > 0 ? topics.map((topic: any) => ({
        topic: topic.description || '',
        notes: topic.notes || ''
      })) : [{ topic: '', notes: '' }],
      follow_up: followUp,
      mood_score: meeting.mood_score || 3,
      status: meeting.status || 'healthy',
      status_reason: meeting.status_reason || '',
      action_items: actionItems,
      meeting_type: meeting.meeting_type || 'online',
      personal_message: isOwner ? (meeting.personal_message || '') : ''
    };
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center">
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
    <>
      <div className="bg-white rounded-lg border border-gray-200">
        <TooltipProvider>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Met with</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Mood</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
                <TableHead className="text-right">Operations</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMeetings.map((meeting) => {
                const { date, time } = formatDateTime(meeting.date);
                const actionPoints = parseActionPoints(meeting.action_points);
                const pendingActions = actionPoints.filter((item: any) => item.status === 'pending');
                const { firstName, lastName } = parseEmployeeName(meeting.employee_name);
                const { firstName: managerFirstName, lastName: managerLastName } = parseManagerName(meeting.manager_name);
                const userCanEdit = canEditMeeting(meeting);

                return (
                  <TableRow key={meeting.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(firstName, lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900">
                            {meeting.employee_name || 'Unknown Employee'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {meeting.department || 'Unknown Department'}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(managerFirstName, managerLastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900">
                            {meeting.manager_name || 'Unknown Manager'}
                          </div>
                          <div className="text-sm text-gray-500">
                            Meeting Owner
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-900">{date}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-600">{time}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs">
                          {getMeetingTypeIcon(meeting.meeting_type)}
                          <span className="text-gray-500">{getMeetingTypeLabel(meeting.meeting_type)}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getMoodColor(meeting.mood_score || 3)}`}>
                        {getMoodIcon(meeting.mood_score || 3)}
                        <span>{meeting.mood_score || 3}/5</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(meeting.status || 'healthy')}>
                        {getStatusLabel(meeting.status || 'healthy')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                          <MessageSquare className="w-3 h-3" />
                          <span>{actionPoints.length}</span>
                        </div>
                        {pendingActions.length > 0 && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge variant="secondary" className="text-xs cursor-help">
                                {pendingActions.length} pending
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-sm">
                              <div className="space-y-2">
                                <p className="font-medium text-sm">Pending Action Items:</p>
                                <ul className="space-y-1">
                                  {pendingActions.map((action: any, index: number) => (
                                    <li key={index} className="text-xs">
                                      {action.description || action.topic || 'Action item'}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditMeeting(meeting)}
                        className="flex items-center gap-1"
                      >
                        <Edit className="h-3 w-3" />
                        {userCanEdit ? 'Edit' : 'View'}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TooltipProvider>

        {filteredMeetings.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-gray-500">No meetings found.</p>
          </div>
        )}
      </div>

      {selectedMeetingForEdit && (
        <Register11Modal
          open={editMeetingModalOpen}
          onOpenChange={setEditMeetingModalOpen}
          preSelectedEmployeeId={selectedMeetingForEdit.employee_id}
          existingMeetingId={selectedMeetingForEdit.id}
          preFilledData={convertMeetingToPreFilledData(selectedMeetingForEdit)}
          isReadOnly={!canEditMeeting(selectedMeetingForEdit)}
          isEditMode={canEditMeeting(selectedMeetingForEdit)}
        />
      )}
    </>
  );
};

export default MeetingTable;
