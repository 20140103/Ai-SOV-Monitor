/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Key, ChevronRight, Loader2, Play, TrendingUp } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { api } from '../api/client';
import { buildPromptAnalysis, groupResultsByPrompt } from '../api/mappers';

interface KeywordsViewProps {
  brandName: string;
  campaignId: string | null;
  prompts: string[];
  searchTerm?: string;
  onNavigateToEngines: (prompt?: string) => void;
}

export default function KeywordsView({
  brandName,
  campaignId,
  prompts,
  searchTerm = '',
  onNavigateToEngines,
}: KeywordsViewProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [sovByPrompt, setSovByPrompt] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!campaignId) return;

    let cancelled = false;
    setLoading(true);

    api
      .getResults(campaignId, { size: 500 })
      .then(({ items }) => {
        if (cancelled) return;
        const grouped = groupResultsByPrompt(items);
        const next: Record<string, number> = {};
        for (const [prompt, rows] of grouped) {
          next[prompt] = buildPromptAnalysis(prompt, rows).sovScore;
        }
        setSovByPrompt(next);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  const displayPrompts = useMemo(() => {
    const base = prompts.length > 0 ? prompts : Object.keys(sovByPrompt);
    const term = searchTerm.trim().toLowerCase();
    return base.filter((prompt) => !term || prompt.toLowerCase().includes(term));
  }, [prompts, sovByPrompt, searchTerm]);

  if (!campaignId) {
    return (
      <div className="glass-card p-8 rounded-xl max-w-3xl mx-auto text-center py-16 space-y-3">
        <Key className="w-10 h-10 text-primary mx-auto" />
        <h3 className="font-headline text-xl font-bold text-on-surface">{t('keywords.title')}</h3>
        <p className="text-xs text-on-surface-variant">Create a campaign in Settings to manage monitoring prompts.</p>
      </div>
    );
  }

  return (
    <div id="keywords-tab-view" className="space-y-6 py-4 w-full">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Key className="w-4 h-4 text-primary" />
            <span className="font-mono text-[10px] text-primary uppercase font-bold tracking-widest">
              {brandName}
            </span>
          </div>
          <h2 className="font-headline text-2xl font-extrabold text-on-surface">{t('keywords.title')}</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            {t('keywords.desc_start')}
            <span className="font-semibold text-primary">{brandName}</span>
            {t('keywords.desc_end')}
          </p>
        </div>
        <p className="text-[10px] font-mono text-on-surface-variant">
          {displayPrompts.length} prompt(s) configured
        </p>
      </section>

      {loading ? (
        <div className="flex items-center justify-center py-12 gap-2 text-on-surface-variant text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading prompt metrics...</span>
        </div>
      ) : displayPrompts.length === 0 ? (
        <div className="glass-card p-8 rounded-xl text-center py-12">
          <p className="text-xs text-on-surface-variant">No prompts configured for this campaign.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayPrompts.map((prompt, index) => {
            const sov = sovByPrompt[prompt];
            const hasData = sov !== undefined;

            return (
              <div
                key={`${prompt}-${index}`}
                className="glass-card p-5 rounded-xl border border-outline-variant/60 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className="font-mono text-[9px] text-outline uppercase">
                    PRMT-{String(index + 1).padStart(4, '0')}
                  </span>
                  {hasData ? (
                    <span className="flex items-center gap-1 text-secondary text-xs font-bold font-mono">
                      <TrendingUp className="w-3.5 h-3.5" />
                      {sov}%
                    </span>
                  ) : (
                    <span className="text-[10px] text-outline font-mono">Pending scan</span>
                  )}
                </div>
                <p className="text-sm text-on-surface font-medium leading-relaxed mb-4">{prompt}</p>
                <button
                  onClick={() => onNavigateToEngines(prompt)}
                  className="text-primary text-[10px] font-bold font-mono tracking-wider hover:underline flex items-center gap-0.5"
                >
                  <Play className="w-3 h-3" />
                  <span>VIEW ENGINE RESPONSES</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
