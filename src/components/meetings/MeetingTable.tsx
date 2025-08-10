import React, { useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination';
import { Calendar, Clock, MessageSquare, TrendingUp, TrendingDown, Minus, Edit, Monitor, Users, CheckCircle, Loader2, Trash2 } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';
import { useAuth } from '../../hooks/useAuth';
import Register11Modal from './Register11Modal';
import { useQueryClient } from '@tanstack/react-query';
import { useDeleteGoogleCalendarEvent } from '../../hooks/useGoogleCalendar';

interface MeetingTableProps {
  searchTerm: string;
  selectedManager: string;
  selectedActions: string;
  selectedDateRange: string;
}

const MeetingTable: React.FC<MeetingTableProps> = ({
  searchTerm,
  selectedManager,
  selectedActions,
  selectedDateRange,
}) => {
  const { user, userRole, getEffectiveUserId } = useAuth();
  const { data: meetings = [], isLoading, error } = useMeetings();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteGoogleCalendarEvent = useDeleteGoogleCalendarEvent();
  const [editMeetingModalOpen, setEditMeetingModalOpen] = useState(false);
  const [selectedMeetingForEdit, setSelectedMeetingForEdit] = useState<any>(null);
  const [completingItems, setCompletingItems] = useState<Set<string>>(new Set());
  const [deletingMeeting, setDeletingMeeting] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const MEETINGS_PER_PAGE = 20;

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

    // Manager filter - filter by manager ID
    if (selectedManager !== 'all') {
      if (meeting.manager_id !== selectedManager) return false;
    }

    // Actions filter - now matching the status values from MeetingFilters
    if (selectedActions !== 'all') {
      const meetingStatus = meeting.status || 'healthy';
      // Handle the action_needed vs action-needed inconsistency
      const normalizedSelectedActions = selectedActions === 'action-needed' ? 'action_needed' : selectedActions;
      const normalizedMeetingStatus = meetingStatus === 'action-needed' ? 'action_needed' : meetingStatus;
      if (normalizedSelectedActions !== normalizedMeetingStatus) return false;
    }

    // Date range filter - now matching the values from MeetingFilters
    if (selectedDateRange !== 'all') {
      const meetingDate = new Date(meeting.date);
      const now = new Date();

      if (selectedDateRange === 'this-week') {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        if (meetingDate < startOfWeek) return false;
      } else if (selectedDateRange === 'this-month') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        if (meetingDate < startOfMonth) return false;
      } else if (selectedDateRange === 'last-30-days') {
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 30);
        if (meetingDate < thirtyDaysAgo) return false;
      } else if (selectedDateRange === 'last-60-days') {
        const sixtyDaysAgo = new Date(now);
        sixtyDaysAgo.setDate(now.getDate() - 60);
        if (meetingDate < sixtyDaysAgo) return false;
      }
    }

    return true;
  });

  // Pagination logic
  const totalMeetings = filteredMeetings.length;
  const totalPages = Math.ceil(totalMeetings / MEETINGS_PER_PAGE);
  const startIndex = (currentPage - 1) * MEETINGS_PER_PAGE;
  const endIndex = startIndex + MEETINGS_PER_PAGE;
  const paginatedMeetings = filteredMeetings.slice(startIndex, endIndex);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedManager, selectedActions, selectedDateRange]);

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

  const handleCompleteActionItem = async (meetingId: string, actionItemId: string) => {
    const itemKey = `${meetingId}-${actionItemId}`;

    try {
      // Add to completing items to show loading state
      setCompletingItems(prev => new Set([...prev, itemKey]));

      // Fetch the current meeting data
      const { data: meeting, error: fetchError } = await supabase
        .from('meetings')
        .select('action_points')
        .eq('id', meetingId)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      // Parse and update the action points
      const actionPoints = parseActionPoints(meeting.action_points);
      const updatedActionPoints = actionPoints.map((item: any) => {
        if (item.id === actionItemId) {
          return {
            ...item,
            status: 'completed',
            completed_at: new Date().toISOString(),
            status_of_completion: 'Marked as completed from meeting table'
          };
        }
        return item;
      });

      // Update the meeting with the new action points
      const { error: updateError } = await supabase
        .from('meetings')
        .update({ action_points: updatedActionPoints })
        .eq('id', meetingId);

      if (updateError) {
        throw updateError;
      }

      // Update the local cache with optimistic update
      queryClient.setQueryData(['meetings'], (oldData: any) => {
        if (!oldData) return oldData;

        return oldData.map((mtg: any) => {
          if (mtg.id === meetingId) {
            return {
              ...mtg,
              action_points: updatedActionPoints
            };
          }
          return mtg;
        });
      });

      toast({
        title: 'Action Item Completed',
        description: 'The action item has been marked as completed.',
      });

    } catch (error) {
      console.error('Error updating action item:', error);
      toast({
        title: 'Error',
        description: 'Failed to update action item. Please try again.',
        variant: 'destructive',
      });
    } finally {
      // Remove from completing items
      setCompletingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemKey);
        return newSet;
      });
    }
  };

  const handleDeleteMeeting = async (meetingId: string) => {
    if (userRole !== 'general_manager') {
      toast({
        title: 'Access Denied',
        description: 'Only General Managers can delete meetings.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setDeletingMeeting(meetingId);

      // First, get the meeting data to check for linked scheduled meeting and Google Calendar event
      const { data: meeting, error: fetchError } = await supabase
        .from('meetings')
        .select('scheduled_meeting_id, google_calendar_event_id')
        .eq('id', meetingId)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      // Delete the Google Calendar event if it exists
      if (meeting?.google_calendar_event_id && user?.id) {
        try {
          await deleteGoogleCalendarEvent.mutateAsync({
            userId: user.id,
            eventId: meeting.google_calendar_event_id
          });
        } catch (calendarError) {
          console.warn('Failed to delete Google Calendar event:', calendarError);
          // Don't throw error here - we still want to delete the meeting in our system
        }
      }

      // If there's a linked scheduled meeting, handle its Google Calendar event and delete it
      if (meeting.scheduled_meeting_id) {
        // Get scheduled meeting details to check for its Google Calendar event
        const { data: scheduledMeeting, error: scheduledFetchError } = await supabase
          .from('scheduled_meetings')
          .select('google_calendar_event_id')
          .eq('id', meeting.scheduled_meeting_id)
          .single();

        if (!scheduledFetchError && scheduledMeeting?.google_calendar_event_id && user?.id) {
          try {
            await deleteGoogleCalendarEvent.mutateAsync({
              userId: user.id,
              eventId: scheduledMeeting.google_calendar_event_id
            });
          } catch (calendarError) {
            console.warn('Failed to delete scheduled meeting Google Calendar event:', calendarError);
            // Don't throw error here - we still want to delete the meeting in our system
          }
        }

        // First, break the circular foreign key constraint by setting completed_meeting_id to NULL
        const { error: updateScheduledError } = await supabase
          .from('scheduled_meetings')
          .update({ completed_meeting_id: null })
          .eq('id', meeting.scheduled_meeting_id);

        if (updateScheduledError) {
          throw updateScheduledError;
        }

        // Then set the meeting's scheduled_meeting_id to NULL to break the other side of the circular reference
        const { error: updateMeetingError } = await supabase
          .from('meetings')
          .update({ scheduled_meeting_id: null })
          .eq('id', meetingId);

        if (updateMeetingError) {
          throw updateMeetingError;
        }

        // Now we can safely delete the scheduled meeting
        const { error: scheduledDeleteError } = await supabase
          .from('scheduled_meetings')
          .delete()
          .eq('id', meeting.scheduled_meeting_id);

        if (scheduledDeleteError) {
          throw scheduledDeleteError;
        }
      }

      // Delete the completed meeting
      const { error: meetingDeleteError } = await supabase
        .from('meetings')
        .delete()
        .eq('id', meetingId);

      if (meetingDeleteError) {
        throw meetingDeleteError;
      }

      // Update the cache by removing the deleted meeting
      queryClient.setQueryData(['meetings'], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.filter((mtg: any) => mtg.id !== meetingId);
      });

      // Also invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['scheduled-meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings-by-employee'] });
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] });

      toast({
        title: 'Meeting Deleted',
        description: meeting.scheduled_meeting_id
          ? 'The meeting, its linked scheduled meeting, and calendar events have been deleted successfully.'
          : 'The meeting and its calendar event have been deleted successfully.',
      });

    } catch (error) {
      console.error('Error deleting meeting:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete meeting. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setDeletingMeeting(null);
    }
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
        notes: topic.notes || '',
        priority: topic.priority || 'medium',
        urgency: topic.urgency || 'medium',
        status: topic.status || 'pending',
        status_of_completion: topic.status_of_completion || ''
      })) : [{ topic: '', notes: '', priority: 'medium', urgency: 'medium', status: 'pending', status_of_completion: '' }],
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
              {paginatedMeetings.map((meeting) => {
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
                        {actionPoints.length > 0 && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge variant="outline" className="text-xs cursor-help hover:bg-gray-50">
                                {pendingActions.length > 0
                                  ? `${pendingActions.length} pending`
                                  : 'All completed'}
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent
                              side="left"
                              className="w-96 p-0 bg-white border border-gray-200 shadow-lg rounded-lg"
                            >
                              <div className="max-h-96 overflow-y-auto">
                                {/* Header */}
                                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
                                  <h4 className="font-semibold text-gray-900">Meeting Details</h4>
                                  <p className="text-sm text-gray-600">
                                    {meeting.employee_name} • {formatDateTime(meeting.date).date}
                                  </p>
                                </div>

                                {/* Content */}
                                <div className="p-4 space-y-4">
                                  {/* Discussion Topics */}
                                  {actionPoints.filter((item: any) => item.type === 'topic').length > 0 && (
                                    <div>
                                      <h5 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                        Discussion Topics
                                      </h5>
                                      <div className="space-y-3">
                                        {actionPoints
                                          .filter((item: any) => item.type === 'topic')
                                          .map((item: any, index: number) => {
                                            const itemKey = `${meeting.id}-${item.id}`;
                                            const isCompleting = completingItems.has(itemKey);
                                            const isCompleted = item.status === 'completed';

                                            return (
                                              <div
                                                key={index}
                                                className={`p-3 rounded-lg border-l-4 ${isCompleted
                                                  ? 'bg-green-50 border-l-green-500'
                                                  : 'bg-blue-50 border-l-blue-500'
                                                  }`}
                                              >
                                                <div className="flex items-start justify-between">
                                                  <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                      {isCompleted && (
                                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                                      )}
                                                      <p className={`font-medium ${isCompleted ? 'text-green-900 line-through' : 'text-gray-900'
                                                        }`}>
                                                        {item.description}
                                                      </p>
                                                    </div>
                                                    {item.notes && (
                                                      <p className={`text-sm mb-2 ${isCompleted ? 'text-green-700' : 'text-gray-600'
                                                        }`}>
                                                        {item.notes}
                                                      </p>
                                                    )}
                                                    {isCompleted && item.completed_at && (
                                                      <p className="text-xs text-green-600 mb-2">
                                                        ✓ Completed on {new Date(item.completed_at).toLocaleDateString()}
                                                      </p>
                                                    )}
                                                    <div className="flex items-center gap-2 text-xs">
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs ${item.priority === 'high' ? 'border-red-300 text-red-700' :
                                                          item.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                                                            'border-green-300 text-green-700'
                                                          }`}
                                                      >
                                                        P: {item.priority || 'medium'}
                                                      </Badge>
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs ${item.urgency === 'high' ? 'border-purple-300 text-purple-700' :
                                                          item.urgency === 'medium' ? 'border-orange-300 text-orange-700' :
                                                            'border-blue-300 text-blue-700'
                                                          }`}
                                                      >
                                                        U: {item.urgency || 'medium'}
                                                      </Badge>
                                                      {isCompleted && (
                                                        <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                                                          ✓ Completed
                                                        </Badge>
                                                      )}
                                                    </div>
                                                  </div>
                                                  {item.status === 'pending' && userCanEdit && (
                                                    <Button
                                                      size="sm"
                                                      variant="outline"
                                                      className="ml-2 text-xs h-6 px-2"
                                                      onClick={() => handleCompleteActionItem(meeting.id, item.id)}
                                                      disabled={isCompleting}
                                                    >
                                                      {isCompleting ? (
                                                        <>
                                                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                                          Completing...
                                                        </>
                                                      ) : (
                                                        'Mark Complete'
                                                      )}
                                                    </Button>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })}
                                      </div>
                                    </div>
                                  )}

                                  {/* Action Items */}
                                  {actionPoints.filter((item: any) => item.type === 'action_item').length > 0 && (
                                    <div>
                                      <h5 className="font-semibold text-orange-700 mb-2 flex items-center gap-2">
                                        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                        Action Items
                                      </h5>
                                      <div className="space-y-3">
                                        {actionPoints
                                          .filter((item: any) => item.type === 'action_item')
                                          .map((item: any, index: number) => {
                                            const itemKey = `${meeting.id}-${item.id}`;
                                            const isCompleting = completingItems.has(itemKey);
                                            const isCompleted = item.status === 'completed';

                                            return (
                                              <div
                                                key={index}
                                                className={`p-3 rounded-lg border-l-4 ${isCompleted
                                                  ? 'bg-green-50 border-l-green-500'
                                                  : 'bg-orange-50 border-l-orange-500'
                                                  }`}
                                              >
                                                <div className="flex items-start justify-between">
                                                  <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                      {isCompleted && (
                                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                                      )}
                                                      <p className={`font-medium ${isCompleted ? 'text-green-900 line-through' : 'text-gray-900'
                                                        }`}>
                                                        {item.description}
                                                      </p>
                                                    </div>
                                                    {item.notes && (
                                                      <p className={`text-sm mb-2 ${isCompleted ? 'text-green-700' : 'text-gray-600'
                                                        }`}>
                                                        {item.notes}
                                                      </p>
                                                    )}
                                                    {isCompleted && item.completed_at && (
                                                      <p className="text-xs text-green-600 mb-2">
                                                        ✓ Completed on {new Date(item.completed_at).toLocaleDateString()}
                                                      </p>
                                                    )}
                                                    <div className="flex items-center gap-2 text-xs">
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs ${item.priority === 'high' ? 'border-red-300 text-red-700' :
                                                          item.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                                                            'border-green-300 text-green-700'
                                                          }`}
                                                      >
                                                        P: {item.priority || 'medium'}
                                                      </Badge>
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs ${item.urgency === 'high' ? 'border-purple-300 text-purple-700' :
                                                          item.urgency === 'medium' ? 'border-orange-300 text-orange-700' :
                                                            'border-blue-300 text-blue-700'
                                                          }`}
                                                      >
                                                        U: {item.urgency || 'medium'}
                                                      </Badge>
                                                      {isCompleted && (
                                                        <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                                                          ✓ Completed
                                                        </Badge>
                                                      )}
                                                    </div>
                                                  </div>
                                                  {item.status === 'pending' && userCanEdit && (
                                                    <Button
                                                      size="sm"
                                                      variant="outline"
                                                      className="ml-2 text-xs h-6 px-2"
                                                      onClick={() => handleCompleteActionItem(meeting.id, item.id)}
                                                      disabled={isCompleting}
                                                    >
                                                      {isCompleting ? (
                                                        <>
                                                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                                          Completing...
                                                        </>
                                                      ) : (
                                                        'Mark Complete'
                                                      )}
                                                    </Button>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })}
                                      </div>
                                    </div>
                                  )}

                                  {/* Follow-up Items */}
                                  {meeting.followups && Array.isArray(meeting.followups) && meeting.followups.length > 0 && (
                                    <div>
                                      <h5 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                        <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                                        Follow-up Items
                                      </h5>
                                      <div className="space-y-3">
                                        {meeting.followups.map((item: any, index: number) => {
                                          const itemKey = `${meeting.id}-${item.id}`;
                                          const isCompleting = completingItems.has(itemKey);
                                          const isCompleted = item.status === 'completed';

                                          return (
                                            <div
                                              key={index}
                                              className={`p-3 rounded-lg border-l-4 ${isCompleted
                                                ? 'bg-green-50 border-l-green-500'
                                                : 'bg-gray-50 border-l-gray-500'
                                                }`}
                                            >
                                              <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                  <div className="flex items-center gap-2 mb-1">
                                                    {isCompleted && (
                                                      <CheckCircle className="h-4 w-4 text-green-600" />
                                                    )}
                                                    <p className={`font-medium ${isCompleted ? 'text-green-900 line-through' : 'text-gray-900'
                                                      }`}>
                                                      {item.description}
                                                    </p>
                                                  </div>
                                                  {isCompleted && item.completed_at && (
                                                    <p className="text-xs text-green-600 mb-2">
                                                      ✓ Completed on {new Date(item.completed_at).toLocaleDateString()}
                                                    </p>
                                                  )}
                                                  <div className="flex items-center gap-2 text-xs">
                                                    <Badge
                                                      variant="outline"
                                                      className={`text-xs ${item.priority === 'high' ? 'border-red-300 text-red-700' :
                                                        item.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                                                          'border-green-300 text-green-700'
                                                        }`}
                                                    >
                                                      P: {item.priority || 'medium'}
                                                    </Badge>
                                                    <Badge
                                                      variant="outline"
                                                      className={`text-xs ${item.urgency === 'high' ? 'border-purple-300 text-purple-700' :
                                                        item.urgency === 'medium' ? 'border-orange-300 text-orange-700' :
                                                          'border-blue-300 text-blue-700'
                                                        }`}
                                                    >
                                                      U: {item.urgency || 'medium'}
                                                    </Badge>
                                                    {isCompleted && (
                                                      <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                                                        ✓ Completed
                                                      </Badge>
                                                    )}
                                                  </div>
                                                </div>
                                                {item.status === 'pending' && userCanEdit && (
                                                  <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="ml-2 text-xs h-6 px-2"
                                                    onClick={() => handleCompleteActionItem(meeting.id, item.id)}
                                                    disabled={isCompleting}
                                                  >
                                                    {isCompleting ? (
                                                      <>
                                                        <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                                        Completing...
                                                      </>
                                                    ) : (
                                                      'Mark Complete'
                                                    )}
                                                  </Button>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Footer */}
                                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 rounded-b-lg">
                                  <p className="text-xs text-gray-500">
                                    Created: {formatDateTime(meeting.date).date}
                                  </p>
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditMeeting(meeting)}
                          className="flex items-center gap-1"
                        >
                          <Edit className="h-3 w-3" />
                          {userCanEdit ? 'Edit' : 'View'}
                        </Button>

                        {userRole === 'general_manager' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                                disabled={deletingMeeting === meeting.id}
                              >
                                {deletingMeeting === meeting.id ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    Deleting...
                                  </>
                                ) : (
                                  <>
                                    <Trash2 className="h-3 w-3" />
                                    Delete
                                  </>
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Meeting</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this meeting with{' '}
                                  <strong>{meeting.employee_name}</strong>?
                                  {meeting.scheduled_meeting_id && (
                                    <span className="block mt-2 text-amber-600">
                                      ⚠️ This will also delete the linked scheduled meeting.
                                    </span>
                                  )}
                                  {((meeting as any).google_calendar_event_id || meeting.scheduled_meeting_id) && (
                                    <span className="block mt-2 text-blue-600">
                                      📅 Associated Google Calendar events will also be deleted.
                                    </span>
                                  )}
                                  <span className="block mt-2 text-red-600">
                                    This action cannot be undone.
                                  </span>
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteMeeting(meeting.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete Meeting
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Showing {startIndex + 1} to {Math.min(endIndex, totalMeetings)} of {totalMeetings} meetings
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => setCurrentPage(page)}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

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
