/**
 * Centralized environment variable resolution for the entire application
 * 
 * Priority order:
 * 1. VITE_* variables (development with Vite)
 * 2. AWS Amplify secrets (process.env.secrets with SECRET_ prefix)
 * 3. Regular environment variables
 * 4. Legacy SECRET_ prefixed environment variables
 */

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

    // First priority: Try direct process.env variables
    if (typeof process !== 'undefined' && process.env) {
      // Check for direct environment variables (SUPABASE_URL, SUPABASE_ANON_KEY, etc.)
      if (process.env.SUPABASE_URL || process.env.SUPABASE_ANON_KEY) {
        amplifyConfig = {
          aws_project_region: process.env.AWS_REGION || 'us-east-1',
          secrets: {
            SUPABASE_URL: process.env.SUPABASE_URL,
            SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
            SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
            GOOGLE_CALENDAR_CLIENT_ID: process.env.GOOGLE_CALENDAR_CLIENT_ID,
            GOOGLE_CALENDAR_CLIENT_SECRET: process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
            SLACK_BOT_TOKEN: process.env.SLACK_BOT_TOKEN,
            SLACK_SIGNING_SECRET: process.env.SLACK_SIGNING_SECRET,
            CLAUDE_API_KEY: process.env.CLAUDE_API_KEY,
          }
        }
        return amplifyConfig
      }

      // Check for SECRET_ prefixed variables (legacy support)
      if (process.env.SECRET_SUPABASE_URL || process.env.SECRET_SUPABASE_ANON_KEY) {
        amplifyConfig = {
          aws_project_region: process.env.AWS_REGION || 'us-east-1',
          secrets: {
            SUPABASE_URL: process.env.SECRET_SUPABASE_URL,
            SUPABASE_ANON_KEY: process.env.SECRET_SUPABASE_ANON_KEY,
            SUPABASE_SERVICE_ROLE_KEY: process.env.SECRET_SUPABASE_SERVICE_ROLE_KEY,
            GOOGLE_CALENDAR_CLIENT_ID: process.env.SECRET_GOOGLE_CALENDAR_CLIENT_ID,
            GOOGLE_CALENDAR_CLIENT_SECRET: process.env.SECRET_GOOGLE_CALENDAR_CLIENT_SECRET,
            SLACK_BOT_TOKEN: process.env.SECRET_SLACK_BOT_TOKEN,
            SLACK_SIGNING_SECRET: process.env.SECRET_SLACK_SIGNING_SECRET,
            CLAUDE_API_KEY: process.env.SECRET_CLAUDE_API_KEY,
          }
        }
        return amplifyConfig
      }
    }

    // Second priority: Check for AWS Amplify secrets in process.env.secrets (JSON format)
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

  return undefined
}

const isAmplifyEnvironment = (): boolean => {
  return getAmplifyConfig() !== null
}

/**
 * Universal environment variable resolver
 * Handles all environment variable resolution patterns in the application
 */
export const getEnvVar = (key: string): string | undefined => {
  // Enable debugging in development
  const isDebug = typeof import.meta !== 'undefined' && import.meta.env?.DEV
  
  if (isDebug) {
    console.group(`🔍 getEnvVar('${key}')`)
  }
  
  // 1. Try VITE environment variables first (development with Vite)
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    const value = import.meta.env[key]
    if (isDebug) {
      console.log(`1. VITE env (import.meta.env.${key}):`, value ? '✅ Found' : '❌ Not found')
    }
    if (value) {
      if (isDebug) console.groupEnd()
      return value
    }
  }
  
  // 2. Try AWS Amplify secrets (process.env.secrets without SECRET_ prefix)
  const isAmplify = isAmplifyEnvironment()
  if (isDebug) {
    console.log(`2. Is Amplify environment:`, isAmplify)
  }
  
  if (isAmplify) {
    // For AWS Amplify secrets from process.env.secrets, use the key without SECRET_ prefix
    // because backend.ts defines them as SUPABASE_URL, SUPABASE_ANON_KEY, etc.
    const secretKey = key.startsWith('VITE_') 
      ? key.replace('VITE_', '') 
      : key
    
    if (isDebug) {
      console.log(`   Looking for Amplify secret: ${secretKey}`)
    }
    
    const amplifySecret = getAmplifySecret(secretKey)
    if (isDebug) {
      console.log(`   Amplify secret (${secretKey}):`, amplifySecret ? '✅ Found' : '❌ Not found')
    }
    
    if (amplifySecret) {
      if (isDebug) console.groupEnd()
      return amplifySecret
    }
  }
  
  // 3. Try regular environment variables (Node.js process.env)
  if (typeof process !== 'undefined' && process.env) {
    // Try the exact key first
    let value = process.env[key]
    
    // If it's a VITE_ key and not found, try without the prefix
    if (!value && key.startsWith('VITE_')) {
      value = process.env[key.replace('VITE_', '')]
    }
    
    if (isDebug) {
      console.log(`3. Process env (${key} or ${key.replace('VITE_', '')}):`, value ? '✅ Found' : '❌ Not found')
    }
    
    if (value) {
      if (isDebug) console.groupEnd()
      return value
    }
  }
  
  // 4. Try legacy SECRET_ prefixed environment variables
  if (typeof process !== 'undefined' && process.env) {
    const secretKey = key.startsWith('VITE_') 
      ? `SECRET_${key.replace('VITE_', '')}` 
      : `SECRET_${key}`
    
    const legacyValue = process.env[secretKey]
    
    if (isDebug) {
      console.log(`4. Legacy SECRET_ format (${secretKey}):`, legacyValue ? '✅ Found' : '❌ Not found')
    }
    
    if (legacyValue) {
      if (isDebug) console.groupEnd()
      return legacyValue
    }
  }
  
  if (isDebug) {
    console.log('❌ No value found in any source')
    console.groupEnd()
  }
  
  return undefined
}

/**
 * Get environment type for logging/debugging
 */
export const getEnvironmentType = (): 'development' | 'amplify' | 'production' => {
  if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
    return 'development'
  }
  
  if (isAmplifyEnvironment()) {
    return 'amplify'
  }
  
  return 'production'
}

/**
 * Check if all required environment variables are available
 */
export const validateEnvironment = (requiredVars: string[]): { valid: boolean; missing: string[] } => {
  const missing: string[] = []
  
  for (const varName of requiredVars) {
    const value = getEnvVar(varName)
    if (!value) {
      missing.push(varName)
    }
  }
  
  return {
    valid: missing.length === 0,
    missing
  }
}

/**
 * Legacy exports for backward compatibility
 */
export { getAmplifyConfig, getAmplifySecret, isAmplifyEnvironment }

