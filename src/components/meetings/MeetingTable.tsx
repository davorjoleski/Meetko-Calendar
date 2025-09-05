import React, { useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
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
import { Calendar, Clock, TrendingUp, TrendingDown, Minus, Edit, Users, Trash2, CheckCircle, Monitor, AlertTriangle, Award, MapPin, Video } from 'lucide-react';
import { useMeetings } from '../../hooks/useMeetings';
import { useMeetingTypes } from '../../hooks/useMeetingTypes';
import { useAuth } from '../../hooks/useAuth';
import Register11Modal from './Register11Modal';
import { useQueryClient } from '@tanstack/react-query';
import { useDeleteGoogleCalendarEvent } from '../../hooks/useGoogleCalendar';

interface MeetingTableProps {
  searchTerm: string;
  selectedManager: string;
  selectedActions: string;
  selectedDateRange: string;
  employeeSearchTerm?: string;
  meetings?: any[];
  isLoading?: boolean;
  error?: any;
}

const MeetingTable: React.FC<MeetingTableProps> = ({
  searchTerm,
  selectedManager,
  selectedActions,
  selectedDateRange,
  employeeSearchTerm,
  meetings: propMeetings,
  isLoading: propIsLoading,
  error: propError,
}) => {
  const { user, userRole, getEffectiveUserId } = useAuth();
  const { data: fallbackMeetings = [], isLoading: fallbackIsLoading, error: fallbackError } = useMeetings();
  const { data: meetingTypes = [] } = useMeetingTypes();
  
  // Use prop data if provided, otherwise fallback to hook data
  const meetings = propMeetings !== undefined ? propMeetings : fallbackMeetings;
  const isLoading = propIsLoading !== undefined ? propIsLoading : fallbackIsLoading;
  const error = propError !== undefined ? propError : fallbackError;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteGoogleCalendarEvent = useDeleteGoogleCalendarEvent();
  const [editMeetingModalOpen, setEditMeetingModalOpen] = useState(false);
  const [selectedMeetingForEdit, setSelectedMeetingForEdit] = useState<any>(null);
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

    // Employee search filter - filter by employee name
    if (employeeSearchTerm) {
      const employeeName = meeting.employee_name?.toLowerCase() || '';
      const searchLower = employeeSearchTerm.toLowerCase();
      if (!employeeName.includes(searchLower)) return false;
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
    return effectiveUserId === meeting.manager_id;
  };

  const canDeleteMeeting = (meeting: any) => {
    const effectiveUserId = getEffectiveUserId();
    return effectiveUserId === meeting.manager_id;
  };

  const handleEditMeeting = (meeting: any) => {
    setSelectedMeetingForEdit(meeting);
    setEditMeetingModalOpen(true);
  };

  const getMeetingTypeIcon = (meetingTypeName: string | null) => {
    const name = meetingTypeName?.toLowerCase();
    if (name?.includes('1:1') || name?.includes('one-on-one')) {
      return <Users className="w-3 h-3 text-blue-500" />;
    } else if (name?.includes('performance')) {
      return <CheckCircle className="w-3 h-3 text-green-500" />;
    } else if (name?.includes('training')) {
      return <Monitor className="w-3 h-3 text-purple-500" />;
    } else if (name?.includes('evaluation')) {
      return <CheckCircle className="w-3 h-3 text-green-500" />;
    } else if (name?.includes('daily') || name?.includes('recurring')) {
      return <TrendingUp className="w-3 h-3 text-orange-500" />;
    } else if (name?.includes('alignment')) {
      return <TrendingUp className="w-3 h-3 text-indigo-500" />;
    } else if (name?.includes('accident')) {
      return <AlertTriangle className="w-3 h-3 text-red-500" />;
    } else if (name?.includes('event') || name?.includes('company')) {
      return <Award className="w-3 h-3 text-amber-500" />;
    } else {
      return <Calendar className="w-3 h-3 text-gray-500" />;
    }
  };

  const getLocationIcon = (location: string | null) => {
    return location === 'in_person' 
      ? <MapPin className="w-3 h-3 text-green-500" />
      : <Video className="w-3 h-3 text-blue-500" />;
  };

  const getLocationLabel = (location: string | null) => {
    return location === 'in_person' ? 'In Person' : 'Online';
  };

  const handleDeleteMeeting = async (meetingId: string) => {
    const effectiveUserId = getEffectiveUserId();
    const meetingToDelete = paginatedMeetings.find(m => m.id === meetingId);
    
    // Check if user can delete this meeting (they must be the creator)
    if (!canDeleteMeeting(meetingToDelete)) {
      toast({
        title: 'Access Denied',
        description: 'You can only delete meetings that you created.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setDeletingMeeting(meetingId);

      // Archive the meeting instead of deleting it
      const { error: archiveError } = await supabase
        .from('meetings')
        .update({ 
          archived: true,
          archived_at: new Date().toISOString(),
          archived_by: effectiveUserId
        })
        .eq('id', meetingId);

      if (archiveError) {
        throw archiveError;
      }

      // Update the cache by removing the archived meeting from the view
      queryClient.setQueryData(['meetings'], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.filter((mtg: any) => mtg.id !== meetingId);
      });

      // Also invalidate related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['all-meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetings-by-employee'] });

      toast({
        title: 'Meeting Archived',
        description: 'The meeting has been archived successfully. It will no longer appear in the meetings list.',
      });

    } catch (error) {
      console.error('Error archiving meeting:', error);
      toast({
        title: 'Error',
        description: 'Failed to archive meeting. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setDeletingMeeting(null);
    }
  };

  const convertMeetingToPreFilledData = (meeting: any) => {
    if (!meeting) return {};

    const meetingDate = new Date(meeting.date);
    const followUp = Array.isArray(meeting.followups)
      ? meeting.followups.map((item: any) => item.description).join('\n')
      : '';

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
      meeting_type_id: meeting.meeting_type_id,
      topics: [],
      follow_up: followUp,
      mood_score: meeting.mood_score || 3,
      status: meeting.status || 'healthy',
      status_reason: meeting.status_reason || '',
      action_items: '',
      location: meeting.location || 'online',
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
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Met with</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Meeting Type</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Mood</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Operations</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedMeetings.map((meeting) => {
              const { date, time } = formatDateTime(meeting.date);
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
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getMeetingTypeIcon(meeting.meeting_type_name)}
                      <span className="text-sm text-gray-700">
                        {meeting.meeting_type_name || 'Unknown'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getLocationIcon(meeting.location)}
                      <span className="text-sm text-gray-700">
                        {getLocationLabel(meeting.location)}
                      </span>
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

                      {canDeleteMeeting(meeting) && (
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
                                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                  Archiving...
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
                              <AlertDialogTitle>Archive Meeting</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to archive this meeting with{' '}
                                <strong>{meeting.employee_name}</strong>?
                                <span className="block mt-2 text-blue-600">
                                  📁 The meeting will be archived and hidden from the meetings list, but the data will be preserved in the database.
                                </span>
                                <span className="block mt-2 text-amber-600">
                                  ⚠️ You can only delete meetings that you created.
                                </span>
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteMeeting(meeting.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Archive Meeting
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