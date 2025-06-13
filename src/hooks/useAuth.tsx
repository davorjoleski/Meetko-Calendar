
import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface AuthContextType {
  user: any;
  session: any;
  userRole: string | null;
  loading: boolean;
  switchUser: (user: any) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  userRole: null,
  loading: true,
  switchUser: () => {},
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

  // Fetch users from Supabase
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      console.log('Fetching users from Supabase...');
      const { data, error } = await supabase
        .from('users')
        .select('*');
      
      if (error) {
        console.error('Error fetching users:', error);
        throw error;
      }
      
      console.log('Users fetched successfully:', data);
      return data;
    },
  });

  // Set default user to Borche Ilioski (General Manager) when users are loaded
  useEffect(() => {
    if (users && users.length > 0 && !currentUser) {
      const defaultUser = users.find(user => user.email === 'borche.ilioski@intertec.io') || users[0];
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

  console.log('Current auth state:', { user, userRole, loading: isLoading });

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading: isLoading, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
};
