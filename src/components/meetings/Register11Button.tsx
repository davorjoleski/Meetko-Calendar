import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import RegisterEvent from '../events/RegisterEvent';

interface Register11ButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  preSelectedEmployeeId?: string;
  showIcon?: boolean;
}

const Register11Button: React.FC<Register11ButtonProps> = ({
  variant = 'default',
  size = 'default',
  className,
  preSelectedEmployeeId,
  showIcon = true,
}) => {
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);

  // Pre-filled data for 1:1 Meeting
  const preFilledData = {
    meeting_type_id: '48bd7320-134b-4887-81f1-653609c2b9cf', // 1:1 Meeting type ID
  };

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setMeetingModalOpen(true)}
      >
        {showIcon && <Plus className="w-4 h-4 mr-2" />}
        Register 1:1
      </Button>

      <RegisterEvent
        open={meetingModalOpen}
        onOpenChange={setMeetingModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
        preFilledData={preFilledData}
      />
    </div>
  );
};

export default Register11Button;