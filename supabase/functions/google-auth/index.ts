// @ts-nocheck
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

interface GoogleAuthPayload {
  action: 'authenticate_user';
  google_access_token: string;
  google_refresh_token: string;
  google_email: string;
  google_expires_at: string;
  user_info: {
    id: string;
    email: string;
    name: string;
    picture: string;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const {
      action,
      google_access_token,
      google_refresh_token,
      google_email,
      google_expires_at,
      user_info
    }: GoogleAuthPayload = await req.json()

    const supabaseClient = createClient(
      getEnvVar('SUPABASE_URL') ?? '',
      getEnvVar('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    if (action === 'authenticate_user') {
      // First, try to find an existing user by email
      const { data: existingUsers, error: findError } = await supabaseClient
        .from('users')
        .select('*')
        .eq('email', google_email)
        .limit(1)

      if (findError) {
        console.error('Error finding user:', findError)
        throw new Error('Failed to search for existing user')
      }

      let user = existingUsers?.[0]

      if (user) {
        // User exists - update their Google auth info
        const { data: updatedUser, error: updateError } = await supabaseClient
          .from('users')
          .update({
            google_calendar_access_token: google_access_token,
            google_calendar_refresh_token: google_refresh_token,
            google_calendar_email: google_email,
            google_calendar_token_expires_at: google_expires_at,
            google_user_id: user_info.id,
            profile_picture: user_info.picture,
            last_login: new Date().toISOString()
          })
          .eq('id', user.id)
          .select()
          .single()

        if (updateError) {
          console.error('Error updating user:', updateError)
          throw new Error('Failed to update user with Google credentials')
        }

        user = updatedUser
      } else {
        // Check if there's a corresponding employee record
        const { data: employee, error: employeeError } = await supabaseClient
          .from('employees')
          .select('*')
          .eq('email', google_email)
          .limit(1)
          .single()

        if (employeeError && employeeError.code !== 'PGRST116') { // PGRST116 = no rows found
          console.error('Error finding employee:', employeeError)
          throw new Error('Failed to search for employee record')
        }

        // Create new user record
        const newUserData = {
          email: google_email,
          full_name: user_info.name || (employee ? `${employee.first_name} ${employee.last_name || ''}`.trim() : google_email.split('@')[0]),
          google_calendar_access_token: google_access_token,
          google_calendar_refresh_token: google_refresh_token,
          google_calendar_email: google_email,
          google_calendar_token_expires_at: google_expires_at,
          google_user_id: user_info.id,
          profile_picture: user_info.picture,
          role: employee ? (employee.role || 'employee') : 'employee',
          department: employee?.department || null,
          position: employee?.position || null,
          first_name: employee?.first_name || user_info.name?.split(' ')[0] || '',
          last_name: employee?.last_name || user_info.name?.split(' ').slice(1).join(' ') || '',
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString()
        }

        const { data: newUser, error: createError } = await supabaseClient
          .from('users')
          .insert([newUserData])
          .select()
          .single()

        if (createError) {
          console.error('Error creating user:', createError)
          throw new Error('Failed to create new user account')
        }

        user = newUser
      }

      // Return the authenticated user
      return new Response(
        JSON.stringify({
          success: true,
          user: {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
            department: user.department,
            position: user.position,
            profile_picture: user.profile_picture,
            google_calendar_email: user.google_calendar_email,
            google_calendar_token_expires_at: user.google_calendar_token_expires_at,
            // Don't send tokens to frontend for security
            has_google_calendar: !!(user.google_calendar_access_token && user.google_calendar_access_token.trim() !== ''),
            last_login: user.last_login
          }
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    throw new Error('Invalid action')

  } catch (error) {
    console.error('Error in google-auth function:', error)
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
