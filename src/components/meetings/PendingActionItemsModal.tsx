import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle, Loader2, Calendar, User, AlertTriangle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import usePendingActionItems, { PendingActionItem } from '@/hooks/usePendingActionItems';

interface PendingActionItemsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PendingActionItemsModal: React.FC<PendingActionItemsModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { data: pendingItems = [], isLoading, error } = usePendingActionItems();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [completingItems, setCompletingItems] = useState<Set<string>>(new Set());

  const parseActionPoints = (actionPoints: any): any[] => {
    if (!actionPoints) return [];
    if (Array.isArray(actionPoints)) return actionPoints;
    if (typeof actionPoints === 'string') {
      try {
        return JSON.parse(actionPoints);
      } catch {
        return [];
      }
    }
    return [];
  };

  const handleCompleteActionItem = async (item: PendingActionItem) => {
    const itemKey = `${item.meetingId}-${item.id}`;
    
    try {
      setCompletingItems(prev => new Set([...prev, itemKey]));

      // Fetch the current meeting data
      const { data: meeting, error: fetchError } = await supabase
        .from('meetings')
        .select('action_points, followups')
        .eq('id', item.meetingId)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      let updatedData: any = {};

      if (item.type === 'followup') {
        // Handle followup items
        const followups = Array.isArray(meeting.followups) ? meeting.followups : [];
        const updatedFollowups = followups.map((followup: any) => {
          if (followup.id === item.id) {
            return {
              ...followup,
              status: 'completed',
              completed_at: new Date().toISOString(),
              status_of_completion: 'Marked as completed from action items modal'
            };
          }
          return followup;
        });
        updatedData.followups = updatedFollowups;
      } else {
        // Handle action_points (topics and action items)
        const actionPoints = parseActionPoints(meeting.action_points);
        const updatedActionPoints = actionPoints.map((actionPoint: any) => {
          if (actionPoint.id === item.id) {
            return {
              ...actionPoint,
              status: 'completed',
              completed_at: new Date().toISOString(),
              status_of_completion: 'Marked as completed from action items modal'
            };
          }
          return actionPoint;
        });
        updatedData.action_points = updatedActionPoints;
      }

      // Update the meeting with the new data
      const { error: updateError } = await supabase
        .from('meetings')
        .update(updatedData)
        .eq('id', item.meetingId);

      if (updateError) {
        throw updateError;
      }

      // Invalidate and refetch queries
      queryClient.invalidateQueries({ queryKey: ['pendingActionItems'] });
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      queryClient.invalidateQueries({ queryKey: ['meetingStats'] });

      toast({
        title: 'Action Item Completed',
        description: 'The action item has been marked as completed.',
      });

    } catch (error) {
      console.error('Error updating action item:', error);
      toast({
        title: 'Error',
        description: 'Failed to update action item. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCompletingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemKey);
        return newSet;
      });
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'topic':
        return <div className="w-2 h-2 bg-blue-500 rounded-full"></div>;
      case 'action_item':
        return <div className="w-2 h-2 bg-orange-500 rounded-full"></div>;
      case 'followup':
        return <div className="w-2 h-2 bg-gray-500 rounded-full"></div>;
      default:
        return <div className="w-2 h-2 bg-gray-500 rounded-full"></div>;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'topic':
        return 'Discussion Topic';
      case 'action_item':
        return 'Action Item';
      case 'followup':
        return 'Follow-up';
      default:
        return 'Item';
    }
  };

  const getTypeBgColor = (type: string) => {
    switch (type) {
      case 'topic':
        return 'bg-blue-50 border-l-blue-500';
      case 'action_item':
        return 'bg-orange-50 border-l-orange-500';
      case 'followup':
        return 'bg-gray-50 border-l-gray-500';
      default:
        return 'bg-gray-50 border-l-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Pending Action Items</DialogTitle>
            <DialogDescription>Loading your pending action items...</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Pending Action Items</DialogTitle>
            <DialogDescription>Error loading action items</DialogDescription>
          </DialogHeader>
          <div className="text-center py-8">
            <p className="text-red-600">Failed to load action items. Please try again.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Pending Action Items
          </DialogTitle>
          <DialogDescription>
            {pendingItems.length === 0 
              ? 'No pending action items found. Great job staying on top of everything!'
              : `You have ${pendingItems.length} pending action item${pendingItems.length === 1 ? '' : 's'} to review.`
            }
          </DialogDescription>
        </DialogHeader>

        {pendingItems.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-600">You have no pending action items at the moment.</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              {pendingItems.map((item) => {
                const itemKey = `${item.meetingId}-${item.id}`;
                const isCompleting = completingItems.has(itemKey);

                return (
                  <Card key={itemKey} className={`border-l-4 ${getTypeBgColor(item.type)}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-3">
                          {/* Header */}
                          <div className="flex items-center gap-2">
                            {getTypeIcon(item.type)}
                            <span className="text-sm font-medium text-gray-700">
                              {getTypeLabel(item.type)}
                            </span>
                          </div>

                          {/* Title */}
                          <h4 className="font-semibold text-gray-900 text-lg">
                            {item.description}
                          </h4>

                          {/* Notes */}
                          {item.notes && (
                            <p className="text-gray-600 text-sm">
                              {item.notes}
                            </p>
                          )}

                          {/* Meta information */}
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              <span>{item.employeeName}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Meeting: {formatDate(item.meetingDate)}</span>
                            </div>
                          </div>

                          {/* Priority and Urgency badges */}
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                item.priority === 'high' ? 'border-red-300 text-red-700' :
                                item.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                                'border-green-300 text-green-700'
                              }`}
                            >
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              P: {item.priority}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                item.urgency === 'high' ? 'border-purple-300 text-purple-700' :
                                item.urgency === 'medium' ? 'border-orange-300 text-orange-700' :
                                'border-blue-300 text-blue-700'
                              }`}
                            >
                              <Clock className="h-3 w-3 mr-1" />
                              U: {item.urgency}
                            </Badge>
                          </div>
                        </div>

                        {/* Action button */}
                        <div className="ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCompleteActionItem(item)}
                            disabled={isCompleting}
                            className="text-green-700 border-green-300 hover:bg-green-50"
                          >
                            {isCompleting ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                Completing...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark Complete
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        )}

        {/* Footer */}
        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PendingActionItemsModal; 