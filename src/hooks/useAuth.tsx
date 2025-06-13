
import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface AuthContextType {
  user: any;
  session: any;
  userRole: string | null;
  loading: boolean;
  switchUser: (user: any) => void;
  users: any[] | undefined;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  userRole: null,
  loading: true,
  switchUser: () => {},
  users: undefined,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);

  // Fetch users from Supabase - single query shared across the app
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      console.log('Fetching users from Supabase...');
      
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

        console.log('Users data from users table:', usersData);

        // If users table has data, use it
        if (usersData && usersData.length > 0) {
          console.log('Using users from users table:', usersData);
          return usersData;
        }

        // If users table is empty, try to get from employees table
        console.log('Users table is empty, trying employees table...');
        const { data: employeesData, error: employeesError } = await supabase
          .from('employees')
          .select('*')
          .order('first_name', { ascending: true });
        
        if (employeesError) {
          console.error('Error fetching employees:', employeesError);
          throw employeesError;
        }

        console.log('Employees data:', employeesData);

        // Transform employees data to user format
        const transformedUsers = employeesData?.map(emp => ({
          id: emp.id,
          email: emp.email,
          full_name: `${emp.first_name} ${emp.last_name || ''}`.trim(),
          role: 'employee',
          department: emp.department,
          position: emp.position
        })) || [];

        console.log('Transformed employees to users:', transformedUsers);
        return transformedUsers;
      } catch (err) {
        console.error('Error in users query:', err);
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes to prevent unnecessary refetches
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });

  // Log any query errors
  useEffect(() => {
    if (error) {
      console.error('Users query error:', error);
    }
  }, [error]);

  // Set default user when users are loaded
  useEffect(() => {
    if (users && users.length > 0 && !currentUser) {
      // Try to find Borche Ilioski first, then fall back to first user
      const defaultUser = users.find(user => 
        user.email === 'borche.ilioski@intertec.io' || 
        user.full_name?.toLowerCase().includes('borche ilioski')
      ) || users[0];
      
      setCurrentUser(defaultUser);
      console.log('Setting default user:', defaultUser);
    }
  }, [users, currentUser]);

  const user = currentUser;
  const session = user ? { user } : null;
  const userRole = user?.role || null;

  const switchUser = (user: any) => {
    console.log('Switching to user:', user);
    setCurrentUser(user);
  };

  console.log('Current auth state:', { 
    user, 
    userRole, 
    loading: isLoading, 
    usersCount: users?.length, 
    error: error?.message 
  });

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading: isLoading, switchUser, users }}>
      {children}
    </AuthContext.Provider>
  );
};
