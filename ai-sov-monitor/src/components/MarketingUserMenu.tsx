/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, User } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../LanguageContext';

interface MarketingUserMenuProps {
  onDashboard: () => void;
  onProfile: () => void;
  onLogout: () => void;
}

export default function MarketingUserMenu({
  onDashboard,
  onProfile,
  onLogout,
}: MarketingUserMenuProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  if (!user) return null;

  const initial = (user.name || user.email).charAt(0).toUpperCase();
  const displayName = user.name || user.email.split('@')[0];

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg border border-outline-variant/80 hover:border-primary/40 bg-surface-container-low transition-colors"
      >
        <span className="w-7 h-7 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
          {initial}
        </span>
        <span className="hidden sm:flex flex-col items-start max-w-[120px]">
          <span className="text-xs font-semibold text-on-surface truncate w-full text-left">
            {displayName}
          </span>
          <span className="text-[10px] text-outline truncate w-full text-left">{user.email}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-on-surface-variant transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-outline-variant bg-surface shadow-xl py-1.5 z-50">
          <div className="px-3 py-2 border-b border-outline-variant/60 sm:hidden">
            <p className="text-xs font-semibold text-on-surface truncate">{displayName}</p>
            <p className="text-[10px] text-outline truncate">{user.email}</p>
          </div>

          <button
            onClick={() => {
              setOpen(false);
              onDashboard();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            {t('profile.go_dashboard')}
          </button>

          <button
            onClick={() => {
              setOpen(false);
              onProfile();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
          >
            <User className="w-3.5 h-3.5" />
            {t('profile.title')}
          </button>

          <div className="my-1 border-t border-outline-variant/60" />

          <button
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-error hover:bg-error/5"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t('auth.logout')}
          </button>
        </div>
      )}
    </div>
  );
}
