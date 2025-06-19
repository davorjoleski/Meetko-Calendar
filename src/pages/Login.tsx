import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const { user, users, switchUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect to dashboard if user is already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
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

  const handleQuickLogin = (userEmail: string) => {
    setEmail(userEmail);
    setPassword('Intertec123!@#'); // Auto-fill the password for development
  };

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-blue-600 flex items-center justify-center p-4">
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
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-blue-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Development Mode Banner */}
        {!user && (import.meta.env.DEV || process.env.NODE_ENV === 'development') && (
          <div className="mb-4 p-3 bg-orange-100 border border-orange-300 rounded-lg text-center">
            <p className="text-sm text-orange-800">
              🔧 <strong>Development Mode</strong><br />
              Password: <code className="bg-orange-200 px-1 rounded">Intertec123!@#</code>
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
            <p className="text-gray-600">Enter your credentials to continue.</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 text-base"
                  disabled={isLoading}
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12 text-base"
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
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading || !email.trim() || !password.trim()}
              className="w-full h-12 text-base font-medium"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          {/* Quick Access (Development) */}
          {(import.meta.env.DEV || process.env.NODE_ENV === 'development') && users && users.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-3 text-center">Quick Access (Development)</p>
              <div className="space-y-2">
                {(() => {
                  // Select one user from each role type for testing
                  const testUsers = [
                    users.find(u => u.email === 'aleksandra.veleva@intertec.io'), // People Developer
                    users.find(u => u.email === 'aneta.pejchinoska@intertec.io'), // People Manager
                    users.find(u => u.email === 'dimitar.siljanovski@intertec.io'), // General Manager
                    users.find(u => u.email === 'bojana.milanova@intertec.io'), // Employee
                  ].filter(Boolean); // Remove any undefined users
                  
                  return testUsers.map((user) => (
                    <Button
                      key={user.id}
                      variant="outline"
                      size="sm"
                      className="w-full text-left justify-start h-auto p-3"
                      onClick={() => handleQuickLogin(user.email)}
                      disabled={isLoading}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium text-sm">{user.full_name}</span>
                        <span className="text-xs text-gray-500">{user.email}</span>
                        <span className="text-xs text-blue-600 capitalize">{user.role?.replace('_', ' ')}</span>
                      </div>
                    </Button>
                  ));
                })()}
              </div>
            </div>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <span className="text-gray-400">
              Contact your administrator to get access.
            </span>
          </p>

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
