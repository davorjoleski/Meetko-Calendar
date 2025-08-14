import { defineBackend, secret } from '@aws-amplify/backend'

// Define your secrets for production use
const supabaseUrl = secret('SUPABASE_URL')
const supabaseAnonKey = secret('SUPABASE_ANON_KEY')
const supabaseServiceRoleKey = secret('SUPABASE_SERVICE_ROLE_KEY')
const googleCalendarClientId = secret('GOOGLE_CALENDAR_CLIENT_ID')
const googleCalendarClientSecret = secret('GOOGLE_CALENDAR_CLIENT_SECRET')
const slackBotToken = secret('SLACK_BOT_TOKEN')
const slackSigningSecret = secret('SLACK_SIGNING_SECRET')

// Define your backend
export const backend = defineBackend({
  // Add your auth, data, and function resources here
})

// Make secrets available to your application
backend.addOutput({
  custom: {
    secrets: {
      SUPABASE_URL: supabaseUrl,
      SUPABASE_ANON_KEY: supabaseAnonKey,
      SUPABASE_SERVICE_ROLE_KEY: supabaseServiceRoleKey,
      GOOGLE_CALENDAR_CLIENT_ID: googleCalendarClientId,
      GOOGLE_CALENDAR_CLIENT_SECRET: googleCalendarClientSecret,
      SLACK_BOT_TOKEN: slackBotToken,
      SLACK_SIGNING_SECRET: slackSigningSecret,
    }
  }
})
