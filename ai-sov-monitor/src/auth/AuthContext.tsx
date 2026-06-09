/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  api,
  AuthUser,
  getAuthToken,
  getStoredUser,
  setAuthToken,
  setStoredUser,
} from '../api/client';

export type AuthMode = 'login' | 'register';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authModalOpen: boolean;
  authModalMode: AuthMode;
  openAuthModal: (mode?: AuthMode) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  updateProfile: (name: string | null) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => void;
  requireAuth: (mode?: AuthMode) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [isLoading, setIsLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('login');

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    void api
      .me()
      .then(({ user: me }) => {
        setUser(me);
        setStoredUser(me);
      })
      .catch(() => {
        setAuthToken(null);
        setStoredUser(null);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const applySession = useCallback((nextUser: AuthUser, token: string) => {
    setAuthToken(token);
    setStoredUser(nextUser);
    setUser(nextUser);
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user: nextUser, token } = await api.login({ email, password });
    applySession(nextUser, token);
  }, [applySession]);

  const register = useCallback(async (email: string, password: string, name?: string) => {
    const { user: nextUser, token } = await api.register({ email, password, name });
    applySession(nextUser, token);
  }, [applySession]);

  const updateProfile = useCallback(async (name: string | null) => {
    const { user: nextUser } = await api.updateProfile({ name });
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    await api.changePassword({ current_password: currentPassword, new_password: newPassword });
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setStoredUser(null);
    setUser(null);
  }, []);

  const openAuthModal = useCallback((mode: AuthMode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const requireAuth = useCallback(
    (mode: AuthMode = 'login') => {
      if (user) return true;
      openAuthModal(mode);
      return false;
    },
    [user, openAuthModal],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      updateProfile,
      changePassword,
      logout,
      requireAuth,
    }),
    [
      user,
      isLoading,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      updateProfile,
      changePassword,
      logout,
      requireAuth,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
