
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { User, ArrowLeft, RefreshCw } from 'lucide-react';

const SelectUser = () => {
  const { users, loading, switchUser, user: currentUser } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  const handleUserSelect = (user: any) => {
    switchUser(user);
    navigate('/');
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Select User</h1>
              <p className="text-gray-600 mt-2">Choose a user to switch to their view</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleRefresh}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Current User */}
        {currentUser && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 font-medium">Currently viewing as:</p>
            <p className="text-blue-900 text-lg">{currentUser.full_name}</p>
            <p className="text-blue-700 text-sm">{currentUser.email}</p>
          </div>
        )}

        {/* Debug Info */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800 font-medium">Debug Info:</p>
          <p className="text-yellow-700 text-sm">Users found: {users?.length || 0}</p>
          <p className="text-yellow-700 text-sm">Loading: {loading ? 'Yes' : 'No'}</p>
        </div>

        {/* Users Grid */}
        {users && users.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((user) => (
              <div
                key={user.id}
                className={`bg-white rounded-lg border-2 p-6 cursor-pointer transition-all hover:shadow-lg ${
                  currentUser?.id === user.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleUserSelect(user)}
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mr-4">
                    <User className="w-6 h-6 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{user.full_name}</h3>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                  {currentUser?.id === user.id && (
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  )}
                </div>
                
                {user.role && (
                  <div className="mt-3">
                    <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full capitalize">
                      {user.role.replace('_', ' ')}
                    </span>
                  </div>
                )}
                
                {user.position && (
                  <div className="mt-2">
                    <span className="text-xs text-gray-500">{user.position}</span>
                  </div>
                )}
                
                <Button
                  className="w-full mt-4"
                  variant={currentUser?.id === user.id ? 'default' : 'outline'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUserSelect(user);
                  }}
                >
                  {currentUser?.id === user.id ? 'Current User' : 'Switch to User'}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">No users found</p>
            <p className="text-gray-400 text-sm mb-6">
              The users table appears to be empty. You may need to populate it with data.
            </p>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectUser;
