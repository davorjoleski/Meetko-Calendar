
import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface AuthContextType {
  user: any;
  session: any;
  userRole: string | null;
  loading: boolean;
  switchRole: (role: string) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  userRole: null,
  loading: true,
  switchRole: () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userRole, setUserRole] = useState<string | null>('general_manager');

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

  // Get current user based on selected role
  const getCurrentUser = (role: string) => {
    if (!users || users.length === 0) return null;

    const roleToEmailMap = {
      general_manager: 'borche.ilioski@intertec.io',
      people_success_manager: 'nikolina.spirovska@intertec.io',
      employee_direct_manager: 'darko.cvetkovski@intertec.io',
      employee: 'bojana.milanova@intertec.io'
    };

    const targetEmail = roleToEmailMap[role as keyof typeof roleToEmailMap];
    const foundUser = users.find(user => user.email === targetEmail);
    
    console.log('Looking for user with email:', targetEmail);
    console.log('Found user:', foundUser);
    
    return foundUser || users[0]; // Fallback to first user if not found
  };

  const user = userRole ? getCurrentUser(userRole) : null;
  const session = user ? { user } : null;

  const switchRole = (role: string) => {
    console.log('Switching to role:', role);
    setUserRole(role);
  };

  console.log('Current auth state:', { user, userRole, loading: isLoading });

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading: isLoading, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
};
