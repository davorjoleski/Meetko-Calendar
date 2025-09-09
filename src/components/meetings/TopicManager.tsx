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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, X, AlertTriangle, Clock, CheckCircle, Sparkles } from 'lucide-react';

interface TopicManagerProps {
  control: Control<any>;
  fields: any[];
  append: UseFieldArrayReturn['append'];
  remove: UseFieldArrayReturn['remove'];
  disabled?: boolean;
  userRole?: string;
  showAIToggle?: boolean;
  isAIVisible?: boolean;
  onToggleAI?: () => void;
}

const TopicManager: React.FC<TopicManagerProps> = ({ 
  control, 
  fields, 
  append, 
  remove, 
  disabled = false,
  userRole,
  showAIToggle = false,
  isAIVisible = false,
  onToggleAI
}) => {
  console.log('📋 TopicManager rendered with fields:', fields?.length || 0, 'fields:', fields);
  const handleAddTopic = () => {
    append({ 
      topic: '', 
      notes: '', 
      priority: 'medium',
      urgency: 'medium',
      status: 'pending'
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <FormLabel>Action Points</FormLabel>
        {!disabled && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddTopic}
              className="flex items-center gap-1"
            >
              <Plus className="h-3 w-3" />
              Add Action Point
            </Button>
            
            {showAIToggle && (
              <Button
                type="button"
                variant={isAIVisible ? "default" : "outline"}
                size="sm"
                onClick={onToggleAI}
                className="flex items-center gap-1"
              >
                <Sparkles className="h-3 w-3" />
                AI Assistant
              </Button>
            )}
          </div>
        )}
      </div>

      {fields.map((field, index) => (
        <div key={field.id} className="space-y-3 p-4 border rounded-lg bg-gray-50">
          <div className="flex items-start gap-2">
            <div className="flex-1 space-y-3">
              <FormField
                control={control}
                name={`topics.${index}.topic`}
                render={({ field: topicField }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Action title..."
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
                        placeholder="Details and next steps..."
                        rows={2}
                        disabled={disabled}
                        {...notesField}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Priority, Urgency and Status Row */}
              <div className="grid grid-cols-3 gap-3">
                <FormField
                  control={control}
                  name={`topics.${index}.priority`}
                  render={({ field: priorityField }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1 text-xs">
                        <AlertTriangle className="h-3 w-3" />
                        Priority
                      </FormLabel>
                      <Select 
                        onValueChange={priorityField.onChange} 
                        defaultValue={priorityField.value || 'medium'}
                        disabled={disabled}
                      >
                        <FormControl>
                          <SelectTrigger className="h-8">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-green-500"></span>
                              Low
                            </span>
                          </SelectItem>
                          <SelectItem value="medium">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                              Medium
                            </span>
                          </SelectItem>
                          <SelectItem value="high">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                              High
                            </span>
                          </SelectItem>
                          <SelectItem value="critical">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500"></span>
                              Critical
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name={`topics.${index}.urgency`}
                  render={({ field: urgencyField }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1 text-xs">
                        <Clock className="h-3 w-3" />
                        Urgency
                      </FormLabel>
                      <Select 
                        onValueChange={urgencyField.onChange} 
                        defaultValue={urgencyField.value || 'medium'}
                        disabled={disabled}
                      >
                        <FormControl>
                          <SelectTrigger className="h-8">
                            <SelectValue placeholder="Select urgency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-green-500"></span>
                              Low
                            </span>
                          </SelectItem>
                          <SelectItem value="medium">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                              Medium
                            </span>
                          </SelectItem>
                          <SelectItem value="high">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                              High
                            </span>
                          </SelectItem>
                          <SelectItem value="critical">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500"></span>
                              Critical
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name={`topics.${index}.status`}
                  render={({ field: statusField }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1 text-xs">
                        <CheckCircle className="h-3 w-3" />
                        Status
                      </FormLabel>
                      <Select 
                        onValueChange={statusField.onChange} 
                        defaultValue={statusField.value || 'pending'}
                        disabled={disabled}
                      >
                        <FormControl>
                          <SelectTrigger className="h-8">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="pending">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                              Pending
                            </span>
                          </SelectItem>
                          <SelectItem value="completed">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-green-500"></span>
                              Completed
                            </span>
                          </SelectItem>
                          <SelectItem value="cancelled">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500"></span>
                              Cancelled
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

            </div>

            {!disabled && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(index)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                title="Remove action point"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ))}

      {fields.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No action points added yet.</p>
          {!disabled && (
            <div className="flex items-center justify-center gap-2 mt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTopic}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Action Point
              </Button>
              
              {showAIToggle && (
                <Button
                  type="button"
                  variant={isAIVisible ? "default" : "outline"}
                  onClick={onToggleAI}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  AI Assistant
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TopicManager;
