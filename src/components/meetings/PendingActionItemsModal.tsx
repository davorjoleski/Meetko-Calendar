import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ActionPointsList } from '../action-points/ActionPointsList';

interface PendingActionItemsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PendingActionItemsModal: React.FC<PendingActionItemsModalProps> = ({
  open,
  onOpenChange,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Pending Action Points</DialogTitle>
          <DialogDescription>
            Review and manage all pending action points from your meetings.
          </DialogDescription>
        </DialogHeader>

        <ActionPointsList
          title=""
          showCreateButton={false}
          showMeetingInfo={true}
          compact={false}
        />
      </DialogContent>
    </Dialog>
  );
};

export default PendingActionItemsModal;