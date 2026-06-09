/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { checkApiHealth } from '../api/client';
import { useLanguage } from '../LanguageContext';

export default function DevApiBanner() {
  const { t } = useLanguage();
  const [apiUp, setApiUp] = useState<boolean | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const probe = () => {
      void checkApiHealth().then(setApiUp);
    };

    probe();
    const timer = window.setInterval(probe, 15000);
    return () => window.clearInterval(timer);
  }, []);

  if (!import.meta.env.DEV || apiUp !== false) return null;

  return (
    <div className="bg-error text-on-error text-center py-2 px-4 text-xs font-medium flex items-center justify-center gap-2 z-[60] relative">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
      <span>{t('dev.api_unavailable')}</span>
      <code className="ml-1 px-1.5 py-0.5 bg-black/20 rounded font-mono text-[10px]">npm run dev</code>
    </div>
  );
}
