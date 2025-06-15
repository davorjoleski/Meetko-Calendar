
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X } from 'lucide-react';
import { Control, UseFieldArrayReturn } from 'react-hook-form';

interface TopicManagerProps {
  control: Control<any>;
  fields: UseFieldArrayReturn['fields'];
  append: UseFieldArrayReturn['append'];
  remove: UseFieldArrayReturn['remove'];
}

const TopicManager: React.FC<TopicManagerProps> = ({ control, fields, append, remove }) => {
  const addTopic = () => {
    append({ topic: '', notes: '' });
  };

  const removeTopic = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <FormLabel>Action Points (Topics)</FormLabel>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addTopic}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Topic
        </Button>
      </div>
      
      {fields.map((field, index) => (
        <div key={field.id} className="border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <FormLabel className="text-sm font-medium">
              Topic {index + 1}
            </FormLabel>
            {fields.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeTopic(index)}
                className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
          
          <FormField
            control={control}
            name={`topics.${index}.topic`}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Enter topic title..."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={control}
            name={`topics.${index}.notes`}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    placeholder="Notes and details for this topic..."
                    className="min-h-[60px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      ))}
    </div>
  );
};

export default TopicManager;
