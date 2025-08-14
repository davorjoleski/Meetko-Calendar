import { isAmplifyEnvironment } from './amplify-config'

export const checkEnvironmentSetup = () => {
  const isDev = import.meta.env.DEV
  const isAmplify = isAmplifyEnvironment()
  
  console.group('🔧 Environment Configuration')
  console.log('Development mode:', isDev)
  console.log('Amplify environment:', isAmplify)
  
  if (isDev) {
    console.log('📝 Using VITE environment variables for development')
    console.log('Required variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY')
  } else if (isAmplify) {
    console.log('☁️ Using AWS Amplify secrets for production')
    console.log('Required secrets: SUPABASE_URL, SUPABASE_ANON_KEY')
  } else {
    console.log('⚠️ Using fallback environment variables')
    console.log('Required variables: SUPABASE_URL, SUPABASE_ANON_KEY')
  }
  
  console.groupEnd()
}

export const getEnvironmentType = (): 'development' | 'amplify' | 'production' => {
  if (import.meta.env.DEV) return 'development'
  if (isAmplifyEnvironment()) return 'amplify'
  return 'production'
}
