/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Plus, Settings, Check } from 'lucide-react';
import { Campaign } from '../types';
import { useLanguage } from '../LanguageContext';

interface CampaignSwitcherProps {
  campaigns: Campaign[];
  activeCampaignId: string | null;
  loading?: boolean;
  onSelect: (id: string) => void;
  onManage: () => void;
  onCreate: () => void;
}

export default function CampaignSwitcher({
  campaigns,
  activeCampaignId,
  loading,
  onSelect,
  onManage,
  onCreate,
}: CampaignSwitcherProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const activeCampaign = campaigns.find((item) => item.id === activeCampaignId) ?? null;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const statusDot = (status: Campaign['status']) => {
    if (status === 'Active') return 'bg-secondary animate-pulse';
    if (status === 'Quota Alert') return 'bg-error';
    return 'bg-outline';
  };

  return (
    <div ref={rootRef} className="relative flex-1 sm:flex-none min-w-0 max-w-[140px] sm:max-w-[220px]">
      <button
        id="btn-campaign-switcher"
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={loading}
        className="flex items-center gap-2 max-w-[220px] px-3 py-1.5 rounded-lg border border-outline-variant bg-surface-container-low hover:border-primary/50 transition-colors text-left disabled:opacity-60"
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot(activeCampaign?.status ?? 'Idle')}`} />
        <span className="flex-1 min-w-0">
          <span className="block text-[10px] text-outline font-mono uppercase tracking-wide">
            {t('campaign.switcher_label')}
          </span>
          <span className="block text-xs font-semibold text-on-surface truncate">
            {loading
              ? t('campaign.switcher_loading')
              : activeCampaign?.targetBrand ?? t('campaign.switcher_none')}
          </span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-outline shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-72 bg-surface-container-high border border-outline-variant rounded-xl shadow-xl z-[70] overflow-hidden">
          <div className="px-3 py-2 border-b border-outline-variant/60 flex items-center justify-between">
            <span className="text-[10px] font-mono text-outline uppercase">
              {campaigns.length} {t('campaign.projects_total')}
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onCreate();
              }}
              className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              {t('common.new_campaign')}
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto py-1">
            {campaigns.length === 0 ? (
              <p className="px-3 py-4 text-xs text-on-surface-variant text-center">
                {t('settings.no_campaigns')}
              </p>
            ) : (
              campaigns.map((camp) => {
                const selected = camp.id === activeCampaignId;
                return (
                  <button
                    key={camp.id}
                    type="button"
                    onClick={() => {
                      onSelect(camp.id);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 text-left flex items-start gap-2 hover:bg-surface-container transition-colors ${
                      selected ? 'bg-primary/5' : ''
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${statusDot(camp.status)}`} />
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-on-surface truncate">{camp.targetBrand}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                      </span>
                      <span className="text-[10px] text-on-surface-variant font-mono block truncate">
                        {camp.promptsCount} {t('campaign.prompts_short')} · {camp.nodesCount} {t('settings.nodes_prefix')}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-outline-variant/60 p-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onManage();
              }}
              className="w-full px-2 py-1.5 rounded-lg text-xs font-semibold text-on-surface-variant hover:bg-surface-container flex items-center justify-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" />
              {t('campaign.manage_all')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
