
import React from 'react';
import { Control } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Smile, Meh, Frown } from 'lucide-react';

interface MoodSelectorProps {
  control: Control<any>;
  moodScore: number;
  disabled?: boolean;
}

const MoodSelector: React.FC<MoodSelectorProps> = ({ control, moodScore, disabled = false }) => {
  const moodOptions = [
    { value: 1, label: 'Very Unhappy', icon: Frown, color: 'text-red-500' },
    { value: 2, label: 'Unhappy', icon: Frown, color: 'text-red-400' },
    { value: 3, label: 'Neutral', icon: Meh, color: 'text-yellow-500' },
    { value: 4, label: 'Happy', icon: Smile, color: 'text-green-400' },
    { value: 5, label: 'Very Happy', icon: Smile, color: 'text-green-500' },
  ];

  return (
    <FormField
      control={control}
      name="mood_score"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Employee Mood Score *</FormLabel>
          <FormControl>
            <div className="flex gap-2">
              {moodOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = field.value === option.value;
                
                return (
                  <Button
                    key={option.value}
                    type="button"
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    disabled={disabled}
                    onClick={() => !disabled && field.onChange(option.value)}
                    className={`flex flex-col items-center gap-1 h-16 w-16 ${
                      isSelected ? '' : option.color
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs">{option.value}</span>
                  </Button>
                );
              })}
            </div>
          </FormControl>
          <p className="text-sm text-muted-foreground">
            Current: {moodOptions.find(opt => opt.value === moodScore)?.label}
          </p>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default MoodSelector;
