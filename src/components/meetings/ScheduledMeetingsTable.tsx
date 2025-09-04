import React, { useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Input } from '../ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Calendar, Clock, X, CheckCircle, Search, ExternalLink, Edit, Users, Monitor, AlertTriangle, Award, TrendingUp, MapPin, Video } from 'lucide-react';
import { useScheduledMeetings, useCancelScheduledMeeting } from '../../hooks/useScheduledMeetings';
import type { ScheduledMeeting } from '../../hooks/useScheduledMeetings';
import { useAuth } from '../../hooks/useAuth';
import { useMeetingTypes } from '../../hooks/useMeetingTypes';
import RegisterEvent from '../events/RegisterEvent';
import AddEventModal from '../events/AddEventModal';
import { useToast } from '@/hooks/use-toast';
import type { MeetingLocation } from '@/integrations/supabase/types';

interface ScheduledMeetingsTableProps {
  forceMyMeetingsView?: boolean;
}

// Type guard functions for better type safety
const isLocationValid = (location: string): location is MeetingLocation => {
  return location === 'online' || location === 'in_person';
};

const ScheduledMeetingsTable = ({ forceMyMeetingsView = false }: ScheduledMeetingsTableProps) => {
  const { userRole } = useAuth();
  const { data: scheduledMeetings = [], isLoading, error } = useScheduledMeetings({ forceMyMeetingsView });
  const { data: meetingTypes = [] } = useMeetingTypes();
  const cancelScheduledMeeting = useCancelScheduledMeeting();
  const { toast } = useToast();
  const [completeMeetingModalOpen, setCompleteMeetingModalOpen] = useState(false);
  const [selectedMeetingForCompletion, setSelectedMeetingForCompletion] = useState<string | null>(null);
  const [editMeetingModalOpen, setEditMeetingModalOpen] = useState(false);
  const [selectedMeetingForEdit, setSelectedMeetingForEdit] = useState<ScheduledMeeting | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [meetingToCancel, setMeetingToCancel] = useState<string | null>(null);

  // Filter meetings based on search term (now includes manager name)
  const filteredMeetings = scheduledMeetings.filter((meeting) => {
    if (!searchTerm) return true;

    const employeeName = `${meeting.employee?.first_name || ''} ${meeting.employee?.last_name || ''}`.toLowerCase();
    const managerName = `${meeting.manager?.full_name || ''}`.toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    return employeeName.includes(searchLower) || managerName.includes(searchLower);
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getManagerInitials = (fullName: string) => {
    const names = fullName.split(' ');
    if (names.length >= 2) {
      return `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  const formatRole = (role: string) => {
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getMeetingTypeIcon = (meetingTypeName: string) => {
    switch (meetingTypeName?.toLowerCase()) {
      case '1:1 meeting':
        return <Users className="w-3 h-3 text-blue-500" />;
      case 'performance evaluation':
        return <CheckCircle className="w-3 h-3 text-green-500" />;
      case 'training':
        return <Monitor className="w-3 h-3 text-purple-500" />;
      case 'recurring daily':
        return <Clock className="w-3 h-3 text-orange-500" />;
      case 'alignment':
        return <TrendingUp className="w-3 h-3 text-indigo-500" />;
      case 'accident meeting':
        return <AlertTriangle className="w-3 h-3 text-red-500" />;
      case 'company event':
        return <Award className="w-3 h-3 text-amber-500" />;
      case 'other':
        return <Calendar className="w-3 h-3 text-gray-500" />;
      default:
        return <Calendar className="w-3 h-3 text-gray-400" />;
    }
  };

  const getMeetingTypeById = (meetingTypeId: string) => {
    return meetingTypes.find(type => type.id === meetingTypeId);
  };

  const getLocationIcon = (location?: MeetingLocation | null) => {
    switch (location) {
      case 'online':
        return <Video className="w-3 h-3 text-blue-500" />;
      case 'in_person':
        return <MapPin className="w-3 h-3 text-green-500" />;
      default:
        return <Video className="w-3 h-3 text-gray-400" />;
    }
  };

  const getLocationLabel = (location?: MeetingLocation | null) => {
    switch (location) {
      case 'online':
        return 'Online';
      case 'in_person':
        return 'In-Person';
      default:
        return 'Online';
    }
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

  const getDueStatus = (scheduledDate: string) => {
    const now = new Date();
    const dueDate = new Date(scheduledDate);
    const diffHours = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffHours / 24);

    if (diffHours < 0) {
      const overdueDays = Math.abs(diffDays);
      return {
        label: `Overdue by ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'}`,
        variant: 'destructive' as const,
        urgent: true
      };
    } else if (diffHours <= 2) {
      return {
        label: `Due in ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'}`,
        variant: 'destructive' as const,
        urgent: true
      };
    } else if (diffHours <= 24) {
      return {
        label: `Due in ${diffHours} hours`,
        variant: 'secondary' as const,
        urgent: false
      };
    } else {
      return {
        label: `Due in ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`,
        variant: 'outline' as const,
        urgent: false
      };
    }
  };

  const handleCompleteMeeting = (meetingId: string) => {
    const meeting = scheduledMeetings.find(m => m.id === meetingId);
    if (meeting) {
      setSelectedMeetingForEdit(meeting); // Reuse the same state
      setSelectedMeetingForCompletion(meetingId);
      setCompleteMeetingModalOpen(true);
    }
  };

  const handleEditMeeting = (meeting: ScheduledMeeting) => {
    setSelectedMeetingForEdit(meeting);
    setEditMeetingModalOpen(true);
  };

  const handleMeetingUpdated = () => {
    setEditMeetingModalOpen(false);
    setSelectedMeetingForEdit(null);
  };

  const handleMeetingCompleted = () => {
    setCompleteMeetingModalOpen(false);
    setSelectedMeetingForCompletion(null);
    setSelectedMeetingForEdit(null);
  };

  const handleCancelMeetingClick = (meetingId: string) => {
    setMeetingToCancel(meetingId);
    setCancelConfirmOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!meetingToCancel) return;

    try {
      await cancelScheduledMeeting.mutateAsync(meetingToCancel);
      toast({
        title: 'Success',
        description: 'Meeting cancelled successfully. Google Calendar event has also been removed.',
      });
    } catch (error) {
      console.error('Error cancelling meeting:', error);
      toast({
        title: 'Error',
        description: 'Failed to cancel meeting. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCancelConfirmOpen(false);
      setMeetingToCancel(null);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center">
          <p className="text-gray-600">Loading scheduled meetings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center">
          <p className="text-red-600">Error loading scheduled meetings. Please try again.</p>
          <p className="text-red-500 text-sm mt-2">{error.message}</p>
        </div>
      </div>
    );
  }

  const getSelectedMeetingData = () => {
    if (!selectedMeetingForCompletion) return null;
    return filteredMeetings.find(m => m.id === selectedMeetingForCompletion);
  };

  const selectedMeeting = getSelectedMeetingData();

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200">
        {/* Search input */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by employee or manager name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>With</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Meeting Type</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMeetings.map((meeting) => {
              const { date, time } = formatDateTime(meeting.scheduled_date);
              const dueStatus = getDueStatus(meeting.scheduled_date);

              // Safety check for employee data
              if (!meeting.employee) {
                console.warn('Meeting missing employee data:', meeting.id);
                return null;
              }

              // Safety check for manager data
              if (!meeting.manager) {
                console.warn('Meeting missing manager data:', meeting.id);
                return null;
              }

              const meetingType = getMeetingTypeById(meeting.meeting_type_id);

              return (
                <TableRow key={meeting.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(meeting.employee.first_name, meeting.employee.last_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-gray-900">
                          {meeting.employee.first_name} {meeting.employee.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {meeting.employee.department} • {meeting.employee.position}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs bg-blue-100 text-blue-700">
                          {getManagerInitials(meeting.manager.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-gray-900">
                          {meeting.manager.full_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatRole(meeting.manager.role)}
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
                      {getMeetingTypeIcon(meetingType?.name || 'Other')}
                      <span className="text-sm text-gray-700">
                        {meetingType?.name || 'Other'}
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
                    <Badge variant={dueStatus.variant}>
                      {dueStatus.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const startDate = new Date(meeting.scheduled_date);
                          const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour duration
                          const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`1:1 Meeting with ${meeting.employee.first_name} ${meeting.employee.last_name}`)}&dates=${startDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${endDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}&details=${encodeURIComponent(meeting.agenda || 'One-on-one meeting')}&location=${encodeURIComponent('Meeting Room')}`;
                          window.open(googleCalendarUrl, '_blank');
                        }}
                        title="View in Google Calendar"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditMeeting(meeting)}
                        className="flex items-center gap-1"
                        title="Edit Meeting"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleCompleteMeeting(meeting.id)}
                        className="flex items-center gap-1"
                      >
                        <CheckCircle className="h-3 w-3" />
                        Complete
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelMeetingClick(meeting.id)}
                        className="flex items-center gap-1"
                      >
                        <X className="h-3 w-3" />
                        Cancel
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {filteredMeetings.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-gray-500">
              {searchTerm ? 'No meetings found matching your search.' : 'No scheduled meetings found.'}
            </p>
          </div>
        )}
      </div>

      {selectedMeetingForEdit && (
        <RegisterEvent
          open={completeMeetingModalOpen}
          onOpenChange={setCompleteMeetingModalOpen}
          preSelectedEmployeeId={selectedMeetingForEdit.employee_id}
          scheduledMeetingId={selectedMeetingForCompletion}
          onCompleted={handleMeetingCompleted}
          preFilledData={{
            agenda: selectedMeetingForEdit.agenda || '',
            meeting_date: new Date(selectedMeetingForEdit.scheduled_date),
            meeting_time: new Date(selectedMeetingForEdit.scheduled_date).toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit'
            }),
            meeting_type_id: selectedMeetingForEdit.meeting_type_id,
            location: isLocationValid(selectedMeetingForEdit.location) 
              ? selectedMeetingForEdit.location 
              : 'online',
            title: selectedMeetingForEdit.title || '',
            description: selectedMeetingForEdit.description || '',
            // Training-specific fields
            training_topic: selectedMeetingForEdit.training_topic || '',
            learning_objectives: selectedMeetingForEdit.learning_objectives || '',
            certification_required: selectedMeetingForEdit.certification_required || false,
            // Performance evaluation fields
            evaluation_period: selectedMeetingForEdit.evaluation_period || '',
            // Company event fields
            event_type: selectedMeetingForEdit.event_type || '',
            event_location: selectedMeetingForEdit.event_location || '',
            attendance_required: selectedMeetingForEdit.attendance_required || false,
            // Generic meeting fields
            meeting_objectives: selectedMeetingForEdit.meeting_objectives || '',
            expected_outcomes: selectedMeetingForEdit.expected_outcomes || '',
          }}
        />
      )}

      <AddEventModal
        open={editMeetingModalOpen}
        onOpenChange={setEditMeetingModalOpen}
        editingScheduledMeeting={selectedMeetingForEdit}
        onMeetingUpdated={handleMeetingUpdated}
      />

      <AlertDialog open={cancelConfirmOpen} onOpenChange={setCancelConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Meeting</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this meeting? This will remove the meeting from the schedule and delete the associated Google Calendar event. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmCancel}>Yes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ScheduledMeetingsTable;
