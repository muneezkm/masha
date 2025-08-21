'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: Profile | null;
  login: (userId: number) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      // Initialize profiles if not present
      if (!localStorage.getItem('profiles')) {
        localStorage.setItem('profiles', JSON.stringify(initialProfiles));
      }
      // Check for logged in user
      const userId = localStorage.getItem('masha-user-id');
      if (userId) {
        const profiles: Profile[] = JSON.parse(localStorage.getItem('profiles') || '[]');
        const loggedInUser = profiles.find(p => p.id === parseInt(userId, 10));
        setUser(loggedInUser || null);
      }
    } catch (error) {
      console.error("Auth initialization error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback((userId: number) => {
    try {
      const profiles: Profile[] = JSON.parse(localStorage.getItem('profiles') || '[]');
      const userToLogin = profiles.find(p => p.id === userId);
      if (userToLogin) {
        localStorage.setItem('masha-user-id', String(userId));
        setUser(userToLogin);
        router.push('/');
      }
    } catch (error) {
      console.error("Login error:", error);
    }
  }, [router]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('masha-user-id');
      setUser(null);
      router.push('/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
