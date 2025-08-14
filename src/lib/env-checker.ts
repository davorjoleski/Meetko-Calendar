export const checkEnvironmentSetup = () => {
  const isDev = import.meta.env.DEV
  
  console.group('🔧 Environment Configuration')
  console.log('Development mode:', isDev)
  
  if (isDev) {
    console.log('📝 Using VITE environment variables for development')
    console.log('Required variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY')
    console.log('These should be set in your .env.local file')
  } else {
    console.log('🚀 Using process.env variables for production')
    console.log('Required variables: SUPABASE_URL, SUPABASE_ANON_KEY')
    console.log('These should be set as environment variables in your deployment')
  }
  
  console.groupEnd()
}

export const getEnvironmentType = (): 'development' | 'production' => {
  if (import.meta.env.DEV) return 'development'
  return 'production'
}