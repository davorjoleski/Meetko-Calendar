
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { question } = await req.json()
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get current user - improved error handling
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header provided')
    }

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      console.error('Auth error:', userError)
      throw new Error(`Authentication failed: ${userError?.message || 'User not found'}`)
    }

    console.log('User authenticated:', user.id)

    // First, get database schema information to help the AI understand the data structure
    const { data: employees } = await supabaseClient
      .from('employees')
      .select('*')
      .limit(5)

    const { data: meetings } = await supabaseClient
      .from('meetings')
      .select('*')
      .limit(5)

    const { data: users } = await supabaseClient
      .from('users')
      .select('*')
      .limit(5)

    // Create context for the AI about the database structure
    const databaseContext = `
    You are an AI assistant that helps users understand their HR meeting data. Here's the database structure:
    
    EMPLOYEES table contains: ${employees ? Object.keys(employees[0] || {}).join(', ') : 'employee information'}
    MEETINGS table contains: ${meetings ? Object.keys(meetings[0] || {}).join(', ') : 'meeting records'}
    USERS table contains: ${users ? Object.keys(users[0] || {}).join(', ') : 'user information'}
    
    Sample data structure:
    Employees: ${JSON.stringify(employees?.[0] || {}, null, 2)}
    Meetings: ${JSON.stringify(meetings?.[0] || {}, null, 2)}
    Users: ${JSON.stringify(users?.[0] || {}, null, 2)}
    
    Based on this data, answer the user's question about their HR data. If you need specific data to answer accurately, mention what data would be helpful.
    `

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `${databaseContext}\n\nUser question: ${question}`
          }
        ]
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Anthropic API error:', response.status, errorText)
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    const answer = data.content[0].text

    // Save the conversation to the database
    const { error: saveError } = await supabaseClient
      .from('ai_conversations')
      .insert({
        user_id: user.id,
        question,
        answer
      })

    if (saveError) {
      console.error('Error saving conversation:', saveError)
    }

    return new Response(
      JSON.stringify({ answer }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    console.error('Error in ask-ai function:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
