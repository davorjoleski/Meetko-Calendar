
-- Enable Row Level Security on ai_conversations table
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to view their own conversations
CREATE POLICY "Users can view their own ai conversations" 
  ON public.ai_conversations 
  FOR SELECT 
  USING (user_id = auth.uid() OR user_id::text IN (
    SELECT id::text FROM public.users WHERE id = user_id
  ));

-- Create policy that allows users to insert their own conversations
CREATE POLICY "Users can create their own ai conversations" 
  ON public.ai_conversations 
  FOR INSERT 
  WITH CHECK (user_id = auth.uid() OR user_id::text IN (
    SELECT id::text FROM public.users WHERE id = user_id
  ));
