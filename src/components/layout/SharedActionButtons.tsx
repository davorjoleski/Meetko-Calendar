import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import Register11Button from '../meetings/Register11Button';
import AddEventButton from '../events/AddEventButton';

const SharedActionButtons = () => {
  const { userRole } = useAuth();

  // Only show for non-employee users
  if (userRole === 'employee') {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center space-x-2">
      <AddEventButton variant="outline" />
      <Register11Button />
    </div>
  );
};

export default SharedActionButtons; 