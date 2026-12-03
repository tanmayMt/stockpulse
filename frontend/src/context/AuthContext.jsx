/**
 * Global auth state for the SPA.
 * Bootstraps CSRF, restores session via GET /auth/me, and syncs Bearer token storage.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import {
  clearAccessToken,
  ensureCsrfToken,
  getErrorMessage,
  setAccessToken,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      await ensureCsrfToken();
      const res = await authService.me();
      setUser(res.data.user);
    } catch {
      clearAccessToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (payload) => {
    const res = await authService.login(payload);
    // Dual delivery: cookie set by server + Bearer for cookie-blocked browsers
    if (res.data.accessToken) setAccessToken(res.data.accessToken);
    await ensureCsrfToken(true);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    if (res.data.accessToken) setAccessToken(res.data.accessToken);
    await ensureCsrfToken(true);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      clearAccessToken();
      await ensureCsrfToken(true);
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refresh,
      getErrorMessage,
    }),
    [user, loading, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
