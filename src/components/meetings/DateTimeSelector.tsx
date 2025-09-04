
import React from 'react';
import { format } from 'date-fns';
import { Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DateTimeSelectorProps {
  control: Control<any>;
  disabled?: boolean;
  dateMode?: 'past' | 'future' | 'any'; // 'past' for Register events, 'future' for Schedule events, 'any' for editing
}

const DateTimeSelector: React.FC<DateTimeSelectorProps> = ({
  control,
  disabled = false,
  dateMode = 'future' // Default to future dates for backward compatibility
}) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <FormField
        control={control}
        name="meeting_date"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Meeting Date *</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    disabled={disabled}
                    className={cn(
                      'w-full pl-3 text-left font-normal',
                      !field.value && 'text-muted-foreground'
                    )}
                  >
                    {field.value ? (
                      format(field.value, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={field.onChange}
                  disabled={(date) => {
                    if (disabled) return true;
                    
                    const today = new Date(new Date().setHours(0, 0, 0, 0));
                    
                    switch (dateMode) {
                      case 'past':
                        // For Register events: only allow past dates (before today)
                        return date >= today;
                      case 'future':
                        // For Schedule events: only allow future dates (today and after)
                        return date < today;
                      case 'any':
                        // For editing: allow any date
                        return false;
                      default:
                        // Default to future dates
                        return date < today;
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="meeting_time"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Meeting Time *</FormLabel>
            <FormControl>
              <Input
                type="time"
                disabled={disabled}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default DateTimeSelector;
