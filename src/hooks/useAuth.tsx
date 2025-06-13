
import { useState, useEffect, createContext, useContext } from 'react';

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
  const [loading, setLoading] = useState(false);

  // Mock user data based on role
  const getMockUser = (role: string) => {
    const users = {
      general_manager: {
        id: '1',
        email: 'gm@company.com',
        user_metadata: { full_name: 'General Manager' }
      },
      people_success_manager: {
        id: '2',
        email: 'psm@company.com',
        user_metadata: { full_name: 'People Success Manager' }
      },
      employee_direct_manager: {
        id: '3',
        email: 'manager@company.com',
        user_metadata: { full_name: 'Direct Manager' }
      },
      employee: {
        id: '4',
        email: 'employee@company.com',
        user_metadata: { full_name: 'Employee' }
      }
    };
    return users[role as keyof typeof users];
  };

  const user = userRole ? getMockUser(userRole) : null;
  const session = user ? { user } : null;

  const switchRole = (role: string) => {
    setUserRole(role);
  };

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
};
