import { Amplify } from 'aws-amplify'

interface AmplifyConfig {
  aws_project_region: string
  aws_cognito_region?: string
  aws_user_pools_id?: string
  aws_user_pools_web_client_id?: string
  aws_appsync_graphqlEndpoint?: string
  aws_appsync_region?: string
  aws_appsync_authenticationType?: string
  aws_appsync_apiKey?: string
  secrets?: Record<string, string>
}

let amplifyConfig: AmplifyConfig | null = null

const getAmplifyConfig = (): AmplifyConfig | null => {
  if (amplifyConfig) return amplifyConfig

  try {
    // Check if we're in an Amplify environment
    if (typeof window !== 'undefined' && (window as any).__AMPLIFY_CONFIG__) {
      amplifyConfig = (window as any).__AMPLIFY_CONFIG__
      return amplifyConfig
    }

    // Try to get config from process.env (server-side or build time)
    if (typeof process !== 'undefined' && process.env.AWS_REGION) {
      amplifyConfig = {
        aws_project_region: process.env.AWS_REGION,
        secrets: {
          SUPABASE_URL: process.env.SUPABASE_URL,
          SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
          SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
          GOOGLE_CALENDAR_CLIENT_ID: process.env.GOOGLE_CALENDAR_CLIENT_ID,
          GOOGLE_CALENDAR_CLIENT_SECRET: process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
          SLACK_BOT_TOKEN: process.env.SLACK_BOT_TOKEN,
          SLACK_SIGNING_SECRET: process.env.SLACK_SIGNING_SECRET,
        }
      }
      return amplifyConfig
    }

    // Check for AWS Amplify secrets in process.env.secrets (JSON format)
    if (typeof process !== 'undefined' && process.env.secrets) {
      try {
        const secrets = JSON.parse(process.env.secrets)
        amplifyConfig = {
          aws_project_region: 'us-east-1', // Default region
          secrets
        }
        return amplifyConfig
      } catch (error) {
        console.warn('Failed to parse process.env.secrets:', error)
      }
    }
  } catch (error) {
    console.warn('Failed to load Amplify config:', error)
  }

  return null
}

const getAmplifySecret = (secretName: string): string | undefined => {
  const config = getAmplifyConfig()
  
  if (config?.secrets?.[secretName]) {
    return config.secrets[secretName]
  }

  // Fallback to direct environment access
  if (typeof process !== 'undefined' && process.env[secretName]) {
    return process.env[secretName]
  }

  return undefined
}

const isAmplifyEnvironment = (): boolean => {
  return getAmplifyConfig() !== null
}

export {
  getAmplifyConfig,
  getAmplifySecret,
  isAmplifyEnvironment
}
