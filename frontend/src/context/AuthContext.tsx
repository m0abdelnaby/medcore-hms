import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '../api/authService';
import { registerUnauthorizedHandler, setClientAuthToken } from '../api/axiosClient';
import { LoginCredentials } from '../types/auth.types';

const TOKEN_STORAGE_KEY = 'hms_session_token';
const USER_STORAGE_KEY = 'hms_session_user';

interface AuthContextValue {
  isAuthenticated: boolean;
  username: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readInitialToken(): string | null {
  try {
    const saved = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (saved) {
      setClientAuthToken(saved);
    }
    return saved;
  } catch {
    return null;
  }
}

function readInitialUser(): string | null {
  try {
    return sessionStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(readInitialToken);
  const [username, setUsername] = useState<string | null>(readInitialUser);

  const clearSession = useCallback(() => {
    setToken(null);
    setUsername(null);
    setClientAuthToken(null);
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
      toast.error('Session expired or unauthorized. Please sign in again.');
      navigate('/login', { replace: true });
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [clearSession, navigate]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const result = await authService.login(credentials);
      setToken(result.token);
      setUsername(result.username);
      setClientAuthToken(result.token);
      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, result.token);
        sessionStorage.setItem(USER_STORAGE_KEY, result.username);
      } catch {
        // In-memory token remains active
      }
      toast.success(`Welcome back, ${result.username}`);
      navigate('/dashboard', { replace: true });
    },
    [navigate]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Always clear local session even if server token was already invalidated
    } finally {
      clearSession();
      toast.success('Logged out successfully.');
      navigate('/login', { replace: true });
    }
  }, [clearSession, navigate]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      username,
      login,
      logout,
    }),
    [token, username, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
