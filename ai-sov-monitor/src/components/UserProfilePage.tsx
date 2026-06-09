/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../LanguageContext';

interface UserProfilePageProps {
  onBack: () => void;
  variant?: 'standalone' | 'embedded';
}

function formatMemberSince(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function UserProfilePage({ onBack, variant = 'standalone' }: UserProfilePageProps) {
  const { t, language } = useLanguage();
  const { user, updateProfile, changePassword } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    setName(user?.name ?? '');
  }, [user?.name]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage(null);
    setProfileError(null);
    try {
      await updateProfile(name.trim() || null);
      setProfileMessage(t('profile.saved'));
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t('auth.error_generic'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (newPassword !== confirmPassword) {
      setPasswordError(t('profile.password_mismatch'));
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage(t('profile.password_saved'));
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : t('auth.error_generic'));
    } finally {
      setPasswordSaving(false);
    }
  };

  if (!user) return null;

  const initial = (user.name || user.email).charAt(0).toUpperCase();
  const isEmbedded = variant === 'embedded';

  return (
    <div className={isEmbedded ? 'w-full' : 'min-h-screen bg-surface text-on-background'}>
      {!isEmbedded && (
        <header className="sticky top-0 z-50 border-b border-outline-variant/60 bg-surface/90 backdrop-blur-md">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-on-surface"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t('common.back')}
            </button>
            <span className="font-headline font-bold text-sm">{t('profile.title')}</span>
          </div>
        </header>
      )}

      <div className={`${isEmbedded ? '' : 'max-w-3xl mx-auto'} px-4 py-8 space-y-6`}>
        {!isEmbedded && (
          <div className="pb-2">
            <h1 className="font-headline text-2xl font-extrabold text-on-surface">{t('profile.title')}</h1>
            <p className="text-sm text-on-surface-variant mt-1">{t('profile.subtitle')}</p>
          </div>
        )}

        {/* Profile summary card */}
        <div className="p-6 rounded-2xl border border-outline-variant bg-surface-container-low flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary text-on-primary font-headline font-bold text-xl flex items-center justify-center shrink-0">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-headline font-bold text-lg text-on-surface truncate">
              {user.name || user.email.split('@')[0]}
            </p>
            <p className="text-sm text-on-surface-variant truncate">{user.email}</p>
            <p className="text-[11px] text-outline font-mono mt-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {t('profile.member_since')}{' '}
              {formatMemberSince(user.created_at, language)}
            </p>
          </div>
        </div>

        {/* Edit profile */}
        <section className="p-6 rounded-2xl border border-outline-variant bg-surface">
          <h2 className="font-headline font-bold text-base text-on-surface mb-4">{t('profile.section_info')}</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-on-surface-variant mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {t('auth.email_label')}
              </span>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm text-on-surface-variant cursor-not-allowed"
              />
              <p className="text-[10px] text-outline mt-1">{t('profile.email_readonly')}</p>
            </label>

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

            {profileError && (
              <p className="text-xs text-error bg-error/10 border border-error/20 rounded-lg px-3 py-2">
                {profileError}
              </p>
            )}
            {profileMessage && (
              <p className="text-xs text-primary bg-primary/10 border border-primary/20 rounded-lg px-3 py-2 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                {profileMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-xl hover:opacity-90 disabled:opacity-60 flex items-center gap-2"
            >
              {profileSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {t('profile.save')}
            </button>
          </form>
        </section>

        {/* Change password */}
        <section className="p-6 rounded-2xl border border-outline-variant bg-surface">
          <h2 className="font-headline font-bold text-base text-on-surface mb-4">{t('profile.section_password')}</h2>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-on-surface-variant mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                {t('profile.current_password')}
              </span>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm focus:outline-none focus:border-primary"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-on-surface-variant mb-1.5">
                {t('profile.new_password')}
              </span>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm focus:outline-none focus:border-primary"
              />
              <p className="text-[10px] text-outline mt-1">{t('auth.password_hint')}</p>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-on-surface-variant mb-1.5">
                {t('profile.confirm_password')}
              </span>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-sm focus:outline-none focus:border-primary"
              />
            </label>

            {passwordError && (
              <p className="text-xs text-error bg-error/10 border border-error/20 rounded-lg px-3 py-2">
                {passwordError}
              </p>
            )}
            {passwordMessage && (
              <p className="text-xs text-primary bg-primary/10 border border-primary/20 rounded-lg px-3 py-2 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                {passwordMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={passwordSaving}
              className="px-5 py-2.5 border border-outline-variant text-xs font-bold rounded-xl hover:border-primary hover:text-primary disabled:opacity-60 flex items-center gap-2"
            >
              {passwordSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {t('profile.update_password')}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
