import React, { useState, useRef } from 'react';
import { Control, UseFieldArrayReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Sparkles, FileText, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface TranscriptUploadSectionProps {
  control: Control<any>;
  append: UseFieldArrayReturn['append'];
  disabled?: boolean;
  className?: string;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
}

interface SuggestedTopic {
  topic: string;
  notes?: string;
  priority: 'low' | 'medium' | 'high';
  urgency: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  status_of_completion?: string;
}

const TranscriptUploadSection: React.FC<TranscriptUploadSectionProps> = ({
  control,
  append,
  disabled = false,
  className = '',
  isVisible = false,
  onToggleVisibility
}) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [transcriptText, setTranscriptText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestedTopic[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['text/plain', 'text/csv', 'application/json'];
    if (!allowedTypes.includes(file.type) && !file.name.endsWith('.txt')) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a text file (.txt, .csv, or .json)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload a file smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    try {
      const text = await file.text();
      setTranscriptText(text);
      setUploadedFileName(file.name);
      
      toast({
        title: "File Uploaded Successfully",
        description: `${file.name} has been loaded. You can now generate AI suggestions.`,
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to read the file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateAISuggestions = async () => {
    if (!transcriptText.trim()) {
      toast({
        title: "No Transcript",
        description: "Please upload a transcript file or enter text manually first.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setSuggestions([]);

    try {
      // Call the Supabase function for AI suggestions
      const { data, error } = await supabase.functions.invoke('action-points-ai', {
        body: {
          action: 'suggest',
          transcript: transcriptText
        }
      });

      if (error) {
        throw error;
      }

      if (data?.success && Array.isArray(data.suggestions)) {
        const formattedSuggestions: SuggestedTopic[] = data.suggestions.map((suggestion: any) => ({
          topic: suggestion.topic || 'Untitled Action Point',
          notes: suggestion.notes || '',
          priority: suggestion.priority || 'medium',
          urgency: suggestion.urgency || 'medium',
          status: 'pending',
          status_of_completion: ''
        }));

        setSuggestions(formattedSuggestions);
        setShowSuggestions(true);

        toast({
          title: "AI Suggestions Generated! ✨",
          description: `Found ${formattedSuggestions.length} potential action points from your transcript.`,
        });
      } else {
        throw new Error(data?.error || 'No suggestions generated');
      }
    } catch (error) {
      console.error('AI suggestion error:', error);
      toast({
        title: "AI Processing Failed",
        description: error instanceof Error ? error.message : "Failed to generate suggestions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddSuggestion = (suggestion: SuggestedTopic) => {
    append(suggestion);
    toast({
      title: "Action Point Added",
      description: `"${suggestion.topic}" has been added to your meeting topics.`,
    });
  };

  const handleAddAllSuggestions = () => {
    suggestions.forEach(suggestion => {
      append(suggestion);
    });
    
    toast({
      title: "All Suggestions Added",
      description: `${suggestions.length} action points have been added to your meeting.`,
    });
    
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const clearTranscript = () => {
    setTranscriptText('');
    setUploadedFileName('');
    setSuggestions([]);
    setShowSuggestions(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Don't render anything if not visible
  if (!isVisible) {
    return null;
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-purple-600" />
            AI-Powered Action Points
          </CardTitle>
          <CardDescription>
            Upload a meeting transcript or paste text to automatically generate action points using AI
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* File Upload Section */}
          <div className="space-y-3">
            <Label htmlFor="transcript-file" className="text-sm font-medium">
              Upload Transcript File
            </Label>
            <div className="flex items-center gap-3">
              <Input
                ref={fileInputRef}
                id="transcript-file"
                type="file"
                accept=".txt,.csv,.json,text/plain,text/csv,application/json"
                onChange={handleFileUpload}
                disabled={disabled || isProcessing}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || isProcessing}
              >
                <Upload className="h-4 w-4 mr-2" />
                Browse
              </Button>
            </div>
            {uploadedFileName && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <FileText className="h-4 w-4" />
                <span>{uploadedFileName}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearTranscript}
                  disabled={disabled || isProcessing}
                  className="h-6 px-2 text-xs"
                >
                  Clear
                </Button>
              </div>
            )}
          </div>

          {/* Manual Text Input */}
          <div className="space-y-3">
            <Label htmlFor="transcript-text" className="text-sm font-medium">
              Or Paste Transcript Text
            </Label>
            <Textarea
              id="transcript-text"
              placeholder="Paste your meeting transcript here..."
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              disabled={disabled || isProcessing}
              className="min-h-[120px] font-mono text-sm"
            />
          </div>

          {/* Generate AI Suggestions Button */}
          <div className="flex justify-center pt-2">
            <Button
              type="button"
              onClick={handleGenerateAISuggestions}
              disabled={disabled || isProcessing || !transcriptText.trim()}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Suggestions...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate AI Action Points
                </>
              )}
            </Button>
          </div>

          {/* AI Suggestions Display */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="space-y-3 pt-4 border-t">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  AI Suggested Action Points ({suggestions.length})
                </h4>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddAllSuggestions}
                  disabled={disabled}
                  className="text-xs"
                >
                  Add All
                </Button>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between p-3 bg-purple-50 rounded-lg border border-purple-200"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-purple-900">
                        {suggestion.topic}
                      </div>
                      {suggestion.notes && (
                        <div className="text-xs text-purple-700 mt-1">
                          {suggestion.notes}
                        </div>
                      )}
                      <div className="flex gap-2 mt-2">
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          suggestion.priority === 'high' 
                            ? 'bg-red-100 text-red-800' 
                            : suggestion.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {suggestion.priority} priority
                        </span>
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          suggestion.urgency === 'high' 
                            ? 'bg-red-100 text-red-800' 
                            : suggestion.urgency === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {suggestion.urgency} urgency
                        </span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddSuggestion(suggestion)}
                      disabled={disabled}
                      className="ml-3 flex-shrink-0"
                    >
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>How it works:</strong> Upload a meeting transcript or paste text, then click "Generate AI Action Points" 
              to automatically extract actionable items, follow-ups, and discussion topics using AI analysis.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};

export default TranscriptUploadSection;
