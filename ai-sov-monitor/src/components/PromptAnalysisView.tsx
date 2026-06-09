/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download,
  RefreshCw,
  Link as LinkIcon,
  ExternalLink,
  ChevronRight,
  Smile,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Cpu,
  Loader2,
} from 'lucide-react';
import { PromptAnalysis } from '../types';
import { api } from '../api/client';
import { buildPromptAnalysis, groupResultsByPrompt } from '../api/mappers';
import { useLanguage } from '../LanguageContext';

interface PromptAnalysisViewProps {
  brandName: string;
  campaignId: string | null;
  campaignPrompts?: string[];
  initialPrompt?: string;
  searchTerm?: string;
}

export default function PromptAnalysisView({
  brandName,
  campaignId,
  campaignPrompts = [],
  initialPrompt,
  searchTerm = '',
}: PromptAnalysisViewProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptAnalyses, setPromptAnalyses] = useState<PromptAnalysis[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<string>(initialPrompt ?? '');
  const [sortOrder, setSortOrder] = useState<'chronological' | 'rank'>('chronological');
  const [selectedEngineFilter, setSelectedEngineFilter] = useState('');
  const [expandedResponseIds, setExpandedResponseIds] = useState<Record<string, boolean>>({});
  const [isExporting, setIsExporting] = useState(false);

  const modelFilters = useMemo(
    () => [
      { label: t('engines.all_models'), value: '' },
      { label: 'GPT-4o-mini', value: 'openai' },
      { label: 'Gemini 1.5 Flash', value: 'gemini' },
      { label: 'DeepSeek V3', value: 'deepseek' },
      { label: 'Perplexity Sonar', value: 'perplexity' },
    ],
    [t],
  );

  const loadResults = useCallback(async () => {
    if (!campaignId) {
      setPromptAnalyses([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { items } = await api.getResults(campaignId, { size: 500 });
      const grouped = groupResultsByPrompt(items);
      const analyses = [...grouped.entries()].map(([prompt, rows]) =>
        buildPromptAnalysis(prompt, rows),
      );

      setPromptAnalyses(analyses);

      setSelectedPrompt((current) => {
        if (current && grouped.has(current)) return current;
        if (initialPrompt && grouped.has(initialPrompt)) return initialPrompt;
        if (campaignPrompts.length > 0) {
          const firstWithData = campaignPrompts.find((p) => grouped.has(p));
          if (firstWithData) return firstWithData;
        }
        return analyses[0]?.prompt ?? '';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('engines.load_failed'));
    } finally {
      setLoading(false);
    }
  }, [campaignId, initialPrompt, campaignPrompts, t]);

  useEffect(() => {
    void loadResults();
  }, [loadResults]);

  const activePromptData = useMemo(() => {
    return promptAnalyses.find((item) => item.prompt === selectedPrompt) ?? null;
  }, [promptAnalyses, selectedPrompt]);

  const handleRunScan = async () => {
    if (!campaignId || running) return;

    setRunning(true);
    setError(null);

    try {
      await api.runCampaign(campaignId);
      await loadResults();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('engines.scan_failed'));
    } finally {
      setRunning(false);
    }
  };

  const handleExport = async () => {
    if (!campaignId) return;

    setIsExporting(true);
    try {
      await api.exportResultsCsv(campaignId, 30);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const toggleExpandResponse = (id: string) => {
    setExpandedResponseIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredResponses = (activePromptData?.responses ?? [])
    .filter((resp) => {
      if (!selectedEngineFilter) return true;
      const filterLabel =
        modelFilters.find((item) => item.value === selectedEngineFilter)?.label ?? '';
      return resp.engine.toLowerCase().includes(filterLabel.toLowerCase().split(' ')[0]);
    })
    .sort((a, b) => {
      if (sortOrder === 'rank') {
        return (a.rank ?? 99) - (b.rank ?? 99);
      }
      return 0;
    });

  const allPromptOptions = useMemo(() => {
    const fromData = promptAnalyses.map((item) => item.prompt);
    const merged = new Set([...campaignPrompts, ...fromData]);
    const term = searchTerm.trim().toLowerCase();
    return [...merged].filter((prompt) => !term || prompt.toLowerCase().includes(term));
  }, [campaignPrompts, promptAnalyses, searchTerm]);

  if (!campaignId) {
    return (
      <div className="glass-card p-8 rounded-xl max-w-3xl mx-auto text-center py-16 space-y-3">
        <Cpu className="w-10 h-10 text-outline mx-auto" />
        <h3 className="font-headline text-xl font-bold text-on-surface">{t('engines.no_campaign_title')}</h3>
        <p className="text-xs text-on-surface-variant">{t('engines.no_campaign_desc')}</p>
      </div>
    );
  }

  return (
    <div id="engines-feed-container" className="space-y-6 py-4 w-full">
      <section id="breadcrumb-and-actions" className="space-y-4">
        <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-mono">
          <span>{t('engines.breadcrumb_engines')}</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span>{t('engines.breadcrumb_analysis')}</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span className="text-on-surface font-semibold bg-surface-container px-1.5 py-0.5 border border-outline-variant/30 rounded">
            {brandName}
          </span>
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 max-w-3xl">
            <h2 className="font-headline text-2xl lg:text-3xl font-extrabold text-on-surface tracking-tight leading-tight">
              {activePromptData
                ? `${t('engines.prompt_prefix')}: ${activePromptData.prompt}`
                : t('engines.timeline_title')}
            </h2>
            <p className="text-xs text-on-surface-variant flex items-center gap-2">
              {loading ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> {t('engines.loading_api')}
                </span>
              ) : (
                <>
                  <span>
                    {promptAnalyses.length} {t('engines.prompts_unit')},{' '}
                    {activePromptData?.responses.length ?? 0} {t('engines.responses_unit')}
                  </span>
                  {activePromptData && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-outline"></span>
                      <span>
                        {t('engines.last_sync_prefix')}: {activePromptData.lastSync}
                      </span>
                    </>
                  )}
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-export-prmt"
              onClick={handleExport}
              disabled={isExporting || !campaignId}
              className="px-4 py-2 bg-surface-container-high border border-outline-variant rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-surface-container-highest transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? t('engines.exporting') : t('engines.export_csv')}</span>
            </button>
            <button
              id="btn-rerun-prmt"
              onClick={() => void handleRunScan()}
              disabled={running || loading}
              className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5 hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
              <span>{running ? t('engines.running_scan') : t('engines.rerun_campaign')}</span>
            </button>
          </div>
        </div>

        {allPromptOptions.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {allPromptOptions.map((prompt) => {
              const analysis = promptAnalyses.find((item) => item.prompt === prompt);
              const hasData = Boolean(analysis);
              return (
                <button
                  key={prompt}
                  onClick={() => setSelectedPrompt(prompt)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-colors ${
                    selectedPrompt === prompt
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/50 hover:border-primary/40'
                  }`}
                >
                  {prompt.slice(0, 48)}
                  {prompt.length > 48 ? '...' : ''}
                  {hasData ? ` (${analysis!.sovScore}%)` : ` ${t('engines.pending')}`}
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div className="text-xs text-error bg-error/10 border border-error/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
      </section>

      {loading && !activePromptData ? (
        <div className="flex items-center justify-center py-16 text-on-surface-variant text-sm gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>{t('engines.loading_responses')}</span>
        </div>
      ) : !activePromptData ? (
        <div className="glass-card p-8 rounded-xl max-w-3xl mx-auto text-center py-16 space-y-3">
          <EyeOff className="w-10 h-10 text-outline mx-auto" />
          <h3 className="font-headline text-xl font-bold text-on-surface">{t('engines.no_results_title')}</h3>
          <p className="text-xs text-on-surface-variant">{t('engines.no_results_desc')}</p>
          <button
            onClick={() => void handleRunScan()}
            disabled={running}
            className="px-4 py-2 bg-primary text-on-primary text-xs font-bold rounded-lg"
          >
            {t('engines.run_first_scan')}
          </button>
        </div>
      ) : (
        <>
          <section id="prompt-telemetry-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl">
              <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">
                {t('engines.lbl_sov')}
              </p>
              <p className="font-headline text-2xl font-bold text-primary">{activePromptData.sovScore}%</p>
            </div>
            <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl">
              <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">
                {t('engines.lbl_avg_rank')}
              </p>
              <p className="font-headline text-2xl font-bold text-on-surface">{activePromptData.avgRank}</p>
            </div>
            <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl">
              <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">
                {t('engines.lbl_mentions')}
              </p>
              <p className="font-headline text-2xl font-bold text-on-surface">
                {activePromptData.mentionsCount}
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl">
              <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">
                {t('engines.lbl_sentiment')}
              </p>
              <p className="font-headline text-2xl font-bold text-secondary">
                {activePromptData.sentimentScore}
              </p>
            </div>
          </section>

          <section
            id="responses-timeline-filter-deck"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4"
          >
            <div className="flex items-center gap-4 flex-wrap">
              <h3 className="font-headline text-md font-bold text-on-surface">{t('engines.dispatcher_responses')}</h3>
              <div className="flex bg-surface-container rounded-lg p-1 border border-outline-variant text-[10px] font-mono tracking-wider uppercase font-bold">
                <button
                  onClick={() => setSortOrder('chronological')}
                  className={`px-3 py-1 rounded ${sortOrder === 'chronological' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
                >
                  {t('engines.sort_chronological')}
                </button>
                <button
                  onClick={() => setSortOrder('rank')}
                  className={`px-3 py-1 rounded ${sortOrder === 'rank' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
                >
                  {t('engines.sort_by_rank')}
                </button>
              </div>
            </div>

            <select
              value={selectedEngineFilter}
              onChange={(e) => setSelectedEngineFilter(e.target.value)}
              className="bg-surface-container-low border border-outline-variant/60 rounded-lg px-2.5 py-1 text-xs text-on-surface focus:border-primary outline-none"
            >
              {modelFilters.map((item) => (
                <option key={item.label} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </section>

          <section
            id="chronological-timeline"
            className="space-y-6 relative before:absolute before:left-8 before:top-0 before:bottom-0 before:w-px before:bg-outline-variant/30"
          >
            {filteredResponses.length === 0 ? (
              <div className="p-8 text-center bg-surface-container-low border border-outline-variant rounded-xl max-w-xl mx-auto">
                <EyeOff className="w-8 h-8 text-outline mx-auto mb-2" />
                <p className="text-xs text-on-surface-variant">{t('engines.no_filter_match')}</p>
              </div>
            ) : (
              filteredResponses.map((response) => {
                const isMentioned = response.mentioned;
                const isExpanded = expandedResponseIds[response.id] ?? false;

                return (
                  <div key={response.id} className="relative pl-12 sm:pl-16">
                    <div
                      className={`absolute left-7 top-6 w-3 h-3 rounded-full border-2 border-[#000000] z-20 ${
                        isMentioned ? 'bg-primary status-glow' : 'bg-outline-variant'
                      }`}
                    ></div>

                    <div
                      className={`bg-surface-container border border-outline-variant/65 rounded-xl overflow-hidden ${
                        !isMentioned ? 'opacity-90 grayscale-[0.3]' : ''
                      }`}
                    >
                      <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/20 bg-surface-container-low/60">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span
                            className="px-2.5 py-1 rounded flex items-center gap-1 font-bold text-xs border"
                            style={{
                              backgroundColor: `${response.engineColor}15`,
                              borderColor: `${response.engineColor}30`,
                              color: response.engineColor,
                            }}
                          >
                            <Cpu className="w-3.5 h-3.5" />
                            <span>{response.engine}</span>
                          </span>
                          <span
                            className={`font-mono text-[9px] font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                              isMentioned
                                ? 'bg-secondary-container/10 border-secondary/25 text-secondary'
                                : 'bg-outline-variant/10 border-outline-variant/25 text-outline'
                            }`}
                          >
                            {isMentioned ? t('engines.lbl_mentioned') : t('engines.lbl_not_mentioned')}
                          </span>
                          {response.rank && (
                            <span className="text-xs font-semibold font-mono bg-surface-container px-2 py-0.5 border border-outline-variant/30 rounded">
                              {t('engines.rank_prefix')} #{response.rank}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px] text-outline">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 bg-surface-container-high">
                            <Smile className="w-3.5 h-3.5" />
                            {response.sentiment}
                          </span>
                          <span>{response.latency}</span>
                        </div>
                      </div>

                      {!isMentioned ? (
                        <div className="p-6 flex flex-col items-center py-8 text-center">
                          <EyeOff className="w-8 h-8 text-outline mb-2" />
                          <p className="text-xs text-on-surface-variant">
                            {response.engine} {t('engines.not_mention_body')} {brandName}.
                          </p>
                          <button
                            onClick={() => toggleExpandResponse(response.id)}
                            className="mt-4 text-primary text-xs font-bold hover:underline flex items-center gap-0.5"
                          >
                            {isExpanded ? t('engines.hide_response') : t('engines.view_response')}
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                          {isExpanded && (
                            <div className="w-full max-w-xl text-left bg-surface-container-lowest border border-outline-variant/40 p-3 rounded-lg font-mono text-outline text-[11px] mt-4 whitespace-pre-wrap">
                              {response.rawResponse}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="space-y-4">
                            <div>
                              <p className="font-mono text-[9px] text-on-surface-variant mb-1.5 uppercase font-semibold">
                                {t('engines.top_citations')}
                              </p>
                              <div className="space-y-1.5">
                                {response.citations.length === 0 ? (
                                  <p className="text-xs text-outline">{t('engines.lbl_no_citation')}</p>
                                ) : (
                                  response.citations.map((cit, cIdx) => (
                                    <div
                                      key={cIdx}
                                      onClick={() => window.open(cit.url, '_blank')}
                                      className="flex items-center gap-2 p-2 bg-surface-container-lowest rounded border border-outline-variant/30 cursor-pointer hover:bg-surface-container-high"
                                    >
                                      <LinkIcon className="w-3.5 h-3.5 text-primary shrink-0" />
                                      <span className="text-xs truncate font-mono">{cit.url}</span>
                                      <ExternalLink className="w-3 h-3 ml-auto shrink-0" />
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                            {response.extractionMeta.length > 0 && (
                              <div>
                                <p className="font-mono text-[9px] text-on-surface-variant mb-1.5 uppercase font-semibold">
                                  {t('engines.extraction_meta')}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {response.extractionMeta.map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-2.5 py-0.5 bg-surface-container-high rounded-full text-[10px] font-mono border border-outline-variant/30"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-mono text-[9px] text-on-surface-variant mb-1.5 uppercase font-semibold">
                              {t('engines.lbl_raw_response')}
                            </p>
                            <div
                              className={`bg-surface-container-lowest border border-outline-variant/50 p-3.5 rounded-lg font-mono text-outline text-[11px] whitespace-pre-wrap overflow-hidden ${
                                isExpanded ? '' : 'max-h-32'
                              }`}
                            >
                              {response.rawResponse}
                            </div>
                            <button
                              onClick={() => toggleExpandResponse(response.id)}
                              className="mt-2 text-primary text-[10px] font-bold flex items-center gap-1"
                            >
                              {isExpanded ? t('engines.collapse') : t('engines.expand_response')}
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </>
      )}
    </div>
  );
}
