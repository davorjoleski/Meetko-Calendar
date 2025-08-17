import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import { Mail, Lock, Eye, EyeOff, Calendar, MessageSquare, Shield, ArrowRight, Zap, Users, Chrome } from 'lucide-react';
import { useGoogleLogin } from '../hooks/useGoogleAuth';

const Login = () => {
  const { user, users, switchUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showLegacyLogin, setShowLegacyLogin] = useState(false);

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

  const handleLegacyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    if (!password.trim()) {
      toast.error('Please enter your password');
      return;
    }

    setIsLoading(true);

    try {
      // Check if user exists in our users table
      const existingUser = users?.find(user => user.email.toLowerCase() === email.toLowerCase());

      if (existingUser) {
        // Check password
        if (existingUser.password === password) {
          // Password is correct, log user in
          switchUser(existingUser);
          
          toast.success(`Welcome back, ${existingUser.full_name}!`, {
            action: {
              label: 'Switch User',
              onClick: () => navigate('/select-user')
            }
          });
          
          // Navigate to dashboard
          navigate('/');
        } else {
          // Incorrect password
          toast.error('Incorrect password. Please try again.');
        }
      } else {
        // User doesn't exist in our system
        toast.error('Email not found in the system. Please contact your administrator.');
      }
    } catch (error) {
      console.error('Error during login:', error);
      toast.error('An error occurred during sign in.');
    } finally {
      setIsLoading(false);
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
                Secure OAuth - no passwords stored
              </li>
            </ul>
          </div>

          {/* Legacy Login Toggle */}
          <div className="mt-6">
            <Separator className="mb-4" />
            <Button
              variant="ghost"
              onClick={() => setShowLegacyLogin(!showLegacyLogin)}
              className="w-full text-sm text-gray-500 hover:text-gray-700"
            >
              {showLegacyLogin ? 'Hide' : 'Show'} Legacy Login
            </Button>
          </div>

          {/* Legacy Login Form */}
          {showLegacyLogin && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Legacy Authentication</h3>
              <form onSubmit={handleLegacyLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9 h-10 text-sm"
                      disabled={isLoading}
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9 pr-9 h-10 text-sm"
                      disabled={isLoading}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading || !email.trim() || !password.trim()}
                  className="w-full h-10 text-sm font-medium"
                  variant="outline"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-600 mr-2"></div>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 mr-2" />
                      Sign In
                    </>
                  )}
                </Button>
              </form>
            </div>
          )}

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