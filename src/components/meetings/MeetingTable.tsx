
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

interface MeetingTableProps {
  searchTerm: string;
  selectedEmployee: string;
  selectedStatus: string;
}

const meetingData = [
  {
    id: '1',
    date: '2024-06-12',
    time: '10:00 AM',
    employee: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@company.com',
      avatar: null,
      position: 'Senior Developer',
      department: 'Engineering'
    },
    manager: {
      name: 'John Doe',
      email: 'john.doe@company.com'
    },
    status: 'completed',
    duration: '45 min',
    actionItems: 3,
    moodScore: 8,
    summary: 'Discussed project progress and upcoming deadlines'
  },
  {
    id: '2',
    date: '2024-06-13',
    time: '2:00 PM',
    employee: {
      name: 'Mike Chen',
      email: 'mike.chen@company.com',
      avatar: null,
      position: 'Product Manager',
      department: 'Product'
    },
    manager: {
      name: 'John Doe',
      email: 'john.doe@company.com'
    },
    status: 'scheduled',
    duration: '30 min',
    actionItems: 0,
    moodScore: null,
    summary: null
  },
  {
    id: '3',
    date: '2024-06-10',
    time: '3:30 PM',
    employee: {
      name: 'Emily Davis',
      email: 'emily.davis@company.com',
      avatar: null,
      position: 'UX Designer',
      department: 'Design'
    },
    manager: {
      name: 'John Doe',
      email: 'john.doe@company.com'
    },
    status: 'completed',
    duration: '60 min',
    actionItems: 5,
    moodScore: 9,
    summary: 'Career development discussion and feedback session'
  },
  {
    id: '4',
    date: '2024-06-08',
    time: '11:00 AM',
    employee: {
      name: 'John Smith',
      email: 'john.smith@company.com',
      avatar: null,
      position: 'Sales Manager',
      department: 'Sales'
    },
    manager: {
      name: 'John Doe',
      email: 'john.doe@company.com'
    },
    status: 'overdue',
    duration: '30 min',
    actionItems: 2,
    moodScore: null,
    summary: null
  },
  {
    id: '5',
    date: '2024-06-15',
    time: '9:00 AM',
    employee: {
      name: 'Lisa Brown',
      email: 'lisa.brown@company.com',
      avatar: null,
      position: 'HR Specialist',
      department: 'HR'
    },
    manager: {
      name: 'John Doe',
      email: 'john.doe@company.com'
    },
    status: 'scheduled',
    duration: '45 min',
    actionItems: 0,
    moodScore: null,
    summary: null
  },
];

const MeetingTable: React.FC<MeetingTableProps> = ({
  searchTerm,
  selectedEmployee,
  selectedStatus,
}) => {
  const filteredMeetings = meetingData.filter((meeting) => {
    const matchesSearch = meeting.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meeting.employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (meeting.summary || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEmployee = selectedEmployee === 'all' || meeting.employee.email === selectedEmployee;
    const matchesStatus = selectedStatus === 'all' || meeting.status === selectedStatus;
    
    return matchesSearch && matchesEmployee && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>;
      case 'scheduled':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Scheduled</Badge>;
      case 'overdue':
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Overdue</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getMoodEmoji = (score: number | null) => {
    if (!score) return '-';
    if (score >= 8) return '😊';
    if (score >= 6) return '😐';
    return '😟';
  };

  const getInitials = (name: string) => {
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
                    <AvatarImage src={meeting.employee.avatar || undefined} />
                    <AvatarFallback className="bg-blue-500 text-white text-sm">
                      {getInitials(meeting.employee.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-gray-900">{meeting.employee.name}</div>
                    <div className="text-sm text-gray-500">{meeting.employee.position}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-sm">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-900">{formatDate(meeting.date)}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-600">{meeting.time}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="text-gray-900">{meeting.duration}</div>
              </TableCell>
              <TableCell>
                {getStatusBadge(meeting.status)}
              </TableCell>
              <TableCell>
                <div className="text-gray-900">{meeting.actionItems}</div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getMoodEmoji(meeting.moodScore)}</span>
                  {meeting.moodScore && (
                    <span className="text-sm text-gray-600">{meeting.moodScore}/10</span>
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
