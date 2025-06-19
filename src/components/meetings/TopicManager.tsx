
import React from 'react';
import { Control, UseFieldArrayReturn } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X } from 'lucide-react';

interface TopicManagerProps {
  control: Control<any>;
  fields: any[];
  append: UseFieldArrayReturn['append'];
  remove: UseFieldArrayReturn['remove'];
  disabled?: boolean;
}

const TopicManager: React.FC<TopicManagerProps> = ({ 
  control, 
  fields, 
  append, 
  remove, 
  disabled = false 
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <FormLabel>Discussion Topics</FormLabel>
        {!disabled && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ topic: '', notes: '' })}
            className="flex items-center gap-1"
          >
            <Plus className="h-3 w-3" />
            Add Topic
          </Button>
        )}
      </div>

      {fields.map((field, index) => (
        <div key={field.id} className="space-y-3 p-4 border rounded-lg">
          <div className="flex items-start gap-2">
            <div className="flex-1 space-y-3">
              <FormField
                control={control}
                name={`topics.${index}.topic`}
                render={({ field: topicField }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Discussion topic..."
                        disabled={disabled}
                        {...topicField}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`topics.${index}.notes`}
                render={({ field: notesField }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Notes and key points..."
                        rows={2}
                        disabled={disabled}
                        {...notesField}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {!disabled && fields.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(index)}
                className="mt-1 h-8 w-8 p-0 text-red-500 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TopicManager;
