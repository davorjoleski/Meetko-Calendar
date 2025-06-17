
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { User, ChevronDown } from 'lucide-react';

const UserSwitcher = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-600 animate-pulse" />
          <span className="text-sm text-gray-600">Loading users...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
      <Button
        variant="outline"
        onClick={() => navigate('/select-user')}
        className="flex items-center space-x-2 bg-white border border-gray-200 shadow-lg hover:bg-gray-50"
        title="Current user (persists across page refreshes) - Click to switch"
      >
        <User className="w-4 h-4 text-gray-600" />
        <div className="flex flex-col items-start">
          <span className="text-sm font-medium text-gray-700">
            {user?.full_name || 'Select User'}
          </span>
          {user?.role && (
            <span className="text-xs text-gray-500 capitalize">
              {user.role.replace('_', ' ')}
            </span>
          )}
        </div>
        <div className="flex flex-col items-center">
          <ChevronDown className="w-4 h-4 text-gray-600" />
          <div className="w-1 h-1 bg-green-500 rounded-full mt-1" title="State persisted"></div>
        </div>
      </Button>
    </div>
  );
};

export default UserSwitcher;

