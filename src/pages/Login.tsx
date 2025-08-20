import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';

import { toast } from 'sonner';
import { Mail, Calendar, Shield, Zap, Users, Chrome } from 'lucide-react';
import { useGoogleLogin } from '../hooks/useGoogleAuth';

const Login = () => {
  const { loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const { initiateLogin } = useGoogleLogin();

  const handleGoogleLogin = () => {
    try {
      initiateLogin({
        includeCalendar: true,
        includeSlack: false
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to start Google login');
    }
  };



  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">
                {isLoading ? 'Signing you in...' : 'Loading...'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">MK</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Meetko</h1>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome! 👋</h2>
            <p className="text-gray-600">Sign in with your Google account to get started.</p>
          </div>

          {/* Features Preview */}
          <div className="mb-6 space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-blue-600" />
              </div>
              <span>Automatic Calendar Integration</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-4 h-4 text-green-600" />
              </div>
              <span>Team Meeting Management</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-purple-600" />
              </div>
              <span>Smart Insights & Analytics</span>
            </div>
          </div>

          {/* Google Login Button */}
          <Button
            onClick={handleGoogleLogin}
            className="w-full h-12 text-base font-medium bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:shadow-md transition-all duration-200"
            disabled={isLoading}
          >
            <div className="flex items-center justify-center gap-3">
              <Chrome className="w-5 h-5 text-blue-500" />
              <span>Continue with Google</span>
            </div>
          </Button>

          {/* Integration Benefits */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              What gets connected?
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li className="flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                Google Calendar (for automatic meeting scheduling)
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3 h-3" />
                Your work email (to match with employee records)
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-3 h-3" />
                Secure OAuth - your session stays logged in
              </li>
            </ul>
          </div>

          {/* Persistent Auth Benefits */}
          <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs text-green-700 text-center">
              ✨ <strong>One-time setup:</strong> Once connected, you won't need to re-authenticate with Google for future visits
            </p>
          </div>



          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have access?{' '}
            <span className="text-gray-400">
              Contact your administrator to get set up.
            </span>
          </p>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-xs text-gray-400">
              © All rights reserved by Meetko
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;