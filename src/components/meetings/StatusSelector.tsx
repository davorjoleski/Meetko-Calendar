
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Control } from 'react-hook-form';

const statusOptions = [
  { value: 'healthy', label: 'Healthy', color: 'text-green-600' },
  { value: 'action_needed', label: 'Action Needed', color: 'text-yellow-600' },
  { value: 'critical', label: 'Critical', color: 'text-red-600' },
];

interface StatusSelectorProps {
  control: Control<any>;
  selectedStatus: string;
}

const StatusSelector: React.FC<StatusSelectorProps> = ({ control, selectedStatus }) => {
  return (
    <>
      <FormField
        control={control}
        name="status"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel>Status *</FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                value={field.value}
                className="flex flex-col space-y-2"
              >
                {statusOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <label
                      htmlFor={option.value}
                      className={cn('text-sm font-medium cursor-pointer', option.color)}
                    >
                      {option.label}
                    </label>
                  </div>
                ))}
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {selectedStatus !== 'healthy' && (
        <FormField
          control={control}
          name="status_reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason for Status</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Explain why the status is not healthy..."
                  className="min-h-[80px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedStatus === 'action_needed' && (
        <FormField
          control={control}
          name="action_items"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Action Items</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Define specific action items needed..."
                  className="min-h-[80px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </>
  );
};

export default StatusSelector;
