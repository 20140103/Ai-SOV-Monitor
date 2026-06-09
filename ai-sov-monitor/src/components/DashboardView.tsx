/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, 
  Download, 
  MoreHorizontal, 
  TrendingUp, 
  TrendingDown, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import { MetricCard } from '../types';

interface DashboardViewProps {
  brandName: string;
  setBrandName: (name: string) => void;
  onNavigateToEngines: () => void;
}

export default function DashboardView({ 
  brandName, 
  setBrandName,
  onNavigateToEngines
}: DashboardViewProps) {
  const [selectedRange, setSelectedRange] = useState('Last 30 Days');
  
  // Hover control states for precision chart tracking
  const [chartHoverIndex, setChartHoverIndex] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Brand share control to make it dynamic
  const [brandPercentages, setBrandPercentages] = useState({
    Anker: 42.8,
    Baseus: 28.4,
    UGREEN: 15.2,
    Belkin: 13.6
  });

  const kpis: MetricCard[] = [
    { id: '1', title: 'Total Mentions', value: '142.5k', change: '+12.4%', trend: 'up', progress: 75 },
    { id: '2', title: 'Avg. Rank', value: '#2.4', change: '-0.3', trend: 'up', progress: 85 }, // lower rank is better
    { id: '3', title: 'Sentiment Score', value: '82%', change: 'Positive', trend: 'neutral', progress: 80 },
    { id: '4', title: 'Citation Coverage', value: '64.1%', change: 'Global', trend: 'up', progress: 64 },
  ];

  // Raw mock timeline datasets across ChatGPT, Gemini, and Perplexity for local SVG compilation
  const chartPoints = [
    { day: 'Day 3', chatgpt: 40, gemini: 25, perplexity: 15 },
    { day: 'Day 6', chatgpt: 48, gemini: 20, perplexity: 18 },
    { day: 'Day 9', chatgpt: 35, gemini: 30, perplexity: 12 },
    { day: 'Day 12', chatgpt: 50, gemini: 28, perplexity: 22 },
    { day: 'Day 15', chatgpt: 45, gemini: 38, perplexity: 14 },
    { day: 'Day 18', chatgpt: 68, gemini: 15, perplexity: 21 },
    { day: 'Day 21', chatgpt: 32, gemini: 42, perplexity: 10 },
    { day: 'Day 24', chatgpt: 75, gemini: 28, perplexity: 19 },
    { day: 'Day 27', chatgpt: 40, gemini: 55, perplexity: 12 },
    { day: 'Day 30', chatgpt: 85, gemini: 18, perplexity: 26 },
  ];

  // Compute standard SVG lines matching exact box proportions (1000px width x 200px height)
  const getSvgPath = (key: 'chatgpt' | 'gemini' | 'perplexity') => {
    const pointsStr = chartPoints.map((pt, i) => {
      const x = i * (1000 / (chartPoints.length - 1));
      // Inverse pct to correspond to grid (0% is at y=180, 100% is at y=20)
      const y = 180 - (pt[key] / 100) * 160;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return pointsStr;
  };

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Report exported successfully to CSV archive format!');
    }, 1500);
  };

  const adjustShare = (brand: 'Anker' | 'Baseus' | 'UGREEN' | 'Belkin', amount: number) => {
    setBrandPercentages(prev => {
      const copy = { ...prev };
      const current = copy[brand];
      const next = Math.max(0, Math.min(100, Number((current + amount).toFixed(1))));
      
      const diff = next - current;
      copy[brand] = next;

      // Classically distribute difference symmetrically to remaining brands to preserve sum total ~100%
      const otherKeys = (Object.keys(copy) as Array<typeof brand>).filter(k => k !== brand);
      const totalOthers = otherKeys.reduce((acc, k) => acc + copy[k], 0);

      if (totalOthers > 0) {
        otherKeys.forEach(k => {
          const ratio = copy[k] / totalOthers;
          copy[k] = Math.max(0, Number((copy[k] - diff * ratio).toFixed(1)));
        });
      } else {
        // Fallback uniform distribute
        otherKeys.forEach(k => {
          copy[k] = Math.max(0, Number((copy[k] - diff / 3).toFixed(1)));
        });
      }

      return copy;
    });
  };

  return (
    <div id="analytics-dashboard-view" className="space-y-6 py-4 w-full">
      
      {/* Dashboard Top Header */}
      <section id="dashboard-header-block" className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-[10px] text-primary tracking-widest uppercase font-bold">BRAND: {brandName.toUpperCase()}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-secondary glow-dot"></span>
            <span className="text-[10px] text-secondary font-mono">Live Sync</span>
          </div>
          <h2 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight">Project Alpha</h2>
          <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">Real-time Share of Voice across LLM Query Engines.</p>
        </div>

        {/* Action controllers */}
        <div className="flex gap-2 shrink-0">
          <div className="relative">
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
            <span>{isExporting ? 'Compiling...' : 'Export Report'}</span>
          </button>
        </div>
      </section>

      {/* KPI scorecard grid modules */}
      <section id="kpi-grid-container" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((card) => {
          const isUp = card.id === '1' || card.id === '4';
          const isNeutral = card.id === '3';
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
                
                {/* Score change pill */}
                <span className={`text-xs font-mono font-semibold flex items-center gap-0.5 ${
                  isRank ? 'text-primary' : (isUp ? 'text-secondary' : 'text-on-surface')
                }`}>
                  {isUp && card.trend === 'up' && <TrendingUp className="w-3.5 h-3.5 text-secondary" />}
                  {isRank && <TrendingDown className="w-3.5 h-3.5 text-primary" />}
                  <span>{card.change}</span>
                </span>
              </div>

              {/* Multi-tier status progress meter */}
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

      {/* Main interactive SVG graph pane */}
      <section id="interactive-charts-block" className="glass-card p-5 lg:p-6 rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="font-headline text-lg font-bold text-on-surface">30-Day SOV Trend</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">Comparative visibility percentages across major LLMs</p>
          </div>

          {/* Color Graph Legends */}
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
              <span className="font-mono text-[10px] text-on-surface-variant">Perplexity</span>
            </div>
          </div>
        </div>

        {/* SVG visual coordinates container */}
        <div 
          id="svg-chart-interactive-stage"
          className="relative h-64 w-full"
          onMouseLeave={() => setChartHoverIndex(null)}
        >
          {/* Background Grid Lines rendering */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0">
            {[20, 60, 100, 140, 180].map((y, idx) => (
              <div 
                key={idx} 
                className="w-full border-t border-outline-variant/30 border-dashed relative"
                style={{ top: `${y}px` }}
              ></div>
            ))}
          </div>

          {/* Graph Core vectors path */}
          <svg className="w-full h-full overflow-visible relative z-10" viewBox="0 0 1000 200" preserveAspectRatio="none">
            {/* ChatGPT Line SVG */}
            <path 
              d={getSvgPath('chatgpt')} 
              fill="none" 
              stroke="var(--color-primary)" 
              strokeWidth="2.5" 
              className="drop-shadow-[0_0_8px_rgba(177,197,255,0.3)] transition-all duration-500" 
            />
            {/* Gemini Line SVG */}
            <path 
              d={getSvgPath('gemini')} 
              fill="none" 
              stroke="var(--color-secondary)" 
              strokeWidth="2.5" 
              className="drop-shadow-[0_0_8px_rgba(255,183,135,0.3)] transition-all duration-500" 
            />
            {/* Perplexity Line SVG */}
            <path 
              d={getSvgPath('perplexity')} 
              fill="none" 
              stroke="var(--color-tertiary)" 
              strokeWidth="2.5" 
              className="drop-shadow-[0_0_8px_rgba(221,183,255,0.3)] transition-all duration-500" 
            />

            {/* Vertical hover crosshair node */}
            {chartHoverIndex !== null && (
              <line 
                x1={chartHoverIndex * (1000 / (chartPoints.length - 1))} 
                y1="10" 
                x2={chartHoverIndex * (1000 / (chartPoints.length - 1))} 
                y2="190" 
                stroke="rgba(15, 23, 42, 0.15)" 
                strokeDasharray="3,3" 
                strokeWidth="1.5"
              />
            )}

            {/* Render interact data scatter nodes */}
            {chartPoints.map((pt, i) => {
              const x = i * (1000 / (chartPoints.length - 1));
              const cyC = 180 - (pt.chatgpt / 100) * 160;
              const cyG = 180 - (pt.gemini / 100) * 160;
              const cyP = 180 - (pt.perplexity / 100) * 160;

              return (
                <g key={i} className="cursor-pointer">
                  {/* Invisible broad column for hover capture efficiency */}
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
                      <circle cx={x} cy={cyC} r="5" fill="var(--color-primary)" stroke="#ffffff" strokeWidth="2" />
                      <circle cx={x} cy={cyG} r="5" fill="var(--color-secondary)" stroke="#ffffff" strokeWidth="2" />
                      <circle cx={x} cy={cyP} r="5" fill="var(--color-tertiary)" stroke="#ffffff" strokeWidth="2" />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Left Y Axis Labels */}
          <div className="absolute -left-10 top-0 h-full flex flex-col justify-between text-[9px] text-outline font-mono pointer-events-none z-10 pb-4">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>25%</span>
            <span>0%</span>
          </div>

          {/* Customized Float Interactive Tooltip Box */}
          {chartHoverIndex !== null && (
            <div 
              className="absolute z-30 bg-surface-container-high border border-outline-variant p-3 rounded-lg shadow-xl text-[11px] font-mono w-[180px] pointer-events-none"
              style={{
                left: `${Math.min(78, Math.max(2, (chartHoverIndex * 10) - 8))}%`,
                top: '10%'
              }}
            >
              <div className="border-b border-outline-variant/60 pb-1.5 mb-2 flex items-center justify-between">
                <span className="font-bold text-on-surface uppercase">{chartPoints[chartHoverIndex].day} Metrics</span>
                <span className="text-[10px] text-primary font-semibold">Active Sync</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-center text-primary">
                  <span>● ChatGPT-4o:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].chatgpt}%</span>
                </div>
                <div className="flex justify-between items-center text-secondary">
                  <span>● Gemini 1.5:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].gemini}%</span>
                </div>
                <div className="flex justify-between items-center text-tertiary">
                  <span>● Perplexity:</span>
                  <span className="font-bold">{chartPoints[chartHoverIndex].perplexity}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Competitors & Citations Bottom Grid row */}
      <section id="leaderboard-bottom-row" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Left Side: Competitor Share adjusts */}
        <div id="box-competitor-share" className="glass-card p-5 lg:p-6 rounded-xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-headline text-lg font-bold text-on-surface">Competitor Share</h3>
              <p className="text-xs text-on-surface-variant mt-0.5">Control simulation percentages dynamic values below</p>
            </div>
            <button className="p-1 px-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded cursor-pointer">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Anker Brand (Your brand) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs items-center">
                <span className="font-semibold text-primary">{brandName} (Your Brand)</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => adjustShare('Anker', -2)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-primary hover:text-on-primary rounded font-bold transition-all">-2%</button>
                  <span className="font-mono text-on-surface font-bold">{brandPercentages.Anker.toFixed(1)}%</span>
                  <button onClick={() => adjustShare('Anker', 2)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-primary hover:text-on-primary rounded font-bold transition-all">+2%</button>
                </div>
              </div>
              <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-300" 
                  style={{ width: `${brandPercentages.Anker}%` }}
                ></div>
              </div>
            </div>

            {/* Baseus Brand */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs items-center">
                <span className="font-semibold text-on-surface-variant">Baseus</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => adjustShare('Baseus', -2)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-outline hover:text-on-surface rounded font-bold transition-all">-2%</button>
                  <span className="font-mono text-on-surface-variant">{brandPercentages.Baseus.toFixed(1)}%</span>
                  <button onClick={() => adjustShare('Baseus', 2)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-outline hover:text-on-surface rounded font-bold transition-all">+2%</button>
                </div>
              </div>
              <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div 
                  className="h-full bg-outline rounded-full transition-all duration-300" 
                  style={{ width: `${brandPercentages.Baseus}%` }}
                ></div>
              </div>
            </div>

            {/* UGREEN Brand */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs items-center">
                <span className="font-semibold text-on-surface-variant">UGREEN</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => adjustShare('UGREEN', -2)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-outline-variant hover:text-on-surface rounded font-bold transition-all">-2%</button>
                  <span className="font-mono text-on-surface-variant">{brandPercentages.UGREEN.toFixed(1)}%</span>
                  <button onClick={() => adjustShare('UGREEN', 2)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-outline-variant hover:text-on-surface rounded font-bold transition-all">+2%</button>
                </div>
              </div>
              <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div 
                  className="h-full bg-outline-variant rounded-full transition-all duration-300" 
                  style={{ width: `${brandPercentages.UGREEN}%` }}
                ></div>
              </div>
            </div>

            {/* Belkin Brand */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs items-center">
                <span className="font-semibold text-on-surface-variant">Belkin</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => adjustShare('Belkin', -1)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-outline-variant hover:text-on-surface rounded font-bold transition-all">-1%</button>
                  <span className="font-mono text-on-surface-variant opacity-80">{brandPercentages.Belkin.toFixed(1)}%</span>
                  <button onClick={() => adjustShare('Belkin', 1)} className="px-1 text-[10px] bg-surface-container-high border border-outline-variant hover:bg-outline-variant hover:text-on-surface rounded font-bold transition-all">+1%</button>
                </div>
              </div>
              <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden opacity-85">
                <div 
                  className="h-full bg-outline-variant/60 rounded-full transition-all duration-300" 
                  style={{ width: `${brandPercentages.Belkin}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Citations Leaderboard */}
        <div id="box-citations-leaderboard" className="glass-card p-5 lg:p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-headline text-lg font-bold text-on-surface">Citation Leaderboard</h3>
              <p className="text-xs text-on-surface-variant mt-0.5">Top digital publishers cited across target model results</p>
            </div>
            
            <button 
              id="top-viewall-citations"
              onClick={onNavigateToEngines}
              className="text-primary text-[10px] font-bold font-mono tracking-wider hover:underline flex items-center gap-0.5"
            >
              <span>VIEW DETAILED TIMELINE</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div id="citations-list" className="space-y-2.5">
            {[
              { rank: '01', source: 'The Verge', sub: 'Tech & Culture', count: '1,204', label: 'Top Citation', type: 'top' },
              { rank: '02', source: 'TechRadar', sub: 'Consumer Tech', count: '982', label: '+5% MoM', type: 'growth' },
              { rank: '03', source: 'CNET', sub: 'Review Hub', count: '741', label: '+2% MoM', type: 'growth' },
              { rank: '04', source: 'Digital Trends', sub: 'Digital Life', count: '533', label: '-1.2%', type: 'drop' },
            ].map((media) => (
              <div 
                key={media.rank} 
                className="p-3 flex items-center justify-between rounded bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/40 group cursor-pointer transition-all duration-150"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center font-bold text-xs text-on-surface-variant font-mono">
                    {media.rank}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors flex items-center gap-1.5">
                      <span>{media.source}</span>
                    </h4>
                    <p className="text-[10px] text-on-surface-variant">{media.sub}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-on-surface">{media.count}</p>
                  <span className={`text-[9px] font-semibold font-mono ${
                    media.type === 'top' 
                      ? 'text-secondary' 
                      : (media.type === 'growth' ? 'text-green-400' : 'text-red-400')
                  }`}>
                    {media.label}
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
