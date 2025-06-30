import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Calendar } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Register11Button from '../meetings/Register11Button';
import Schedule11Modal from '../meetings/Schedule11Modal';
import AddEventButton from '../events/AddEventButton';

const SharedActionButtons = () => {
  const { userRole } = useAuth();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  // Only show for non-employee users
  if (userRole === 'employee') {
    return null;
  }

  return (
    <>
      <div className="fixed top-4 right-4 z-50 flex items-center space-x-2">
        <AddEventButton variant="outline" />
        <Button
          variant="outline"
          onClick={() => setScheduleModalOpen(true)}
        >
          <Calendar className="w-4 h-4 mr-2" />
          Schedule
        </Button>
        <Register11Button />
      </div>
      
      <Schedule11Modal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
      />
    </>
  );
};

export default SharedActionButtons; 