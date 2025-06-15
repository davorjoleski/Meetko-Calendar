
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { Control } from 'react-hook-form';

const moodData = {
  1: { emoji: '😔', description: 'Very unhappy', color: 'text-red-500' },
  2: { emoji: '😟', description: 'Unhappy', color: 'text-orange-500' },
  3: { emoji: '😐', description: 'Neutral', color: 'text-yellow-500' },
  4: { emoji: '😊', description: 'Happy', color: 'text-green-400' },
  5: { emoji: '😄', description: 'Very happy', color: 'text-green-500' },
};

interface MoodSelectorProps {
  control: Control<any>;
  moodScore: number;
}

const MoodSelector: React.FC<MoodSelectorProps> = ({ control, moodScore }) => {
  const currentMood = moodData[moodScore as keyof typeof moodData];

  return (
    <FormField
      control={control}
      name="mood_score"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Mood *</FormLabel>
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-4">
              <span className="text-4xl">{currentMood.emoji}</span>
              <div className="text-center">
                <div className={cn('font-medium', currentMood.color)}>
                  {currentMood.description}
                </div>
                <div className="text-sm text-muted-foreground">
                  Score: {moodScore}
                </div>
              </div>
            </div>
            <FormControl>
              <Slider
                min={1}
                max={5}
                step={1}
                value={[field.value]}
                onValueChange={(value) => field.onChange(value[0])}
                className="w-full"
              />
            </FormControl>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Very unhappy</span>
              <span>Very happy</span>
            </div>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default MoodSelector;
