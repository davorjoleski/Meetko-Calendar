import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEmployees } from '../../hooks/useEmployees';
import { useUsers } from '../../hooks/useUsers';
import { useCreateEvent } from '../../hooks/useEvents';
import { useToast } from '../ui/use-toast';

interface EventRecordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedEmployeeId?: string;
}

const eventTypes = [
  'Performance Review',
  'Disciplinary Action',
  'Training Completed',
  'Promotion',
  'Warning',
  'Achievement',
  'Other'
];

const EventRecordModal: React.FC<EventRecordModalProps> = ({
  open,
  onOpenChange,
  preSelectedEmployeeId,
}) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(preSelectedEmployeeId || '');
  const [eventDate, setEventDate] = useState<Date | undefined>(new Date());
  const [eventTime, setEventTime] = useState('12:00');
  const [eventType, setEventType] = useState('');
  const [comment, setComment] = useState('');
  const [responsiblePersonId, setResponsiblePersonId] = useState('');

  const { data: employees } = useEmployees();
  const { data: users } = useUsers();
  const createEventMutation = useCreateEvent();
  const { toast } = useToast();

  // Filter users who can be responsible persons (managers, people developers, etc.)
  const responsiblePersons = users?.filter(user => 
    ['people_manager', 'people_developer', 'general_manager'].includes(user.role || '')
  ) || [];

  const handleSave = async () => {
    if (!selectedEmployeeId || !eventDate || !eventType || !responsiblePersonId) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    // Combine date and time
    const [hours, minutes] = eventTime.split(':');
    const combinedDateTime = new Date(eventDate);
    combinedDateTime.setHours(parseInt(hours), parseInt(minutes));

    // Check if the date is in the past
    if (combinedDateTime > new Date()) {
      toast({
        title: 'Error',
        description: 'Event date must be in the past.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await createEventMutation.mutateAsync({
        employee_id: selectedEmployeeId,
        event_date: combinedDateTime.toISOString(),
        event_type: eventType,
        comment: comment || undefined,
        responsible_person_id: responsiblePersonId,
      });

      toast({
        title: 'Success',
        description: 'Event recorded successfully.',
      });

      // Reset form
      setSelectedEmployeeId(preSelectedEmployeeId || '');
      setEventDate(new Date());
      setEventTime('12:00');
      setEventType('');
      setComment('');
      setResponsiblePersonId('');
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: 'Error',
        description: 'Failed to record event. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleCancel = () => {
    // Reset form
    setSelectedEmployeeId(preSelectedEmployeeId || '');
    setEventDate(new Date());
    setEventTime('12:00');
    setEventType('');
    setComment('');
    setResponsiblePersonId('');
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Record Event</DialogTitle>
          <DialogDescription>
            Record important events in an employee's timeline such as performance reviews, training completions, achievements, or other significant milestones.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Employee Selection */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="employee" className="text-right">
              Employee *
            </Label>
            <div className="col-span-3">
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees?.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date & Time Picker */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">
              Date & Time *
            </Label>
            <div className="col-span-3 flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'justify-start text-left font-normal flex-1',
                      !eventDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {eventDate ? format(eventDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={eventDate}
                    onSelect={setEventDate}
                    disabled={(date) => date > new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="w-32"
              />
            </div>
          </div>

          {/* Event Type */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="eventType" className="text-right">
              Event Type *
            </Label>
            <div className="col-span-3">
              <Select value={eventType} onValueChange={setEventType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent>
                  {eventTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Responsible Person */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="responsiblePerson" className="text-right">
              Responsible Person *
            </Label>
            <div className="col-span-3">
              <Select value={responsiblePersonId} onValueChange={setResponsiblePersonId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select responsible person" />
                </SelectTrigger>
                <SelectContent>
                  {responsiblePersons.map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.full_name} ({person.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Comment */}
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="comment" className="text-right pt-2">
              Comment
            </Label>
            <div className="col-span-3">
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add any additional details..."
                rows={3}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={createEventMutation.isPending}
          >
            {createEventMutation.isPending ? 'Saving...' : 'Save Event'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EventRecordModal;
