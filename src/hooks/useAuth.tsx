import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: any;
  session: Session | null;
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
  session: null,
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
  
  const [supabaseSession, setSupabaseSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  // Monitor Supabase auth state
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseSession(session);
      setSessionLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSupabaseSession(session);
        setSessionLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Fetch users from Supabase - single query shared across the app
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      try {
        // First try to get from users table
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('*')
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
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes to prevent unnecessary refetches
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    enabled: !sessionLoading, // Only run query when session is loaded
  });

  // Log any query errors
  useEffect(() => {
    if (error) {
      console.error('Users query error:', error);
    }
  }, [error]);

  // Validate stored user against fetched users and set default if needed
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

      // DEVELOPMENT: Auto-login as dimitar.siljanovski@intertec.io if no user is selected
      if (!currentUser && !supabaseSession) {
        const devUser = users.find(user => user.email === 'dimitar.siljanovski@intertec.io');
        if (devUser) {
          console.log('🔧 Development mode: Auto-logging in as dimitar.siljanovski@intertec.io');
          setCurrentUser(devUser);
          saveUserToStorage(devUser);
        }
      }
    }
  }, [users, currentUser, supabaseSession]);

  const user = currentUser;
  const session = supabaseSession;
  const userRole = user?.role || null;
  const loading = isLoading || sessionLoading;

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
    // Sign out from Supabase Auth (Google OAuth)
    await supabase.auth.signOut();
    // Clear local user state
    clearUser();
  };

  const getEffectiveUserId = () => {
    // For database operations, always use the switched user's ID
    return currentUser?.id || null;
  };

  const isUserSwitched = currentUser && supabaseSession && (currentUser.id !== supabaseSession.user.id);

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading, switchUser, clearUser, users, signOut, getEffectiveUserId, isUserSwitched }}>
      {children}
    </AuthContext.Provider>
  );
};
