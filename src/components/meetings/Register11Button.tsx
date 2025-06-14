
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Register11Modal from './Register11Modal';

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
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setModalOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" />
        1:1
      </Button>
      
      <Button
        variant="outline"
        size={size}
        className={className}
        onClick={() => {
          // Event button logic will be added later
          console.log('Event button clicked');
        }}
      >
        Event
      </Button>
      
      <Register11Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
      />
    </div>
  );
};

export default Register11Button;
