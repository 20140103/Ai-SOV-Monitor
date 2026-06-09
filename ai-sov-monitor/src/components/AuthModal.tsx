/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Loader2, Lock, Mail, User, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../LanguageContext';

export default function AuthModal() {
  const { t } = useLanguage();
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    login,
    register,
    openAuthModal,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const isRegister = authModalMode === 'register';

  const resetAndClose = () => {
    setError(null);
    setEmail('');
    setPassword('');
    setName('');
    closeAuthModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(email, password, name || undefined);
      } else {
        await login(email, password);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : t('auth.error_generic');
      setError(message === 'API_UNAVAILABLE' ? t('dev.api_unavailable') : message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={resetAndClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-outline-variant bg-surface shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/60">
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">
              {isRegister ? t('auth.register_title') : t('auth.login_title')}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {isRegister ? t('auth.register_subtitle') : t('auth.login_subtitle')}
            </p>
          </div>
          <button
            onClick={resetAndClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isRegister && (
            <label className="block">
              <span className="text-xs font-medium text-on-surface-variant mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {t('auth.name_label')}
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('auth.name_placeholder')}
                className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm focus:outline-none focus:border-primary"
              />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-medium text-on-surface-variant mb-1.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              {t('auth.email_label')}
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm focus:outline-none focus:border-primary"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-on-surface-variant mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              {t('auth.password_label')}
            </span>
            <input
              type="password"
              required
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm focus:outline-none focus:border-primary"
            />
            {isRegister && (
              <p className="text-[10px] text-outline mt-1.5">{t('auth.password_hint')}</p>
            )}
          </label>

          {error && (
            <p className="text-xs text-error bg-error/10 border border-error/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary text-on-primary font-bold rounded-xl text-sm hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isRegister ? t('auth.register_submit') : t('auth.login_submit')}
          </button>

          <p className="text-center text-xs text-on-surface-variant">
            {isRegister ? t('auth.has_account') : t('auth.no_account')}{' '}
            <button
              type="button"
              onClick={() => {
                setError(null);
                openAuthModal(isRegister ? 'login' : 'register');
              }}
              className="text-primary font-semibold hover:underline"
            >
              {isRegister ? t('auth.switch_login') : t('auth.switch_register')}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
