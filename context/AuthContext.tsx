"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, verifyOtp, getActiveSession } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithOtp: (mobileNumber: string, otp: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  toast: (message: string, type?: 'success' | 'error' | 'info') => void;
  toastMessage: { text: string; type: 'success' | 'error' | 'info' } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const toast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    const savedToken = localStorage.getItem('admin_jwt_token');
    if (savedToken) {
      setToken(savedToken);
      getActiveSession()
        .then((res) => {
          if (res && res.success && res.user) {
            setUser(res.user);
          } else {
            localStorage.removeItem('admin_jwt_token');
            setToken(null);
          }
        })
        .catch(() => {
          localStorage.removeItem('admin_jwt_token');
          setToken(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const loginWithOtp = async (mobileNumber: string, otp: string) => {
    try {
      const res = await verifyOtp(mobileNumber, otp);
      if (res.success && res.token) {
        if (res.userType !== 'admin') {
          return { success: false, message: 'Access denied: Admin privileges required.' };
        }
        localStorage.setItem('admin_jwt_token', res.token);
        setToken(res.token);

        // Fetch user profile session
        const session = await getActiveSession();
        if (session && session.user) {
          setUser(session.user);
        } else {
          setUser({
            id: res.userId || 'admin_session',
            mobileNumber,
            email: null,
            userType: 'admin',
            fullName: res.fullName || mobileNumber || 'Admin User',
          });
        }
        toast('Welcome back, Admin!', 'success');
        return { success: true };
      } else {
        return { success: false, message: res.message || 'Invalid OTP code' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error during login' };
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_jwt_token');
    setToken(null);
    setUser(null);
    toast('Logged out successfully', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && user.userType === 'admin',
        isLoading,
        loginWithOtp,
        logout,
        toast,
        toastMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
