
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Send, Brain } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'

interface Conversation {
  id: string
  question: string
  answer: string
  created_at: string
}

export default function AskAI() {
  const [question, setQuestion] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()

  const { data: conversations, refetch } = useQuery({
    queryKey: ['ai-conversations', user?.id],
    queryFn: async () => {
      if (!user?.id) return []
      
      const { data, error } = await supabase
        .from('ai_conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)
      
      if (error) throw error
      return data as Conversation[]
    },
    enabled: !!user?.id
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim() || !user?.id) return

    setIsLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('ask-ai', {
        body: { 
          question: question.trim(),
          userId: user.id
        }
      })

      if (error) throw error

      toast.success('Question answered successfully!')
      setQuestion('')
      refetch()
    } catch (error) {
      console.error('Error asking AI:', error)
      toast.error('Failed to get answer. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Brain className="w-12 h-12 mx-auto mb-4 text-blue-600" />
            <CardTitle>Please select a user</CardTitle>
            <CardDescription>
              You need to select a user to ask AI questions about your data.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Ask AI</h1>
          </div>
          <p className="text-gray-600">
            Ask questions about your HR data and get intelligent insights from our AI assistant.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Ask a Question</CardTitle>
                <CardDescription>
                  Ask anything about your employees, meetings, or HR data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Textarea
                      placeholder="e.g., How many meetings did we have this month? What's the average mood score? Who are our newest employees?"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      rows={4}
                      disabled={isLoading}
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={!question.trim() || isLoading}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Getting Answer...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Ask AI
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Conversations</CardTitle>
                <CardDescription>
                  Your recent AI conversations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {conversations?.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">
                      No conversations yet. Ask your first question!
                    </p>
                  ) : (
                    conversations?.map((conv) => (
                      <div key={conv.id} className="border-b pb-3 last:border-b-0">
                        <div className="text-sm font-medium text-gray-900 mb-1">
                          Q: {conv.question}
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          A: {conv.answer}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(conv.created_at).toLocaleDateString()} at{' '}
                          {new Date(conv.created_at).toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
