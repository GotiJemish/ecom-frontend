"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_superuser: boolean;
  role: 'customer' | 'vendor' | 'admin';
  customer_id: number | null;
  vendor_id: number | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (userData: any) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // API base URL - adjust if host is different, default to 127.0.0.1:8000
  const API_URL = 'http://127.0.0.1:8000';

  useEffect(() => {
    // Load token and user from localStorage on initialization
    const storedToken = localStorage.getItem('ecom_token');
    const storedUser = localStorage.getItem('ecom_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Invalid username or password');
      }

      const data = await res.json();
      const accessToken = data.access;

      // Fetch user profile details
      const profileRes = await fetch(`${API_URL}/api/current-user/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!profileRes.ok) {
        throw new Error('Failed to retrieve user profile');
      }

      const profileData = await profileRes.json();

      localStorage.setItem('ecom_token', accessToken);
      localStorage.setItem('ecom_user', JSON.stringify(profileData));

      setToken(accessToken);
      setUser(profileData);
      setLoading(false);
      return { success: true };
    } catch (err: any) {
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  const register = async (userData: any) => {
    try {
      const res = await fetch(`${API_URL}/api/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (!res.ok) {
        const errData = await res.json();
        // Handle field validation errors
        let errorMsg = 'Registration failed';
        if (errData && typeof errData === 'object') {
          const keys = Object.keys(errData);
          if (keys.length > 0) {
            errorMsg = `${keys[0]}: ${errData[keys[0]][0] || errData[keys[0]]}`;
          }
        }
        throw new Error(errorMsg);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('ecom_token');
    localStorage.removeItem('ecom_user');
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const profileRes = await fetch(`${API_URL}/api/current-user/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        localStorage.setItem('ecom_user', JSON.stringify(profileData));
        setUser(profileData);
      }
    } catch (err) {
      console.error('Failed to refresh profile', err);
    }
  };

  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'admin' || !!user?.is_staff || !!user?.is_superuser;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        loading,
        login,
        logout,
        register,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
