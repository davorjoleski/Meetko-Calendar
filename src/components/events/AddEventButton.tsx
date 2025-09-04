import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AddEventModal from './AddEventModal';

interface AddEventButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  preSelectedEmployeeId?: string;
  buttonText?: string;
  showIcon?: boolean;
}

const AddEventButton = React.forwardRef<HTMLDivElement, AddEventButtonProps>(({
  variant = 'default',
  size = 'default',
  className,
  preSelectedEmployeeId,
  buttonText = 'Add Event',
  showIcon = true,
}, ref) => {
  const [eventModalOpen, setEventModalOpen] = useState(false);

  return (
    <div ref={ref} className="flex items-center space-x-2">
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setEventModalOpen(true)}
      >
        {showIcon && <Plus className="w-4 h-4 mr-2" />}
        {buttonText}
      </Button>
      
      <AddEventModal
        open={eventModalOpen}
        onOpenChange={setEventModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
      />
    </div>
  );
});

AddEventButton.displayName = 'AddEventButton';

export default AddEventButton; 