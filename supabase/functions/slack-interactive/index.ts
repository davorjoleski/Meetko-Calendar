import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to get environment variables with AWS Amplify Secrets -> ENV fallback
const getEnvVar = (key: string): string | undefined => {
  // First try AWS Amplify secrets (process.env.secrets with SECRET_ prefix)
  if (typeof process !== 'undefined' && process.env?.secrets) {
    try {
      const secrets = JSON.parse(process.env.secrets)
      const secretKey = `SECRET_${key}`
      if (secrets[secretKey]) {
        return secrets[secretKey]
      }
    } catch (error) {
      console.warn('Failed to parse AWS Amplify secrets:', error)
    }
  }
  
  // Then try regular environment variables
  const envValue = Deno.env.get(key)
  if (envValue) return envValue
  
  // Finally try secret environment variables (Supabase format: SECRET_*)
  const secretKey = `SECRET_${key}`
  const secretValue = Deno.env.get(secretKey)
  if (secretValue) return secretValue
  
  return undefined
}

// Verify Slack request signature
async function verifySlackRequest(body: string, timestamp: string, signature: string): Promise<boolean> {
  const signingSecret = getEnvVar('SLACK_SIGNING_SECRET')
  console.log('Signing secret exists:', !!signingSecret)
  if (!signingSecret) {
    console.error('SLACK_SIGNING_SECRET not found')
    return false
  }

  // Check if request is within 5 minutes
  const requestTime = parseInt(timestamp)
  const currentTime = Math.floor(Date.now() / 1000)
  const timeDiff = Math.abs(currentTime - requestTime)
  console.log('Time check:', { requestTime, currentTime, timeDiff, valid: timeDiff <= 300 })
  if (timeDiff > 300) {
    console.error('Request timestamp too old', { timeDiff })
    return false
  }

  // Create signature base string
  const baseString = `v0:${timestamp}:${body}`
  console.log('Base string length:', baseString.length)
  
  // Create HMAC signature
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(signingSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signatureBytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(baseString))
  const computedSignature = `v0=${Array.from(new Uint8Array(signatureBytes)).map(b => b.toString(16).padStart(2, '0')).join('')}`
  
  console.log('Signature comparison:', { 
    received: signature, 
    computed: computedSignature, 
    match: computedSignature === signature 
  })
  
  return computedSignature === signature
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Get request body as text for signature verification
    const requestBody = await req.text()
    
    // For Slack's URL verification challenge
    if (req.headers.get('content-type')?.includes('application/json')) {
      const body = JSON.parse(requestBody)
      if (body.type === 'url_verification') {
        return new Response(body.challenge, {
          headers: { 'Content-Type': 'text/plain' }
        })
      }
    }

    // Verify Slack signature for interactive components
    const timestamp = req.headers.get('x-slack-request-timestamp')
    const signature = req.headers.get('x-slack-signature')
    
    console.log('Slack headers:', { timestamp, signature })
    console.log('Request body length:', requestBody.length)
    console.log('Content-Type:', req.headers.get('content-type'))
    
    if (!timestamp || !signature) {
      console.error('Missing Slack headers', { timestamp: !!timestamp, signature: !!signature })
      return new Response('Unauthorized', { status: 401 })
    }

    const isValid = await verifySlackRequest(requestBody, timestamp, signature)
    console.log('Signature verification result:', isValid)
    if (!isValid) {
      console.error('Invalid Slack signature')
      return new Response('Unauthorized', { status: 401 })
    }

    // Parse the form data from Slack
    const formData = new URLSearchParams(requestBody)
    const payload = JSON.parse(formData.get('payload') as string)
    
    const supabaseClient = createClient(
      getEnvVar('SUPABASE_URL') ?? '',
      getEnvVar('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Handle button interactions
    if (payload.type === 'block_actions') {
      const action = payload.actions[0]
      const user = payload.user
      const meetingId = action.value

      // Handle wellbeing rating
      if (action.action_id === 'wellbeing_rating') {
        const modal = {
          type: "modal",
          callback_id: "wellbeing_modal",
          title: {
            type: "plain_text",
            text: "Wellbeing Check-in"
          },
          submit: {
            type: "plain_text",
            text: "Submit"
          },
          close: {
            type: "plain_text",
            text: "Cancel"
          },
          private_metadata: meetingId,
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: "🌱 *How are you feeling about your wellbeing?*\n(work-life balance, stress, general health, personal life)"
              }
            },
            {
              type: "actions",
              elements: [
                {
                  type: "radio_buttons",
                  action_id: "wellbeing_score",
                  options: Array.from({length: 10}, (_, i) => ({
                    text: {
                      type: "plain_text",
                      text: `${i + 1}`
                    },
                    value: `${i + 1}`
                  }))
                }
              ]
            },
            {
              type: "input",
              element: {
                type: "plain_text_input",
                action_id: "wellbeing_comment",
                multiline: true,
                placeholder: {
                  type: "plain_text",
                  text: "Any additional thoughts about your wellbeing? (optional)"
                }
              },
              label: {
                type: "plain_text",
                text: "Comments"
              },
              optional: true
            }
          ]
        }

        // Open modal
        const response = await fetch('https://slack.com/api/views.open', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('SLACK_BOT_TOKEN')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            trigger_id: payload.trigger_id,
            view: modal
          })
        })

        return new Response('', { status: 200 })
      }

      // Handle relationships rating
      if (action.action_id === 'relationships_rating') {
        const modal = {
          type: "modal",
          callback_id: "relationships_modal",
          title: {
            type: "plain_text",
            text: "Work Relationships"
          },
          submit: {
            type: "plain_text",
            text: "Submit"
          },
          close: {
            type: "plain_text",
            text: "Cancel"
          },
          private_metadata: meetingId,
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: "🤝 *How are you feeling about your work relationships?*\n(team spirit, colleagues, company integration)"
              }
            },
            {
              type: "actions",
              elements: [
                {
                  type: "radio_buttons",
                  action_id: "relationships_score",
                  options: Array.from({length: 10}, (_, i) => ({
                    text: {
                      type: "plain_text",
                      text: `${i + 1}`
                    },
                    value: `${i + 1}`
                  }))
                }
              ]
            },
            {
              type: "input",
              element: {
                type: "plain_text_input",
                action_id: "relationships_comment",
                multiline: true,
                placeholder: {
                  type: "plain_text",
                  text: "Any thoughts about team dynamics or relationships? (optional)"
                }
              },
              label: {
                type: "plain_text",
                text: "Comments"
              },
              optional: true
            }
          ]
        }

        // Open modal
        const response = await fetch('https://slack.com/api/views.open', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('SLACK_BOT_TOKEN')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            trigger_id: payload.trigger_id,
            view: modal
          })
        })

        return new Response('', { status: 200 })
      }

      // Handle growth feedback
      if (action.action_id === 'growth_feedback') {
        const modal = {
          type: "modal",
          callback_id: "growth_modal",
          title: {
            type: "plain_text",
            text: "Growth & Development"
          },
          submit: {
            type: "plain_text",
            text: "Submit"
          },
          close: {
            type: "plain_text",
            text: "Cancel"
          },
          private_metadata: meetingId,
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: "📈 *How are you feeling about your growth and development?*"
              }
            },
            {
              type: "input",
              element: {
                type: "plain_text_input",
                action_id: "growth_feedback_text",
                multiline: true,
                placeholder: {
                  type: "plain_text",
                  text: "Share your thoughts about learning opportunities, feedback you've received, skill development, etc."
                }
              },
              label: {
                type: "plain_text",
                text: "Growth & Development Thoughts"
              }
            },
            {
              type: "input",
              element: {
                type: "plain_text_input",
                action_id: "growth_goals",
                multiline: true,
                placeholder: {
                  type: "plain_text",
                  text: "What would you like to focus on for your development?"
                }
              },
              label: {
                type: "plain_text",
                text: "Development Goals (optional)"
              },
              optional: true
            }
          ]
        }

        // Open modal
        const response = await fetch('https://slack.com/api/views.open', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('SLACK_BOT_TOKEN')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            trigger_id: payload.trigger_id,
            view: modal
          })
        })

        return new Response('', { status: 200 })
      }
    }

    // Handle modal submissions
    if (payload.type === 'view_submission') {
      const view = payload.view
      const user = payload.user
      const meetingId = view.private_metadata
      const values = view.state.values

      let responseData: any = {
        user_id: user.id,
        user_name: user.name,
        meeting_id: meetingId,
        timestamp: new Date().toISOString()
      }

      // Handle wellbeing modal submission
      if (view.callback_id === 'wellbeing_modal') {
        const scoreBlock = Object.values(values)[0] as any
        const commentBlock = Object.values(values)[1] as any
        
        responseData.type = 'wellbeing'
        responseData.score = scoreBlock?.wellbeing_score?.selected_option?.value
        responseData.comment = commentBlock?.wellbeing_comment?.value

        console.log('Wellbeing response:', responseData)
      }

      // Handle relationships modal submission
      if (view.callback_id === 'relationships_modal') {
        const scoreBlock = Object.values(values)[0] as any
        const commentBlock = Object.values(values)[1] as any
        
        responseData.type = 'relationships'
        responseData.score = scoreBlock?.relationships_score?.selected_option?.value
        responseData.comment = commentBlock?.relationships_comment?.value

        console.log('Relationships response:', responseData)
      }

      // Handle growth modal submission
      if (view.callback_id === 'growth_modal') {
        const feedbackBlock = Object.values(values)[0] as any
        const goalsBlock = Object.values(values)[1] as any
        
        responseData.type = 'growth'
        responseData.feedback = feedbackBlock?.growth_feedback_text?.value
        responseData.goals = goalsBlock?.growth_goals?.value

        console.log('Growth response:', responseData)
      }

      // TODO: Store in database
      // For now, just log the responses
      
      return new Response('', { status: 200 })
    }

    return new Response('OK', { status: 200 })

  } catch (error) {
    console.error('Error in slack-interactive function:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
}) 