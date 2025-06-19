
import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../integrations/supabase/client';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const Login = () => {
  const { user, users, switchUser } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessingAuth, setIsProcessingAuth] = useState(false);

  // Check for OAuth errors in URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.slice(1));

    // Check for OAuth errors
    const error = urlParams.get('error') || hashParams.get('error');
    const errorDescription = urlParams.get('error_description') || hashParams.get('error_description');

    if (error) {
      toast.error(`Authentication failed: ${errorDescription || error}`);
    }
  }, []);

  useEffect(() => {
    // Only redirect if we have a user and we're not currently processing auth
    if (user && !isProcessingAuth) {
      console.log('🔧 Development mode: Redirecting to dashboard with auto-logged user:', user.email);
      navigate('/');
    }
  }, [user, navigate, isProcessingAuth]);

  // Handle OAuth callback
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setIsProcessingAuth(true);
        setIsLoading(true);
        
        try {
          // Check if user exists in our users table
          const { data: existingUser, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('email', session.user.email)
            .single();

          if (existingUser) {
            // User exists in custom users table
            // Check if the custom user ID matches the auth user ID
            if (existingUser.id !== session.user.id) {
              // Update the custom user's ID to match the auth user ID
              const { error: updateError } = await supabase
                .from('users')
                .update({ id: session.user.id })
                .eq('email', session.user.email);
              
              if (updateError) {
                console.error('Error updating user ID:', updateError);
              } else {
                // Update the existingUser object with the new ID
                existingUser.id = session.user.id;
              }
            }
            
            // Wait a brief moment to ensure state is properly set
            await new Promise(resolve => setTimeout(resolve, 100));
            
            switchUser(existingUser);
            
            toast.success(`Welcome back, ${existingUser.full_name}! Click here to switch to a different profile if needed.`, {
              action: {
                label: 'Switch User',
                onClick: () => navigate('/select-user')
              }
            });
            
            // Wait for state to propagate before navigation
            setTimeout(() => {
              setIsProcessingAuth(false);
              navigate('/');
            }, 200);
          } else {
            // User doesn't exist in our system
            toast.error('Your Google account is not registered in the system. Please contact your administrator.');
            await supabase.auth.signOut();
            setIsProcessingAuth(false);
          }
        } catch (error) {
          console.error('Error checking user:', error);
          toast.error('An error occurred during sign in.');
          await supabase.auth.signOut();
          setIsProcessingAuth(false);
        } finally {
          setIsLoading(false);
        }
      }
      
      if (event === 'SIGNED_OUT') {
        setIsProcessingAuth(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, switchUser]);

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      
      // Use the current domain as the redirect URL
      const redirectTo = window.location.origin + '/login';
      
      console.log('Attempting Google login with redirect:', redirectTo);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      });

      if (error) {
        console.error('OAuth Error:', error);
        toast.error('Login failed: ' + error.message);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('An unexpected error occurred');
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-blue-600 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Signing you in...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-blue-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Development Mode Banner */}
        {!user && (import.meta.env.DEV || process.env.NODE_ENV === 'development') && (
          <div className="mb-4 p-3 bg-orange-100 border border-orange-300 rounded-lg text-center">
            <p className="text-sm text-orange-800">
              🔧 <strong>Development Mode</strong><br />
              Auto-logging in as dimitar.siljanovski@intertec.io...
            </p>
          </div>
        )}
        
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">MK</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">MeetKo</h1>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Hi, Welcome back! 👋</h2>
            <p className="text-gray-600">Sign in with your Google account to continue.</p>
          </div>

          {/* Illustration placeholder */}
          <div className="flex justify-center mb-8">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
              <div className="text-4xl">👤</div>
            </div>
          </div>

          {/* Google Login Button */}
          <div className="space-y-4">
            <Button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm h-12 text-base font-medium flex items-center justify-center space-x-3"
              variant="outline"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </Button>

            <p className="text-center text-sm text-gray-500 mt-6">
              Don't have an account?{' '}
              <span className="text-gray-400">
                Contact your administrator to get access.
              </span>
            </p>
          </div>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-xs text-gray-400">
              © All rights reserved by MeetKo
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
