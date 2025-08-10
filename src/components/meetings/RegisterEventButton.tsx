import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import RegisterEvent from '../events/RegisterEvent';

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

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setMeetingModalOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" />
        Register Event
      </Button>

      <RegisterEvent
        open={meetingModalOpen}
        onOpenChange={setMeetingModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
      />
    </div>
  );
};

export default Register11Button;
