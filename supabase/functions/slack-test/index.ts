import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to get environment variables with ENV -> Secret fallback
const getEnvVar = (key: string): string | undefined => {
  // First try regular environment variables
  const envValue = Deno.env.get(key)
  if (envValue) return envValue
  
  // Then try secret environment variables (AWS Amplify Secret Variables)
  const secretKey = `SECRET_${key}`
  const secretValue = Deno.env.get(secretKey)
  if (secretValue) return secretValue
  
  return undefined
}

interface SlackTestPayload {
  action: 'test_connection' | 'send_test_message' | 'exchange_oauth_code' | 'send_meeting_reminder' | 'send_pre_meeting_survey' | 'test_signing_secret';
  slackUserId?: string;
  message?: string;
  code?: string;
  redirectUri?: string;
  meetingData?: {
    employeeName: string;
    managerName: string;
    meetingDate: string;
    meetingTime: string;
    agenda?: string;
    lastMeetingDate?: string;
  };
  surveyData?: {
    employeeName: string;
    managerName: string;
    meetingDate: string;
    meetingId?: string;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { action, slackUserId, message, code, redirectUri, meetingData, surveyData }: SlackTestPayload = await req.json()
    
    const supabaseClient = createClient(
      getEnvVar('SUPABASE_URL') ?? '',
      getEnvVar('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Exchange OAuth code for access token
    if (action === 'exchange_oauth_code' && code && redirectUri) {
      const response = await fetch('https://slack.com/api/oauth.v2.access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: getEnvVar('SLACK_CLIENT_ID') ?? '',
          client_secret: getEnvVar('SLACK_CLIENT_SECRET') ?? '',
          code,
          redirect_uri: redirectUri
        })
      })

      const result = await response.json()
      
      if (!result.ok) {
        throw new Error(`Slack OAuth error: ${result.error}`)
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          access_token: result.access_token,
          bot_token: result.access_token,
          team: result.team,
          authed_user: result.authed_user
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Test Slack Bot Token
    if (action === 'test_connection') {
      const response = await fetch('https://slack.com/api/auth.test', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getEnvVar('SLACK_BOT_TOKEN')}`,
          'Content-Type': 'application/json'
        }
      })

      const result = await response.json()
      
      if (!result.ok) {
        throw new Error(`Slack API error: ${result.error}`)
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          team: result.team,
          user: result.user,
          team_id: result.team_id,
          user_id: result.user_id,
          bot_id: result.bot_id
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Send test message to a Slack user
    if (action === 'send_test_message' && slackUserId) {
      const testMessage = message || 'Hello! This is a test message from your meetwell-momentum-tracker app. 🚀'

      const slackMessage = {
        channel: slackUserId,
        text: testMessage,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Test Message from Meetwell* 🎯\n\n${testMessage}`
            }
          },
          {
            type: "context",
            elements: [
              {
                type: "mrkdwn",
                text: `✅ Slack integration is working! • ${new Date().toLocaleString()}`
              }
            ]
          }
        ]
      }

      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getEnvVar('SLACK_BOT_TOKEN')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(slackMessage)
      })

      const result = await response.json()
      
      if (!result.ok) {
        throw new Error(`Slack API error: ${result.error}`)
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Test message sent successfully!',
          channel: result.channel,
          ts: result.ts
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Test signing secret availability
    if (action === 'test_signing_secret') {
      const signingSecret = getEnvVar('SLACK_SIGNING_SECRET')
      
      return new Response(JSON.stringify({
        signing_secret_exists: !!signingSecret,
        signing_secret_length: signingSecret?.length || 0,
        signing_secret_starts_with: signingSecret?.substring(0, 10) || 'N/A',
        success: true
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Send 1:1 meeting reminder
    if (action === 'send_meeting_reminder' && slackUserId && meetingData) {
      const { employeeName, managerName, meetingDate, meetingTime, agenda, lastMeetingDate } = meetingData

      const reminderBlocks = [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "🗓️ 1:1 Meeting Reminder"
          }
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `Hi ${employeeName}! 👋\n\nYou have a scheduled 1:1 meeting with *${managerName}* tomorrow.`
          }
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*📅 Date:*\n${meetingDate}`
            },
            {
              type: "mrkdwn",
              text: `*⏰ Time:*\n${meetingTime}`
            }
          ]
        }
      ]

      // Add last meeting info if available
      if (lastMeetingDate) {
        reminderBlocks.push({
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*📝 Last 1:1:* ${lastMeetingDate}`
          }
        })
      }

      // Add agenda if provided
      if (agenda) {
        reminderBlocks.push({
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*📋 Agenda:*\n${agenda}`
          }
        })
      }

      // Add preparation questions
      reminderBlocks.push(
        {
          type: "divider"
        } as any,
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "*💭 Questions to help you prepare:*"
          }
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "• What's been going well for you lately?\n• What challenges are you facing?\n• What support do you need from your manager?\n• Any feedback or concerns you'd like to discuss?\n• What are your goals for the coming weeks?"
          }
        },
        {
          type: "context",
          elements: [
            {
              type: "mrkdwn",
              text: "💡 Take a few minutes to think about these topics before your meeting!"
            }
          ]
        } as any
      )

      const slackMessage = {
        channel: slackUserId,
        text: `1:1 Meeting Reminder: Tomorrow at ${meetingTime} with ${managerName}`,
        blocks: reminderBlocks
      }

      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getEnvVar('SLACK_BOT_TOKEN')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(slackMessage)
      })

      const result = await response.json()
      
      if (!result.ok) {
        throw new Error(`Slack API error: ${result.error}`)
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Meeting reminder sent successfully!',
          channel: result.channel,
          ts: result.ts
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Send pre-meeting survey
    if (action === 'send_pre_meeting_survey' && slackUserId && surveyData) {
      const { employeeName, managerName, meetingDate, meetingId } = surveyData

      const surveyBlocks = [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "📊 Pre-Meeting Check-in"
          }
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `Hi ${employeeName}! 👋\n\nBefore your 1:1 with *${managerName}* on ${meetingDate}, we'd love to get a quick check-in on how you're feeling.`
          }
        },
        {
          type: "divider"
        } as any,
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "*How are you feeling about the following areas right now?*"
          }
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "🌱 *Wellbeing* (work-life balance, stress, general health, personal life)"
          },
          accessory: {
            type: "button",
            text: {
              type: "plain_text",
              text: "Rate 1-10"
            },
            action_id: "wellbeing_rating",
            value: meetingId || "test"
          }
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "📈 *Growth* (learning, development, feedback)"
          },
          accessory: {
            type: "button",
            text: {
              type: "plain_text",
              text: "Share thoughts"
            },
            action_id: "growth_feedback",
            value: meetingId || "test"
          }
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "🤝 *Work Relationships* (team spirit, colleagues, company integration)"
          },
          accessory: {
            type: "button",
            text: {
              type: "plain_text",
              text: "Rate 1-10"
            },
            action_id: "relationships_rating",
            value: meetingId || "test"
          }
        },
        {
          type: "divider"
        } as any,
        {
          type: "context",
          elements: [
            {
              type: "mrkdwn",
              text: "💡 Your responses will help make your 1:1 more productive and focused on what matters most to you!"
            }
          ]
        } as any
      ]

      const slackMessage = {
        channel: slackUserId,
        text: `Pre-meeting check-in for your 1:1 with ${managerName}`,
        blocks: surveyBlocks
      }

      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getEnvVar('SLACK_BOT_TOKEN')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(slackMessage)
      })

      const result = await response.json()
      
      if (!result.ok) {
        throw new Error(`Slack API error: ${result.error}`)
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Pre-meeting survey sent successfully!',
          channel: result.channel,
          ts: result.ts
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    throw new Error('Invalid action or missing parameters')

  } catch (error) {
    console.error('Error in slack-test function:', error)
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