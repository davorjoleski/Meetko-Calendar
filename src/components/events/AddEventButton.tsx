import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AddEventModal from './AddEventModal';

interface AddEventButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  preSelectedEmployeeId?: string;
}

const AddEventButton: React.FC<AddEventButtonProps> = ({
  variant = 'default',
  size = 'default',
  className,
  preSelectedEmployeeId,
}) => {
  const [eventModalOpen, setEventModalOpen] = useState(false);

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setEventModalOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Event
      </Button>
      
      <AddEventModal
        open={eventModalOpen}
        onOpenChange={setEventModalOpen}
        preSelectedEmployeeId={preSelectedEmployeeId}
      />
    </div>
  );
};

export default AddEventButton; 