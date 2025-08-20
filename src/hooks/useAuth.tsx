import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface AuthContextType {
  user: any;
  userRole: string | null;
  loading: boolean;
  switchUser: (user: any) => void;
  clearUser: () => void;
  users: any[] | undefined;
  signOut: () => Promise<void>;
  getEffectiveUserId: () => string | null;
  isUserSwitched: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userRole: null,
  loading: true,
  switchUser: () => {},
  clearUser: () => {},
  users: undefined,
  signOut: async () => {},
  getEffectiveUserId: () => null,
  isUserSwitched: false,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper functions for localStorage
const STORAGE_KEY = 'meetwell_current_user';
const LOGOUT_STATE_KEY = 'meetwell_logout_state';

const saveUserToStorage = (user: any) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    // Clear logout state when user is saved
    localStorage.removeItem(LOGOUT_STATE_KEY);
  } catch (error) {
    console.error('Failed to save user to localStorage:', error);
  }
};

const getUserFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to get user from localStorage:', error);
    return null;
  }
};

const isLoggedOut = () => {
  try {
    return localStorage.getItem(LOGOUT_STATE_KEY) === 'true';
  } catch (error) {
    return false;
  }
};

const setLogoutState = (loggedOut: boolean) => {
  try {
    if (loggedOut) {
      localStorage.setItem(LOGOUT_STATE_KEY, 'true');
    } else {
      localStorage.removeItem(LOGOUT_STATE_KEY);
    }
  } catch (error) {
    console.error('Failed to set logout state:', error);
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(() => {
    // Don't initialize from localStorage if user has explicitly logged out
    if (isLoggedOut()) {
      return null;
    }
    return getUserFromStorage();
  });

  // Fetch users from Supabase - only when a user is authenticated
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      try {
        // First try to get from users table (excluding sensitive fields)
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('id, email, full_name, role, department, position, phone, avatar_url, theme_preference, notification_settings, dashboard_layout, status, slack_user_id, slack_workspace_id, created_at, updated_at')
          .order('full_name', { ascending: true });
        
        if (usersError) {
          console.error('Error fetching users:', usersError);
          // Don't throw here, try employees table instead
        }

        // If users table has data, use it
        if (usersData && usersData.length > 0) {
          return usersData;
        }

        // If users table is empty, try to get from employees table
        const { data: employeesData, error: employeesError } = await supabase
          .from('employees')
          .select('*')
          .order('first_name', { ascending: true });
        
        if (employeesError) {
          console.error('Error fetching employees:', employeesError);
          throw employeesError;
        }

        // Transform employees data to user format
        const transformedUsers = employeesData?.map(emp => ({
          id: emp.id,
          email: emp.email,
          full_name: `${emp.first_name} ${emp.last_name || ''}`.trim(),
          role: 'employee',
          department: emp.department,
          position: emp.position
        })) || [];

        return transformedUsers;
      } catch (err) {
        console.error('Error in users query:', err);
        throw err;
      }
    },
    // Only fetch users when we have a current user (authenticated)
    enabled: !!currentUser && !isLoggedOut(),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes to prevent unnecessary refetches
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });

  // Log any query errors
  useEffect(() => {
    if (error) {
      console.error('Users query error:', error);
    }
  }, [error]);

  // Validate stored user against fetched users
  useEffect(() => {
    // Don't auto-select user if user has explicitly logged out
    if (isLoggedOut()) {
      return;
    }

    if (users && users.length > 0) {
      // If we have a stored user, validate it still exists in the users list
      if (currentUser) {
        const userStillExists = users.find(user => user.id === currentUser.id);
        if (userStillExists) {
          // Update the current user with fresh data from the database
          setCurrentUser(userStillExists);
          saveUserToStorage(userStillExists);
          return;
        } else {
          // User no longer exists in database, clear stored user
          localStorage.removeItem(STORAGE_KEY);
          setCurrentUser(null);
        }
      }
    }
  }, [users, currentUser, isLoading]);

  const user = currentUser;
  const userRole = user?.role || null;
  // Loading state - only show loading when fetching users for authenticated user
  const loading = currentUser ? isLoading : false;

  const switchUser = (user: any) => {
    setCurrentUser(user);
    saveUserToStorage(user);
    // Clear logout state when user is successfully set
    setLogoutState(false);
  };

  const clearUser = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY);
    // Set logout state to prevent auto-login
    setLogoutState(true);
  };

  const signOut = async () => {
    // Clear local user state (no OAuth to sign out from)
    clearUser();
  };

  const getEffectiveUserId = () => {
    // For database operations, always use the current user's ID
    return currentUser?.id || null;
  };

  // Since we don't have OAuth sessions, isUserSwitched is always false
  const isUserSwitched = false;

  // Development helper to clear all auth state
  const clearAllAuthState = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LOGOUT_STATE_KEY);
    setCurrentUser(null);
  };



  return (
    <AuthContext.Provider value={{ user, userRole, loading, switchUser, clearUser, users, signOut, getEffectiveUserId, isUserSwitched }}>
      {children}
    </AuthContext.Provider>
  );
};
