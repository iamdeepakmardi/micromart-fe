import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAdmin: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (data: { email: string; password: string; username: string; firstName?: string; lastName?: string }) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem('micromart_user');
        const storedToken = localStorage.getItem('micromart_token');
        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);
          api.setToken(storedToken);

          if (api.getMode() === 'live') {
            const currentUser = await api.getCurrentUser();
            if (currentUser) {
              setUser(currentUser);
              localStorage.setItem('micromart_user', JSON.stringify(currentUser));
            } else {
              // Token invalid or expired on live server
              setUser(null);
              setToken(null);
              api.setToken(null);
              localStorage.removeItem('micromart_user');
              localStorage.removeItem('micromart_token');
            }
          }
        } else if (api.getMode() === 'mock') {
          // Check mock default
          const currentUser = await api.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
            const mockTok = api.getToken() || 'mock-admin-token';
            setToken(mockTok);
            localStorage.setItem('micromart_user', JSON.stringify(currentUser));
            localStorage.setItem('micromart_token', mockTok);
          }
        }
      } catch (err) {
        console.error('Failed to initialize auth state:', err);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const signIn = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.signin({ username, password });
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('micromart_user', JSON.stringify(res.user));
      localStorage.setItem('micromart_token', res.token);
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (data: { email: string; password: string; username: string; firstName?: string; lastName?: string }) => {
    setIsLoading(true);
    try {
      const res = await api.signup(data);
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('micromart_user', JSON.stringify(res.user));
      localStorage.setItem('micromart_token', res.token);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = () => {
    setUser(null);
    setToken(null);
    api.setToken(null);
    localStorage.removeItem('micromart_user');
    localStorage.removeItem('micromart_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAdmin: !!user?.isAdmin,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
