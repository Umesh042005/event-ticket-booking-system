import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler } from '../lib/api';
import type { AuthResponse, Role, User } from '../types';
import { AuthContext, type AuthContextValue } from './auth-context';

function userFromToken(token: string): User | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1] ?? '')) as { userId?: number; role?: Role };
    return payload.userId && payload.role
      ? { id: payload.userId, role: payload.role, name: 'Evently member', email: '' }
      : null;
  } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('evently_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('evently_token');
    return saved ? userFromToken(saved) : null;
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem('evently_token');
      setToken(null);
      setUser(null);
    });
    setIsLoading(false);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isLoading,
    async login(email, password) {
      const response = await api.login({ email, password });
      localStorage.setItem('evently_token', response.token);
      setToken(response.token);
      setUser(response.user);
    },
    async register(name, email, password) {
      const response = await api.register({ name, email, password });
      if ('token' in response && response.token) {
        const auth = response as AuthResponse;
        localStorage.setItem('evently_token', auth.token);
        setToken(auth.token);
        setUser(auth.user);
      }
      return response;
    },
    logout() {
      localStorage.removeItem('evently_token');
      setToken(null);
      setUser(null);
    },
  }), [isLoading, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
