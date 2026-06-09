/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, 
  Download, 
  MoreHorizontal, 
  TrendingUp, 
  TrendingDown, 
  ChevronRight,
  FolderOpen,
} from 'lucide-react';
import { MetricCard } from '../types';
import { api, CitationPoint, CompetitorPoint, SovTrendPoint } from '../api/client';
import { computeDashboardKpis } from '../api/mappers';
import { useLanguage } from '../LanguageContext';

type ChartKey = 'openai' | 'gemini' | 'deepseek' | 'perplexity';

interface DashboardViewProps {
  brandName: string;
  setBrandName: (name: string) => void;
  campaignId: string | null;
  campaignsLoading?: boolean;
  searchTerm?: string;
  onNavigateToEngines: () => void;
  onManageCampaigns?: () => void;
}

export default function DashboardView({ 
  brandName, 
  setBrandName,
  campaignId,
  campaignsLoading = false,
  searchTerm = '',
  onNavigateToEngines,
  onManageCampaigns,
}: DashboardViewProps) {
  const { t } = useLanguage();
  const [selectedDays, setSelectedDays] = useState(30);
  const [selectedModel, setSelectedModel] = useState('');
  const [sovTrend, setSovTrend] = useState<SovTrendPoint[]>([]);
  const [competitorData, setCompetitorData] = useState<CompetitorPoint[]>([]);
  const [citationData, setCitationData] = useState<CitationPoint[]>([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [kpiData, setKpiData] = useState({
    totalMentions: 0,
    totalQueries: 0,
    mentionRate: 0,
    avgRank: '—',
    sentimentScore: 0,
    citationCoverage: 0,
  });
  
  const dayOptions = useMemo(
    () => [
      { label: t('dashboard.days_7'), value: 7 },
      { label: t('dashboard.days_30'), value: 30 },
      { label: t('dashboard.days_90'), value: 90 },
    ],
    [t],
  );

  const modelOptions = useMemo(
    () => [
      { label: t('dashboard.all_models'), value: '' },
      { label: 'ChatGPT', value: 'openai' },
      { label: 'Gemini', value: 'gemini' },
      { label: 'DeepSeek', value: 'deepseek' },
      { label: 'Perplexity', value: 'perplexity' },
    ],
    [t],
  );

  const selectedRange =
    dayOptions.find((item) => item.value === selectedDays)?.label ?? t('dashboard.days_30');
  
  const [chartHoverIndex, setChartHoverIndex] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [brandPercentages, setBrandPercentages] = useState<Record<string, number>>({
    Anker: 42.8,
    Baseus: 28.4,
    UGREEN: 15.2,
    Belkin: 13.6
  });

  useEffect(() => {
    if (!campaignId) return;

    let cancelled = false;
    setDashboardLoading(true);

    Promise.all([
      api.getSovTrend(campaignId, selectedDays, selectedModel || undefined),
      api.getCompetitors(campaignId, selectedDays, selectedModel || undefined),
      api.getCitations(campaignId, selectedDays, 10),
      api.getResults(campaignId, { size: 500, model: selectedModel || undefined }),
    ])
      .then(([sovRes, competitorRes, citationRes, resultsRes]) => {
        if (cancelled) return;
        setSovTrend(sovRes.trend);
        setCompetitorData(competitorRes.brands);
        setCitationData(citationRes.citations);
        setKpiData(computeDashboardKpis(resultsRes.items));

        const totalMentions = competitorRes.brands.reduce((sum, item) => sum + item.mention_count, 0);
        if (totalMentions > 0) {
          const next: Record<string, number> = {};
          for (const item of competitorRes.brands) {
            next[item.brand] = Number(((item.mention_count / totalMentions) * 100).toFixed(1));
          }
          setBrandPercentages(next);
        }
      })
      .catch((error) => {
        console.error('Dashboard data load failed:', error);
      })
      .finally(() => {
        if (!cancelled) setDashboardLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [campaignId, selectedDays, selectedModel]);

  const noData = t('dashboard.no_data');

  const kpis: MetricCard[] = useMemo(
    () => [
      {
        id: '1',
        title: t('dashboard.metric_total_mentions'),
        value: kpiData.totalQueries > 0 ? String(kpiData.totalMentions) : '—',
        change:
          kpiData.totalQueries > 0
            ? `${kpiData.mentionRate}% ${t('dashboard.rate_label')}`
            : noData,
        trend: kpiData.mentionRate >= 50 ? 'up' : 'neutral',
        progress: kpiData.mentionRate,
      },
      {
        id: '2',
        title: t('dashboard.metric_avg_rank'),
        value: kpiData.avgRank,
        change: kpiData.totalMentions > 0 ? t('dashboard.lower_is_better') : noData,
        trend: 'up',
        progress: kpiData.totalMentions > 0 ? 75 : 0,
      },
      {
        id: '3',
        title: t('dashboard.metric_sentiment'),
        value: kpiData.totalQueries > 0 ? `${kpiData.sentimentScore}` : '—',
        change:
          kpiData.sentimentScore >= 70 ? t('dashboard.positive') : t('dashboard.neutral'),
        trend: 'neutral',
        progress: kpiData.sentimentScore,
      },
      {
        id: '4',
        title: t('dashboard.metric_citation_coverage'),
        value: kpiData.totalQueries > 0 ? `${kpiData.citationCoverage}%` : '—',
        change: kpiData.totalQueries > 0 ? t('dashboard.with_citations') : noData,
        trend: kpiData.citationCoverage >= 40 ? 'up' : 'neutral',
        progress: kpiData.citationCoverage,
      },
    ],
    [t, kpiData, noData],
  );

  const chartPoints = useMemo(() => {
    if (sovTrend.length === 0) return [];

    const byDate = new Map<string, Record<ChartKey, number>>();
    for (const point of sovTrend) {
      const model = point.model_name as ChartKey;
      if (!['openai', 'gemini', 'deepseek', 'perplexity'].includes(model)) continue;
      const current = byDate.get(point.date) ?? { openai: 0, gemini: 0, deepseek: 0, perplexity: 0 };
      current[model] = point.mention_rate;
      byDate.set(point.date, current);
    }

    return [...byDate.entries()].map(([date, values]) => ({
      day: date.slice(5),
      ...values,
    }));
  }, [sovTrend]);

  const getSvgPath = (key: ChartKey) => {
    if (chartPoints.length === 0) return '';
    const divisor = Math.max(chartPoints.length - 1, 1);
    return chartPoints
      .map((pt, i) => {
        const x = i * (1000 / divisor);
        const y = 180 - (pt[key] / 100) * 160;
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  };

  const handleExport = () => {
    if (citationData.length === 0) {
      alert(t('dashboard.export_no_data'));
      return;
    }
    setIsExporting(true);
    const rows = ['domain,count,top_url', ...citationData.map((item) => `${item.domain},${item.count},"${item.urls[0] ?? ''}"`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${brandName}-citations.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setIsExporting(false);
  };

  const filteredCitations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return citationData;
    return citationData.filter((item) => item.domain.toLowerCase().includes(term));
  }, [citationData, searchTerm]);

  const competitorEntries = useMemo(() => {
    if (competitorData.length > 0) {
      return competitorData.map((item) => ({
        name: item.brand,
        value: brandPercentages[item.brand] ?? 0,
        isBrand: item.brand === brandName,
      }));
    }
    return Object.entries(brandPercentages).map(([name, value]) => ({
      name,
      value,
      isBrand: name === brandName || name === 'Anker',
    }));
  }, [competitorData, brandPercentages, brandName]);

  if (!campaignId && !campaignsLoading) {
    return (
      <div className="glass-card p-8 rounded-xl max-w-2xl mx-auto text-center py-20 space-y-4">
        <FolderOpen className="w-12 h-12 text-outline mx-auto" />
        <h3 className="font-headline text-xl font-bold text-on-surface">{t('campaign.no_active_title')}</h3>
        <p className="text-sm text-on-surface-variant max-w-md mx-auto">{t('campaign.no_active_desc')}</p>
        {onManageCampaigns && (
          <button
            type="button"
            onClick={onManageCampaigns}
            className="px-5 py-2.5 bg-primary text-on-primary text-sm font-bold rounded-lg hover:opacity-95"
          >
            {t('campaign.go_settings')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div id="analytics-dashboard-view" className="space-y-6 py-4 w-full">
      
      <section id="dashboard-header-block" className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-[10px] text-primary tracking-widest uppercase font-bold">
              {t('dashboard.brand_label')}: {brandName.toUpperCase()}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-secondary glow-dot"></span>
            <span className="text-[10px] text-secondary font-mono">{t('dashboard.live_sync')}</span>
          </div>
          <h2 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight">
            {brandName} {t('dashboard.monitor_suffix')}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
            {dashboardLoading ? t('dashboard.loading_metrics') : t('dashboard.subtitle_live')}
          </p>
        </div>

        <div className="flex gap-2 shrink-0 flex-wrap">
          <select
            value={selectedDays}
            onChange={(e) => setSelectedDays(Number(e.target.value))}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-outline-variant text-on-surface text-xs font-medium bg-surface-container-low"
          >
            {dayOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-outline-variant text-on-surface text-xs font-medium bg-surface-container-low"
          >
            {modelOptions.map((item) => (
              <option key={item.value || 'all'} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <div className="relative hidden sm:block">
            <button 
              id="btn-date-range"
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-outline-variant text-on-surface text-xs font-medium hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>{selectedRange}</span>
            </button>
          </div>

          <button 
            id="btn-export-reports"
            disabled={isExporting}
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer shadow-sm disabled:opacity-55"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? t('dashboard.export_compiling') : t('dashboard.export_report')}</span>
          </button>
        </div>
      </section>

      <section id="kpi-grid-container" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((card) => {
          const isUp = card.id === '1' || card.id === '4';
          const isRank = card.id === '2';

          return (
            <div 
              key={card.id} 
              id={`kpi-card-${card.id}`}
              className={`glass-card p-4 rounded-xl relative overflow-hidden transition-all duration-300 hover:border-primary/50 group ${
                card.id === '3' ? 'border-l-4 border-l-tertiary' : ''
              }`}
            >
              <p className="font-mono text-[10px] text-on-surface-variant mb-2 uppercase tracking-wide font-medium">{card.title}</p>
              
              <div className="flex items-baseline justify-between">
                <span className="font-headline text-2xl font-extrabold text-on-surface tracking-tight">{card.value}</span>
                
                <span className={`text-xs font-mono font-semibold flex items-center gap-0.5 ${
                  isRank ? 'text-primary' : (isUp ? 'text-secondary' : 'text-on-surface')
                }`}>
                  {isUp && card.trend === 'up' && <TrendingUp className="w-3.5 h-3.5 text-secondary" />}
                  {isRank && <TrendingDown className="w-3.5 h-3.5 text-primary" />}
                  <span>{card.change}</span>
                </span>
              </div>

              {card.id !== '3' ? (
                <div className="mt-4 h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${
                      card.id === '1' ? 'bg-primary' : (card.id === '2' ? 'bg-secondary' : 'bg-tertiary')
                    }`}
                    style={{ width: `${card.progress}%` }}
                  ></div>
                </div>
              ) : (
                <div className="mt-4 flex gap-1">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <div 
                      key={step} 
                      className={`h-1 flex-1 rounded-full ${
                        step <= 4 ? 'bg-primary shadow-[0_0_4px_rgba(177,197,255,0.4)]' : 'bg-surface-container-highest'
                      }`}
                    ></div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section id="interactive-charts-block" className="glass-card p-5 lg:p-6 rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="font-headline text-lg font-bold text-on-surface">
              {selectedDays}-{t('dashboard.sov_trend_title')}
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
              {t('dashboard.sov_trend_subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary status-glow"></span>
              <span className="font-mono text-[10px] text-on-surface-variant">ChatGPT-4o</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary glow-amber"></span>
              <span className="font-mono text-[10px] text-on-surface-variant">Gemini 1.5</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary glow-purple"></span>
              <span className="font-mono text-[10px] text-on-surface-variant">DeepSeek</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#20b2aa]"></span>
              <span className="font-mono text-[10px] text-on-surface-variant">Perplexity</span>
            </div>
          </div>
        </div>

        {chartPoints.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-on-surface-variant">
            {t('dashboard.no_trend_data')}
          </div>
        ) : (
        <div 
          id="svg-chart-interactive-stage"
          className="relative h-64 w-full"
          onMouseLeave={() => setChartHoverIndex(null)}
        >
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0">
            {[20, 60, 100, 140, 180].map((y, idx) => (
              <div 
                key={idx} 
                className="w-full border-t border-outline-variant/30 border-dashed relative"
                style={{ top: `${y}px` }}
              ></div>
            ))}
          </div>

          <svg className="w-full h-full overflow-visible relative z-10" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <path d={getSvgPath('openai')} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" />
            <path d={getSvgPath('gemini')} fill="none" stroke="var(--color-secondary)" strokeWidth="2.5" />
            <path d={getSvgPath('deepseek')} fill="none" stroke="var(--color-tertiary)" strokeWidth="2.5" />
            <path d={getSvgPath('perplexity')} fill="none" stroke="#20b2aa" strokeWidth="2.5" />

            {chartHoverIndex !== null && chartPoints.length > 1 && (
              <line 
                x1={chartHoverIndex * (1000 / Math.max(chartPoints.length - 1, 1))} 
                y1="10" 
                x2={chartHoverIndex * (1000 / Math.max(chartPoints.length - 1, 1))} 
                y2="190" 
                stroke="rgba(15, 23, 42, 0.15)" 
                strokeDasharray="3,3" 
                strokeWidth="1.5"
              />
            )}

            {chartPoints.map((pt, i) => {
              const divisor = Math.max(chartPoints.length - 1, 1);
              const x = i * (1000 / divisor);

              return (
                <g key={i} className="cursor-pointer">
                  <rect 
                    x={x - 20} 
                    y="0" 
                    width="40" 
                    height="200" 
                    fill="transparent" 
                    onMouseEnter={() => setChartHoverIndex(i)}
                  />

                  {chartHoverIndex === i && (
                    <>
                      <circle cx={x} cy={180 - (pt.openai / 100) * 160} r="5" fill="var(--color-primary)" stroke="#ffffff" strokeWidth="2" />
                      <circle cx={x} cy={180 - (pt.gemini / 100) * 160} r="5" fill="var(--color-secondary)" stroke="#ffffff" strokeWidth="2" />
                      <circle cx={x} cy={180 - (pt.deepseek / 100) * 160} r="5" fill="var(--color-tertiary)" stroke="#ffffff" strokeWidth="2" />
                      <circle cx={x} cy={180 - (pt.perplexity / 100) * 160} r="5" fill="#20b2aa" stroke="#ffffff" strokeWidth="2" />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="absolute -left-10 top-0 h-full flex flex-col justify-between text-[9px] text-outline font-mono pointer-events-none z-10 pb-4">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>25%</span>
            <span>0%</span>
          </div>

          {chartHoverIndex !== null && (
            <div 
              className="absolute z-30 bg-surface-container-high border border-outline-variant p-3 rounded-lg shadow-xl text-[11px] font-mono w-[180px] pointer-events-none"
              style={{
                left: `${Math.min(78, Math.max(2, (chartHoverIndex * 10) - 8))}%`,
                top: '10%'
              }}
            >
              <div className="border-b border-outline-variant/60 pb-1.5 mb-2 flex items-center justify-between">
                <span className="font-bold text-on-surface uppercase">
                  {chartPoints[chartHoverIndex].day} {t('dashboard.tooltip_metrics')}
                </span>
                <span className="text-[10px] text-primary font-semibold">{t('dashboard.active_sync')}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-center text-primary">
                  <span>● ChatGPT:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].openai}%</span>
                </div>
                <div className="flex justify-between items-center text-secondary">
                  <span>● Gemini:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].gemini}%</span>
                </div>
                <div className="flex justify-between items-center text-tertiary">
                  <span>● DeepSeek:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].deepseek}%</span>
                </div>
                <div className="flex justify-between items-center text-[#20b2aa]">
                  <span>● Perplexity:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].perplexity}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
        )}
      </section>

      <section id="leaderboard-bottom-row" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        <div id="box-competitor-share" className="glass-card p-5 lg:p-6 rounded-xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-headline text-lg font-bold text-on-surface">{t('dashboard.competitor_share')}</h3>
              <p className="text-xs text-on-surface-variant mt-0.5">{t('dashboard.competitor_share_sub')}</p>
            </div>
            <button className="p-1 px-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded cursor-pointer">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {competitorEntries.map((entry) => (
              <div key={entry.name} className="space-y-2">
                <div className="flex justify-between text-xs items-center">
                  <span className={`font-semibold ${entry.isBrand ? 'text-primary' : 'text-on-surface-variant'}`}>
                    {entry.name}{entry.isBrand ? ` ${t('dashboard.your_brand')}` : ''}
                  </span>
                  <span className="font-mono text-on-surface font-bold">{entry.value.toFixed(1)}%</span>
                </div>
                <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${entry.isBrand ? 'bg-primary' : 'bg-outline'}`}
                    style={{ width: `${Math.min(100, entry.value)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div id="box-citations-leaderboard" className="glass-card p-5 lg:p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-headline text-lg font-bold text-on-surface">{t('dashboard.citation_leaderboard')}</h3>
              <p className="text-xs text-on-surface-variant mt-0.5">{t('dashboard.citation_leaderboard_sub')}</p>
            </div>
            
            <button 
              id="top-viewall-citations"
              onClick={onNavigateToEngines}
              className="text-primary text-[10px] font-bold font-mono tracking-wider hover:underline flex items-center gap-0.5"
            >
              <span>{t('dashboard.view_timeline')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div id="citations-list" className="space-y-2.5">
            {(filteredCitations.length > 0 ? filteredCitations : citationData.length > 0 ? [] : [
              { domain: 'theverge.com', count: 0, urls: [] },
            ]).slice(0, 4).map((media, index) => (
              <div 
                key={media.domain} 
                className="p-3 flex items-center justify-between rounded bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/40 group cursor-pointer transition-all duration-150"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center font-bold text-xs text-on-surface-variant font-mono">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors flex items-center gap-1.5">
                      <span>{media.domain}</span>
                    </h4>
                    <p className="text-[10px] text-on-surface-variant">{t('dashboard.citation_source')}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-on-surface">{media.count}</p>
                  <span className="text-[9px] font-semibold font-mono text-secondary">
                    {media.count > 0 ? t('dashboard.cited') : noData}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
}
