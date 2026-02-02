import { createContext, useContext, useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const { signOut } = useClerk();
  const [localUser, setLocalUser] = useState(null);
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    // Sync Clerk user with backend
    const syncClerkUser = async () => {
      if (clerkUser && !localUser && isClerkLoaded) {
        try {
          const response = await api.clerkLogin({
            clerkUserId: clerkUser.id,
            email: clerkUser.primaryEmailAddress?.emailAddress,
            username: clerkUser.username,
            fullName: clerkUser.fullName || clerkUser.firstName + ' ' + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl
          });
          setLocalUser(response.data.user);
        } catch (error) {
          console.error('Failed to sync Clerk user with backend:', error);
        }
      }
    };

    syncClerkUser();
  }, [clerkUser, isClerkLoaded]);


  const checkAuth = async () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const response = await api.getCurrentUser();
        setLocalUser(response.data);
      } catch (error) {
        localStorage.removeItem('accessToken');
      }
    }
    setLocalLoading(false);
  };

  const login = async (credentials) => {
    const response = await api.login(credentials);
    setLocalUser(response.data.user);
    return response;
  };

  const register = async (userData) => {
    const response = await api.register(userData);
    // User is NOT logged in yet. Verification required.
    return response;
  };

  const logout = async () => {
    try {
      // Clear both sessions in parallel
      const promises = [];
      
      if (clerkUser) {
        promises.push(signOut().catch(err => console.error('Clerk signout error:', err)));
      }
      
      promises.push(api.logout().catch(err => console.error('Backend logout error:', err)));
      
      // Wait for both to complete
      await Promise.allSettled(promises);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local state
      setLocalUser(null);
      localStorage.removeItem('accessToken');
      
      // Force reload to clear any remaining state
      window.location.href = '/login';
    }
  };

  const user = clerkUser || localUser;
  const loading = !isClerkLoaded || localLoading;

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
