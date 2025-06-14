
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Register11Modal from './Register11Modal';
import EventRecordModal from '../events/EventRecordModal';

interface Register11ButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  preSelectedEmployeeId?: string;
}

const Register11Button: React.FC<Register11ButtonProps> = ({
  variant = 'default',
  size = 'default',
  className,
  preSelectedEmployeeId,
}) => {
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setMeetingModalOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" />
        1:1
      </Button>
      
      <Button
        variant="outline"
        size={size}
        className={className}
        onClick={() => setEventModalOpen(true)}
      >
        Event
      </Button>
      
      <Register11Modal
        open={meetingModalOpen}
        onOpenChange={setMeetingModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
      />

      <EventRecordModal
        open={eventModalOpen}
        onOpenChange={setEventModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
      />
    </div>
  );
};

export default Register11Button;
