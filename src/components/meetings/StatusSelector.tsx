
import React from 'react';
import { Control } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface StatusSelectorProps {
  control: Control<any>;
  selectedStatus: string;
  disabled?: boolean;
}

const StatusSelector: React.FC<StatusSelectorProps> = ({ 
  control, 
  selectedStatus, 
  disabled = false 
}) => {
  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name="status"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Employee Status *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value} disabled={disabled}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="healthy">Healthy - Everything is going well</SelectItem>
                <SelectItem value="action_needed">Action Needed - Some concerns to address</SelectItem>
                <SelectItem value="critical">Critical - Immediate attention required</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {(selectedStatus === 'action_needed' || selectedStatus === 'critical') && (
        <>
          <FormField
            control={control}
            name="status_reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status Details</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Please explain the concerns or issues..."
                    className="min-h-[80px]"
                    disabled={disabled}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="action_items"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Action Items</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Specific actions that need to be taken..."
                    className="min-h-[80px]"
                    disabled={disabled}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </div>
  );
};

export default StatusSelector;
