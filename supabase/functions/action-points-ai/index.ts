import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const getEnvVar = (key: string): string | undefined => {
  const envValue = Deno.env.get(key)
  if (envValue) return envValue
  const secretKey = `SECRET_${key}`
  const secretValue = Deno.env.get(secretKey)
  if (secretValue) return secretValue
  return undefined
}

type SuggestPayload = {
  action: 'suggest'
  transcript?: string
  transcript_base64?: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { action, transcript, transcript_base64 }: SuggestPayload = await req.json()

    if (action !== 'suggest') {
      return new Response(JSON.stringify({ success: false, error: 'Invalid action' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const apiKey = getEnvVar('ANTHROPIC_API_KEY')
    if (!apiKey) {
      return new Response(JSON.stringify({ success: false, error: 'ANTHROPIC_API_KEY not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    let text = transcript?.trim() || ''
    if (!text && transcript_base64) {
      try {
        const decoder = new TextDecoder()
        const bytes = Uint8Array.from(atob(transcript_base64), c => c.charCodeAt(0))
        text = decoder.decode(bytes)
      } catch (_) {
        return new Response(JSON.stringify({ success: false, error: 'Invalid base64 transcript' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    if (!text) {
      return new Response(JSON.stringify({ success: false, error: 'Transcript is required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const system = 'You extract actionable items from meeting transcripts for an HR-focused 1:1 tracking app. You must return ONLY a valid JSON array with no additional text, explanations, or formatting.'
    const userPrompt = `Transcript:\n\n${text}\n\nExtract 3-10 actionable items from this meeting transcript. Return ONLY a JSON array in this exact format:

[
  {
    "topic": "Brief action item description",
    "notes": "Additional details or context", 
    "priority": "low",
    "urgency": "medium",
    "status": "pending",
    "status_of_completion": ""
  }
]

Requirements:
- topic: max 120 characters
- notes: max 280 characters  
- priority: must be "low", "medium", or "high"
- urgency: must be "low", "medium", or "high"
- status: always "pending"
- status_of_completion: always empty string

Return ONLY the JSON array, no other text.`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20240620',
        max_tokens: 1024,
        system,
        messages: [
          { role: 'user', content: userPrompt }
        ]
      })
    })

    if (!response.ok) {
      const errText = await response.text()
      return new Response(JSON.stringify({ success: false, error: 'Anthropic API error', details: errText }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const result = await response.json()
    const content = Array.isArray(result?.content) && result.content[0]?.text ? String(result.content[0].text) : ''

    console.log('Claude response content:', content)

    let suggestions: any[] = []
    try {
      // First try to parse as pure JSON
      suggestions = JSON.parse(content)
      if (!Array.isArray(suggestions)) throw new Error('Not an array')
    } catch (parseError) {
      console.log('Direct JSON parse failed, trying to extract JSON from text...')
      
      // Try to extract JSON from Claude's response (sometimes it includes extra text)
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        try {
          suggestions = JSON.parse(jsonMatch[0])
          if (!Array.isArray(suggestions)) throw new Error('Not an array')
          console.log('Successfully extracted JSON from Claude response')
        } catch (extractError) {
          console.log('Failed to extract JSON:', extractError)
          return new Response(JSON.stringify({ 
            success: false, 
            error: 'Model did not return valid JSON', 
            debug: { 
              content: content.substring(0, 500),
              parseError: String(parseError),
              extractError: String(extractError)
            }
          }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        }
      } else {
        console.log('No JSON array found in response')
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Model did not return valid JSON', 
          debug: { 
            content: content.substring(0, 500),
            parseError: String(parseError)
          }
        }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    const normalized = suggestions.map((s, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      topic: String(s.topic || '').slice(0, 200),
      notes: String(s.notes || '').slice(0, 500),
      priority: ['low','medium','high'].includes(String(s.priority)) ? String(s.priority) : 'medium',
      urgency: ['low','medium','high'].includes(String(s.urgency)) ? String(s.urgency) : 'medium',
      status: 'pending',
      status_of_completion: ''
    }))

    return new Response(JSON.stringify({ success: true, suggestions: normalized }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: String(error?.message || 'Unknown error') }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})


