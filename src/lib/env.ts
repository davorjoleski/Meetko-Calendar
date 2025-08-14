/**
 * Simplified environment variable resolution
 * 
 * Priority order:
 * 1. VITE_* variables (development with Vite)
 * 2. Direct process.env variables
 * 3. .env.local file (handled by Vite automatically)
 */

/**
 * Universal environment variable resolver
 * Handles environment variable resolution with simple fallback logic
 */
export const getEnvVar = (key: string): string | undefined => {
  // Enable debugging in development AND production for troubleshooting
  const isDebug = typeof import.meta !== 'undefined' && import.meta.env?.DEV
  
  if (isDebug) {
    console.group(`🔍 getEnvVar('${key}')`)
    console.log('Environment info:', {
      isDev: typeof import.meta !== 'undefined' ? import.meta.env?.DEV : 'unknown',
      hasImportMeta: typeof import.meta !== 'undefined',
      hasProcess: typeof process !== 'undefined',
      processEnvKeys: typeof process !== 'undefined' ? Object.keys(process.env || {}).filter(k => k.includes('SUPABASE')).slice(0, 10) : 'no process'
    })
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
  
  // 2. Try direct process.env variables
  if (typeof process !== 'undefined' && process.env) {
    // Try the exact key first
    let value = process.env[key]
    
    if (isDebug) {
      console.log(`2a. Process env exact (${key}):`, value ? '✅ Found' : '❌ Not found')
    }
    
    // If it's a VITE_ key and not found, try without the prefix
    if (!value && key.startsWith('VITE_')) {
      const nonViteKey = key.replace('VITE_', '')
      value = process.env[nonViteKey]
      
      if (isDebug) {
        console.log(`2b. Process env without VITE_ (${nonViteKey}):`, value ? '✅ Found' : '❌ Not found')
      }
    }
    
    if (value) {
      if (isDebug) {
        console.log(`✅ Returning value from process.env`)
        console.groupEnd()
      }
      return value
    }
  }
  
  if (isDebug) {
    console.log('❌ No value found in any source')
    console.log('Available environment variables containing SUPABASE:', 
      typeof process !== 'undefined' && process.env 
        ? Object.keys(process.env).filter(k => k.includes('SUPABASE'))
        : 'No process.env available'
    )
    console.groupEnd()
  }
  
  return undefined
}

/**
 * Get environment type for logging/debugging
 */
export const getEnvironmentType = (): 'development' | 'production' => {
  if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
    return 'development'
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