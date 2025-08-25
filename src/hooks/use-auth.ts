'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: Profile | null;
  login: (userId: number, password?: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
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

  const login = useCallback(async (userId: number, password?: string): Promise<boolean> => {
    try {
      const profiles: Profile[] = JSON.parse(localStorage.getItem('profiles') || '[]');
      const userToLogin = profiles.find(p => p.id === userId);
      
      // If a password is required for the profile, it must be provided and must match.
      if (userToLogin && userToLogin.password) {
        if (userToLogin.password === password) {
            localStorage.setItem('masha-user-id', String(userId));
            setUser(userToLogin);
            router.push('/');
            return true;
        }
        return false; // Password incorrect
      }

      // Legacy support for profiles without a password (should not be hit with new logic)
      if (userToLogin && !userToLogin.password) {
        localStorage.setItem('masha-user-id', String(userId));
        setUser(userToLogin);
        router.push('/');
        return true;
      }
      
      return false; // User not found
    } catch (error) {
      console.error("Login error:", error);
      return false;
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
    React.createElement(AuthContext.Provider, { value: { user, login, logout, loading } }, children)
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
