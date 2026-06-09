/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Play, 
  X, 
  MoreVertical,
  Activity,
  Cpu,
  Power,
  RotateCw,
  Terminal,
  Pencil,
  BookOpen,
  Search,
} from 'lucide-react';
import { Campaign, LogItem, EngineItem } from '../types';
import { api } from '../api/client';
import {
  PROMPT_TEMPLATES,
  MODEL_OPTIONS,
  loadCampaignDraft,
  saveCampaignDraft,
  clearCampaignDraft,
} from '../data/promptTemplates';
import { useLanguage } from '../LanguageContext';

interface CampaignsSettingsViewProps {
  campaigns: Campaign[];
  setCampaigns: (updater: Campaign[] | ((prev: Campaign[]) => Campaign[])) => void;
  logs: LogItem[];
  setLogs: (updater: LogItem[] | ((prev: LogItem[]) => LogItem[])) => void;
  activeCampaignId: string | null;
  onSelectCampaign: (id: string | null) => void;
  onRefreshCampaigns: () => Promise<void>;
  campaignsLoading: boolean;
  newCampaignRequest?: number;
}

export default function CampaignsSettingsView({
  campaigns,
  setCampaigns,
  logs,
  setLogs,
  activeCampaignId,
  onSelectCampaign,
  onRefreshCampaigns,
  campaignsLoading,
  newCampaignRequest = 0,
}: CampaignsSettingsViewProps) {
  const { language, t } = useLanguage();
  const [campaignSearch, setCampaignSearch] = useState('');
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [newBrand, setNewBrand] = useState('Acme Corp');
  const [newCompetitor, setNewCompetitor] = useState('');
  const [competitorTags, setCompetitorTags] = useState(['Competitor A', 'Competitor B']);
  const [promptsText, setPromptsText] = useState('Best fast chargers for iPhone 15\nTop GaN chargers for travel in 2026');
  const [cronSchedule, setCronSchedule] = useState('0 2 * * *');
  const [isInitializing, setIsInitializing] = useState(false);
  const [initProgress, setInitProgress] = useState(0);
  const [draftSaved, setDraftSaved] = useState(false);

  const [engines, setEngines] = useState<EngineItem[]>(
    MODEL_OPTIONS.map((item) => ({
      id: item.id,
      name: item.name,
      sub: item.sub,
      enabled: item.id === 'gpt' || item.id === 'deepseek',
      type: item.name as EngineItem['type'],
      icon: item.id,
    })),
  );

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => {
    const draft = loadCampaignDraft();
    if (!draft) return;
    setNewBrand(draft.brand);
    setCompetitorTags(draft.competitors);
    setPromptsText(draft.prompts);
    setCronSchedule(draft.cronSchedule);
    setEngines((prev) =>
      prev.map((eng) => ({ ...eng, enabled: draft.enabledEngineIds.includes(eng.id) })),
    );
  }, []);

  const translateStatus = (status: Campaign['status']) => {
    if (status === 'Active') return t('common.active');
    if (status === 'Idle') return t('common.idle');
    if (status === 'Quota Alert') return t('settings.status_quota_alert');
    return status;
  };

  const formatScanLog = (prefixKey: string, tasks: number, failures: number) =>
    `${t(prefixKey)}: ${tasks} ${t('settings.log_tasks_suffix')}, ${failures} ${t('settings.log_failures_suffix')}`;

  const formatLastRun = (value: string) => {
    if (!value || value === 'Never') return t('campaign.never_run');
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredCampaigns = useMemo(() => {
    const term = campaignSearch.trim().toLowerCase();
    if (!term) return campaigns;
    return campaigns.filter(
      (camp) =>
        camp.targetBrand.toLowerCase().includes(term) ||
        camp.competitors.some((item) => item.toLowerCase().includes(term)),
    );
  }, [campaigns, campaignSearch]);

  const handleStartNewCampaign = () => {
    handleCancelEdit();
    document.getElementById('new-campaign-creation')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (newCampaignRequest > 0) {
      handleStartNewCampaign();
    }
  }, [newCampaignRequest]);

  // Add competitor tag easily via Enter or Add state
  const handleAddCompetitor = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newCompetitor.trim()) {
      e.preventDefault();
      if (!competitorTags.includes(newCompetitor.trim())) {
        setCompetitorTags([...competitorTags, newCompetitor.trim()]);
      }
      setNewCompetitor('');
    }
  };

  const handleRemoveCompetitor = (tag: string) => {
    setCompetitorTags(competitorTags.filter(t => t !== tag));
  };

  const handleToggleEngine = (id: string) => {
    setEngines(engines.map(eng => eng.id === id ? { ...eng, enabled: !eng.enabled } : eng));
  };

  const mapEngineToModel = (id: string) =>
    MODEL_OPTIONS.find((item) => item.id === id)?.apiId ?? 'deepseek';

  const handleApplyTemplate = (templateId: string) => {
    const template = PROMPT_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return;
    setPromptsText(template.prompts.join('\n'));
  };

  const handleEditCampaign = (camp: Campaign) => {
    setEditingCampaignId(camp.id);
    setNewBrand(camp.targetBrand);
    setCompetitorTags(camp.competitors);
    setPromptsText((camp.prompts ?? []).join('\n'));
    setCronSchedule(camp.cronSchedule ?? '0 2 * * *');
    setEngines((prev) =>
      prev.map((eng) => ({
        ...eng,
        enabled: (camp.models ?? []).includes(mapEngineToModel(eng.id)),
      })),
    );
    setActiveMenuId(null);
  };

  const handleCancelEdit = () => {
    setEditingCampaignId(null);
    setNewBrand('Acme Corp');
    setCompetitorTags(['Competitor A', 'Competitor B']);
    setPromptsText('Best fast chargers for iPhone 15\nTop GaN chargers for travel in 2026');
    setCronSchedule('0 2 * * *');
  };

  const handleSaveDraft = () => {
    saveCampaignDraft({
      brand: newBrand,
      competitors: competitorTags,
      prompts: promptsText,
      cronSchedule,
      enabledEngineIds: engines.filter((eng) => eng.enabled).map((eng) => eng.id),
    });
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2000);
  };

  const handleLaunchDispatcher = async () => {
    if (isInitializing) return;

    setIsInitializing(true);
    setInitProgress(10);

    try {
      const prompts = promptsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const enabledModels = engines
        .filter((eng) => eng.enabled)
        .map((eng) => mapEngineToModel(eng.id));

      setInitProgress(35);

      let campaignId = editingCampaignId;

      if (editingCampaignId) {
        const { campaign } = await api.updateCampaign(editingCampaignId, {
          brand_name: newBrand.trim(),
          competitors: competitorTags,
          prompts,
          cron_schedule: cronSchedule.trim() || '0 2 * * *',
          models: enabledModels.length > 0 ? enabledModels : ['openai', 'gemini', 'deepseek'],
        });
        campaignId = campaign.id;
      } else {
        const { campaign } = await api.createCampaign({
          brand_name: newBrand.trim(),
          competitors: competitorTags,
          prompts,
          cron_schedule: cronSchedule.trim() || '0 2 * * *',
          models: enabledModels.length > 0 ? enabledModels : ['openai', 'gemini', 'deepseek'],
        });
        campaignId = campaign.id;
      }

      setInitProgress(65);

      const runResult = await api.runCampaign(campaignId!);
      setInitProgress(100);

      const wasEdit = Boolean(editingCampaignId);
      await onRefreshCampaigns();
      onSelectCampaign(campaignId!);
      clearCampaignDraft();
      setEditingCampaignId(null);

      const newSuccessLog: LogItem = {
        id: String(Date.now()),
        model: 'Dispatcher',
        campaign: newBrand.trim(),
        status: 'SUCCESS',
        message: formatScanLog(
          wasEdit ? 'settings.log_updated_scan' : 'settings.log_created_scan',
          runResult.tasks,
          runResult.failures,
        ),
        timestamp: new Date().toLocaleTimeString(),
        latency: '—',
      };
      setLogs((prevLogs: LogItem[]) => [newSuccessLog, ...prevLogs]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setLogs((prevLogs: LogItem[]) => [
        {
          id: String(Date.now()),
          model: 'Dispatcher',
          campaign: newBrand,
          status: 'FAILED',
          message,
          timestamp: new Date().toLocaleTimeString(),
          latency: 'Error',
        },
        ...prevLogs,
      ]);
    } finally {
      setIsInitializing(false);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    try {
      await api.deleteCampaign(id);
      await onRefreshCampaigns();
      if (activeCampaignId === id) {
        const remaining = campaigns.filter((item) => item.id !== id);
        onSelectCampaign(remaining[0]?.id ?? null);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : t('settings.delete_failed'));
    }
    setActiveMenuId(null);
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await api.updateCampaign(id, { is_active: !isActive });
      await onRefreshCampaigns();
    } catch (error) {
      alert(error instanceof Error ? error.message : t('settings.update_failed'));
    }
    setActiveMenuId(null);
  };

  const handleForceRun = async (id: string, name: string) => {
    try {
      const runResult = await api.runCampaign(id);
      await onRefreshCampaigns();
      const forceLog: LogItem = {
        id: String(Date.now()),
        model: 'Dispatcher',
        campaign: name,
        status: 'SUCCESS',
        message: formatScanLog('settings.log_manual_scan', runResult.tasks, runResult.failures),
        timestamp: new Date().toLocaleTimeString(),
        latency: '—',
      };
      setLogs((prevLogs: LogItem[]) => [forceLog, ...prevLogs]);
    } catch (error) {
      setLogs((prevLogs: LogItem[]) => [
        {
          id: String(Date.now()),
          model: 'Dispatcher',
          campaign: name,
          status: 'FAILED',
          message: error instanceof Error ? error.message : t('settings.log_run_failed'),
          timestamp: new Date().toLocaleTimeString(),
          latency: 'Error',
        },
        ...prevLogs,
      ]);
    }
    setActiveMenuId(null);
  };

  return (
    <div id="campaigns-settings-view-stage" className="flex flex-col lg:flex-row gap-5 py-4 w-full lg:h-[calc(100dvh-8.5rem)] overflow-hidden">
      
      {/* Scrollable Main Column (Active list + settings configuration form) */}
      <div id="settings-scroll-column" className="flex-1 overflow-y-auto pr-1 h-full space-y-6">
        
        {/* Active Campaigns Management Table */}
        <div id="table-campaigns-card" className="bg-surface-container-low border border-outline-variant/60 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container">
            <div>
              <h3 className="font-mono text-[9px] text-primary uppercase tracking-widest font-bold">{t('settings.system_monitor')}</h3>
              <h2 className="font-headline text-lg font-bold text-on-surface">
                {t('settings.active_campaigns')}
                {!campaignsLoading && campaigns.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-on-surface-variant">({campaigns.length})</span>
                )}
              </h2>
              {campaigns.length > 0 && (
                <p className="text-[10px] text-outline mt-1">{t('campaign.click_to_track')}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {campaigns.length > 2 && (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest">
                  <Search className="w-3.5 h-3.5 text-outline" />
                  <input
                    type="text"
                    value={campaignSearch}
                    onChange={(e) => setCampaignSearch(e.target.value)}
                    placeholder={t('campaign.search_placeholder')}
                    className="bg-transparent border-none outline-none text-xs text-on-surface w-32 sm:w-40"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={handleStartNewCampaign}
                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold flex items-center gap-1.5 hover:opacity-95"
              >
                <Plus className="w-3.5 h-3.5" />
                {t('common.new_campaign')}
              </button>
            </div>
          </div>

          <div id="campaigns-table-wrapper" className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-surface-container-lowest border-b border-outline-variant/60">
                  <th className="px-4 py-3 font-mono text-[9px] text-outline uppercase font-semibold">{t('settings.th_target_brand')}</th>
                  <th className="px-4 py-3 font-mono text-[9px] text-outline uppercase font-semibold">{t('settings.th_competitors')}</th>
                  <th className="px-4 py-3 font-mono text-[9px] text-outline uppercase font-semibold">{t('campaign.col_prompts')}</th>
                  <th className="px-4 py-3 font-mono text-[9px] text-outline uppercase font-semibold">{t('campaign.col_last_run')}</th>
                  <th className="px-4 py-3 font-mono text-[9px] text-outline uppercase font-semibold">{t('settings.th_status')}</th>
                  <th className="px-4 py-3 font-mono text-[9px] text-outline uppercase font-semibold text-right">{t('settings.th_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {campaignsLoading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-on-surface-variant">
                      {t('settings.loading_campaigns')}
                    </td>
                  </tr>
                ) : campaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-on-surface-variant">
                      {t('settings.no_campaigns')}
                    </td>
                  </tr>
                ) : filteredCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-on-surface-variant">
                      {t('campaign.no_search_results')}
                    </td>
                  </tr>
                ) : (
                filteredCampaigns.map((camp) => (
                  <tr
                    key={camp.id}
                    onClick={() => onSelectCampaign(camp.id)}
                    className={`hover:bg-surface-container-high transition-colors group cursor-pointer ${
                      camp.id === activeCampaignId ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-on-surface text-sm flex items-center gap-2">
                        <span>{camp.targetBrand}</span>
                        {camp.id === activeCampaignId && (
                          <span className="text-[9px] font-mono font-bold bg-primary/10 text-primary px-1.5 py-0.2 rounded border border-primary/20">{t('settings.current')}</span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">
                      <span className="bg-surface-container-high px-2 py-0.5 border border-outline-variant/30 rounded text-[11px] text-on-surface font-semibold">
                        {camp.competitors.slice(0, 3).join(', ')}
                        {camp.competitors.length > 3 && ` +${camp.competitors.length - 3}`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-mono text-on-surface-variant">
                      {camp.promptsCount}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-mono text-on-surface-variant whitespace-nowrap">
                      {formatLastRun(camp.lastRun)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          camp.status === 'Active' 
                            ? 'bg-secondary animate-pulse shadow-[0_0_6px_#ffb787]' 
                            : (camp.status === 'Idle' ? 'bg-outline' : 'bg-error animate-ping')
                        }`}></span>
                        <span className={`text-xs font-medium ${
                          camp.status === 'Active' ? 'text-secondary' : (camp.status === 'Idle' ? 'text-on-surface-variant' : 'text-error')
                        }`}>{translateStatus(camp.status)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right relative" onClick={(e) => e.stopPropagation()}>
                      <button 
                        id={`btn-camp-popover-${camp.id}`}
                        onClick={() => setActiveMenuId(activeMenuId === camp.id ? null : camp.id)}
                        className="p-1 px-2 text-outline hover:text-primary hover:bg-surface-container rounded transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {/* Micro inline Popover dropdown menus */}
                      {activeMenuId === camp.id && (
                        <div id={`popover-menu-${camp.id}`} className="absolute right-4 top-10 z-[60] bg-surface-container-high border border-outline-variant p-2.5 rounded-lg shadow-xl text-xs w-[180px] text-left">
                          <button 
                            onClick={() => handleEditCampaign(camp)}
                            className="w-full py-1.5 px-2 font-semibold hover:bg-surface-container rounded text-left flex items-center gap-2 text-on-surface-variant"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{t('settings.edit_campaign')}</span>
                          </button>

                          <button 
                            onClick={() => handleToggleActive(camp.id, camp.isActive ?? camp.status === 'Active')}
                            className="w-full py-1.5 px-2 font-semibold hover:bg-surface-container rounded text-left flex items-center gap-2 text-on-surface-variant"
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{camp.isActive ?? camp.status === 'Active' ? t('settings.pause_campaign') : t('settings.activate_campaign')}</span>
                          </button>

                          <button 
                            onClick={() => handleForceRun(camp.id, camp.targetBrand)}
                            className="w-full py-1.5 px-2 font-semibold hover:bg-primary hover:text-on-primary rounded text-left flex items-center gap-2"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{t('settings.force_run')}</span>
                          </button>
                          
                          <div className="h-px bg-outline-variant/60 my-1"></div>
                          
                          <button 
                            onClick={() => handleDeleteCampaign(camp.id)}
                            className="w-full py-1.5 px-2 font-semibold text-error hover:bg-red-500 hover:text-white rounded text-left flex items-center gap-2"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t('settings.delete_campaign')}</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Configuration Setup card */}
        <div id="new-campaign-creation" className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-5 lg:p-6 flex flex-col gap-5">
          <div className="border-b border-outline-variant/30 pb-4 flex justify-between items-center">
            <div>
              <h3 className="font-mono text-[9px] text-primary uppercase tracking-widest font-bold">{t('settings.configuration')}</h3>
              <h2 className="font-headline text-lg font-bold text-on-surface">
                {editingCampaignId ? t('settings.edit_campaign') : t('settings.new_campaign')}
              </h2>
            </div>
            <Activity className="w-5 h-5 text-primary" />
          </div>

          <div id="form-creation" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Target Brand inputs */}
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] text-on-surface-variant uppercase font-medium">{t('settings.th_target_brand')}</label>
                <input
                  id="input-setup-brand"
                  type="text"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder={t('settings.brand_placeholder')}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] text-on-surface-variant uppercase font-medium">{t('settings.cron_schedule_label')}</label>
                <input
                  id="input-cron-schedule"
                  type="text"
                  value={cronSchedule}
                  onChange={(e) => setCronSchedule(e.target.value)}
                  placeholder="0 2 * * *"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface font-mono focus:border-primary outline-none transition-colors"
                />
              </div>

              {/* Tagging Tagging Area */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="font-mono text-[10px] text-on-surface-variant uppercase font-medium">{t('settings.competitors_enter')}</label>
                <div className="flex flex-wrap gap-1.5 p-1.5 border border-outline-variant rounded-lg bg-surface-container-lowest min-h-[38px] items-center">
                  {competitorTags.map((tag) => (
                    <span 
                      key={tag} 
                      className="bg-primary/10 text-primary text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 border border-primary/20"
                    >
                      <span>{tag}</span>
                      <X 
                        className="w-3 h-3 cursor-pointer text-primary hover:text-error" 
                        onClick={() => handleRemoveCompetitor(tag)} 
                      />
                    </span>
                  ))}
                  
                  <input
                    id="input-append-competitors"
                    type="text"
                    value={newCompetitor}
                    onChange={(e) => setNewCompetitor(e.target.value)}
                    onKeyDown={handleAddCompetitor}
                    placeholder={t('settings.add_brand_placeholder')}
                    className="flex-1 bg-transparent border-none outline-none text-xs px-1 min-w-[70px] text-on-surface py-0.5 focus:ring-0"
                  />
                </div>
              </div>

            </div>

            {/* Prompt templates */}
            <div className="space-y-2">
              <label className="font-mono text-[10px] text-on-surface-variant uppercase font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {t('settings.prompt_templates')}
              </label>
              <div className="flex flex-wrap gap-2">
                {PROMPT_TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => handleApplyTemplate(template.id)}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant/50 text-[10px] font-mono hover:border-primary hover:text-primary transition-colors"
                  >
                    {language === 'zh' ? template.category_zh : template.category}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompts logic text inputs */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] text-on-surface-variant uppercase font-semibold">{t('settings.prompt_script')}</label>
              <textarea
                id="textarea-setup-prompts"
                value={promptsText}
                onChange={(e) => setPromptsText(e.target.value)}
                rows={3}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface-variant font-mono focus:border-primary outline-none transition-colors resize-none"
                placeholder={t('settings.prompt_placeholder')}
              ></textarea>
            </div>
          </div>

          {/* Trigger & Load progress area */}
          <div id="initializer-action-block" className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* Realtime progress bars if deploying */}
            {isInitializing ? (
              <div className="w-full sm:max-w-[320px] space-y-1">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-secondary animate-pulse">{t('settings.initializing')}</span>
                  <span className="font-bold">{initProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-secondary transition-all duration-300" style={{ width: `${initProgress}%` }}></div>
                </div>
              </div>
            ) : (
              <div className="text-[11px] text-on-surface-variant flex items-center gap-1.5 font-mono">
                <X className="w-4 h-4 text-green-400" />
                <span>{t('settings.configured_scrapers')}</span>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button 
                id="btn-save-draft"
                onClick={handleSaveDraft}
                className="px-4 py-2 border border-outline-variant rounded-lg font-medium text-xs text-on-surface hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                {draftSaved ? t('settings.draft_saved') : t('settings.save_draft')}
              </button>

              {editingCampaignId && (
                <button
                  onClick={handleCancelEdit}
                  className="px-4 py-2 border border-outline-variant rounded-lg font-medium text-xs text-on-surface-variant hover:bg-surface-container-highest"
                >
                  {t('settings.cancel_edit')}
                </button>
              )}
              
              <button
                id="btn-initialize-dispatcher"
                onClick={handleLaunchDispatcher}
                disabled={isInitializing}
                className="px-6 py-2 bg-primary text-on-primary font-bold rounded-lg hover:opacity-95 text-xs transition-colors shadow-sm cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isInitializing ? 'animate-spin' : ''}`} />
                <span>{isInitializing ? t('settings.spawning') : editingCampaignId ? t('settings.save_run') : t('settings.initialize')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Resources Selector Panel */}
        <div id="engine-resource-panel" className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-5 lg:p-6 flex flex-col gap-4">
          <div>
            <h3 className="font-mono text-[9px] text-primary uppercase tracking-widest font-bold">{t('settings.resources')}</h3>
            <h2 className="font-headline text-lg font-bold text-on-surface">{t('settings.engine_selection')}</h2>
          </div>

          {/* Checklist selectors list */}
          <div id="engines-switches-list" className="space-y-2">
            {engines.map((eng) => (
              <div 
                key={eng.id}
                onClick={() => handleToggleEngine(eng.id)}
                className={`flex items-center justify-between p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/30 hover:border-primary/40 cursor-pointer transition-colors ${
                  eng.enabled ? 'border-primary/20 bg-primary/2' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-[#10B981]/10 flex items-center justify-center font-bold">
                    <Cpu className={`w-5 h-5 ${eng.id === 'gpt' ? 'text-primary' : (eng.id === 'gemini' ? 'text-tertiary' : 'text-secondary')}`} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-on-surface">{eng.name}</p>
                    <p className="text-[10px] text-on-surface-variant font-mono">{eng.sub}</p>
                  </div>
                </div>

                {/* Classic material toggle styled switches */}
                <label className="relative inline-flex items-center cursor-pointer pointer-events-none">
                  <input 
                    type="checkbox" 
                    checked={eng.enabled}
                    onChange={() => {}} // Controlled manually via parent div handleToggle
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Right Column (Execution History Sidebar Logs Console Panel) */}
      <aside id="execution-logs-history-column" className="w-full lg:w-80 bg-surface-container border-l border-outline-variant/60 flex flex-col overflow-hidden h-full rounded-xl shrink-0">
        <div className="p-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <div>
            <h3 className="font-mono text-[9px] text-primary uppercase tracking-widest font-bold">{t('settings.dispatcher')}</h3>
            <h2 className="font-headline text-md font-bold text-on-surface">{t('settings.execution_logs')}</h2>
          </div>
          <Terminal className="w-4 h-4 text-outline animate-pulse" />
        </div>

        {/* Scrollable logs details feed list */}
        <div id="dispatcher-logs-feed" className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-[11px]">
          {logs.map((log) => {
            const isSuccess = log.status === 'SUCCESS';
            return (
              <div 
                key={log.id} 
                className="p-3 bg-surface-container-lowest border border-outline-variant/40 rounded-lg space-y-2 group hover:border-primary/40 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <span className={`font-bold ${isSuccess ? 'text-secondary' : 'text-error'}`}>{log.model}</span>
                  <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                    isSuccess ? 'bg-secondary/15 text-secondary' : 'bg-red-400/15 text-error border border-error/25'
                  }`}>
                    {isSuccess ? t('common.success') : t('common.failed')}
                  </span>
                </div>
                
                <p className="text-on-surface text-[11px] leading-relaxed font-sans">{log.message}</p>
                
                <div className="flex justify-between items-center text-[10px] text-outline pt-1 border-t border-outline-variant/20">
                  <span>{log.timestamp}</span>
                  <span>{log.latency}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Flush clear logs operations */}
        <div className="p-4 bg-surface-container-low border-t border-outline-variant flex gap-2">
          <button 
            id="btn-flush-logs"
            onClick={() => { setLogs([]); }}
            className="w-full py-1.5 border border-outline-variant text-[11px] font-semibold text-on-surface-variant hover:text-on-surface rounded hover:bg-surface-container-highest transition-colors font-mono cursor-pointer"
          >
            {t('settings.clear_console')}
          </button>
        </div>
      </aside>

    </div>
  );
}
