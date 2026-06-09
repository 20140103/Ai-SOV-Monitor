/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  Cpu, 
  Sparkles, 
  ShieldCheck, 
  Terminal, 
  Globe, 
  Database,
  Layers,
  ArrowRight,
  Zap,
  Activity,
  CheckCircle,
  TrendingDown
} from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../LanguageContext';

interface OverviewLandingProps {
  onStartMonitoring: () => void;
  onViewDemoCluster: () => void;
  brandName: string;
}

export default function OverviewLanding({ 
  onStartMonitoring, 
  onViewDemoCluster,
  brandName 
}: OverviewLandingProps) {
  const { t, language } = useLanguage();
  const [geoScore, setGeoScore] = useState(0.85);
  const [isSyncing, setIsSyncing] = useState(true);
  const [activeFeature, setActiveFeature] = useState(0);

  // Slowly fluctuate geo score to make it feel alive and real-time
  useEffect(() => {
    const timer = setInterval(() => {
      setGeoScore(prev => {
        const offset = (Math.random() - 0.5) * 0.04;
        const next = prev + offset;
        return Number(Math.min(0.98, Math.max(0.75, next)).toFixed(2));
      });
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div id="overview-landing-view" className="space-y-16 py-6 pb-24 w-full">
      
      {/* Hero Section */}
      <section id="landing-hero" className="relative flex flex-col items-center justify-center text-center overflow-hidden pt-8 md:pt-16">
        
        {/* Real-time Indicator tag */}
        <div id="badge-realtime-market" className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-8 backdrop-blur-md animate-pulse">
          <span className="w-2 h-2 rounded-full bg-primary status-glow"></span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-primary font-bold">{t('landing.realtime_badge')}</span>
        </div>

        {/* Master Headline */}
        <h1 id="landing-main-headline" className="font-headline text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight tracking-tight text-on-surface max-w-4xl text-balance">
          {t('landing.headline_main')}<span className="text-primary italic font-serif">{t('landing.headline_italic')}</span>{t('landing.headline_end')}
        </h1>

        {/* Subtitle */}
        <p id="landing-main-p" className="text-base sm:text-lg text-on-surface-variant mb-10 max-w-2xl mx-auto text-balance leading-relaxed">
          {t('landing.subtitle')}
        </p>

        {/* CTA Actions */}
        <div id="landing-ctas" className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full px-4 max-w-md mx-auto">
          <button
            id="btn-start-mon-hero"
            onClick={onStartMonitoring}
            className="w-full sm:w-auto px-8 py-3.5 bg-primary text-on-primary font-headline font-semibold rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 cursor-pointer flex items-center justify-center gap-2 text-sm"
          >
            <span>{t('landing.btn_start')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <button
            id="btn-view-demo-hero"
            onClick={onViewDemoCluster}
            className="w-full sm:w-auto px-8 py-3.5 border border-outline-variant hover:border-primary/40 text-on-surface font-headline font-medium rounded-xl hover:bg-surface-container-high active:scale-95 transition-all text-sm cursor-pointer"
          >
            {t('landing.btn_demo')}
          </button>
        </div>
      </section>

      {/* Bento abstract data visual section */}
      <section id="bento-visuals" className="grid grid-cols-12 gap-5 max-w-6xl mx-auto px-2">
        
        {/* Left Card: GLOBAL SOV DISTRIBUTION */}
        <div id="bento-box-distribution" className="col-span-12 md:col-span-8 glass-panel rounded-2xl p-6 h-[440px] md:h-[400px] relative overflow-hidden flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-mono text-xs tracking-wider text-outline uppercase font-semibold">{t('landing.bento_sov_title')}</h3>
            <span className="font-mono text-xs text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
              {t('landing.syncing_24_7')}
            </span>
          </div>

          {/* SVG Animated Bars */}
          <div className="flex items-end justify-between h-40 gap-3 md:gap-5 px-2">
            {[
              { label: 'ChatGPT-4o', pct: 45, color: 'var(--color-primary)' },
              { label: 'Gemini 1.5', pct: 28, color: 'var(--color-secondary)' },
              { label: 'Claude 3.5', pct: 15, color: 'var(--color-tertiary)' },
              { label: 'DeepSeek', pct: 8, color: 'var(--color-primary)' },
              { label: 'Perplexity', pct: 4, color: 'var(--color-error)' }
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                <div className="w-full bg-outline-variant/10 hover:bg-outline-variant/20 rounded-t-lg relative h-full flex items-end">
                  {/* Glowing bars */}
                  <div 
                    className="absolute bottom-0 w-full rounded-t-md transition-all duration-1000 ease-out" 
                    style={{ 
                      height: `${bar.pct * 1.8}%`, 
                      backgroundColor: bar.color,
                      boxShadow: `0 0 12px ${bar.color}40`
                    }}
                  ></div>
                </div>
                <span className="font-mono text-[9px] text-on-surface-variant mt-2 text-center truncate w-full">{bar.label}</span>
              </div>
            ))}
          </div>

          {/* Core Mini Metrics columns */}
          <div id="sov-submetrics" className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-outline-variant">
            <div className="p-3 rounded bg-surface-container-low border border-outline-variant/40">
              <p className="font-mono text-[9px] text-outline mb-1 font-bold">{t('landing.chgpt_sov')}</p>
              <p className="font-headline text-lg text-primary font-bold">42.8%</p>
            </div>
            <div className="p-3 rounded bg-surface-container-low border border-outline-variant/40">
              <p className="font-mono text-[9px] text-outline mb-1 font-bold">{t('landing.gemini_sov')}</p>
              <p className="font-headline text-lg text-secondary font-bold">21.4%</p>
            </div>
            <div className="p-3 rounded bg-surface-container-low border border-outline-variant/40">
              <p className="font-mono text-[9px] text-outline mb-1 font-bold">{t('common.anomalies')}</p>
              <p className="font-headline text-lg text-error font-bold flex items-center gap-1.5">
                <span>{language === 'zh' ? '检测到 2 起' : '2 DETECTED'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Columns: LLM Consensus & GEO progress */}
        <div id="bento-consoles" className="col-span-12 md:col-span-4 grid grid-rows-2 gap-5 h-[440px] md:h-[400px]">
          
          {/* Top Panel: LLM Consensus theory */}
          <div id="bento-box-consensus" className="glass-panel rounded-2xl p-6 flex flex-col justify-center border-outline-variant">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-tertiary" />
              <h4 className="font-headline text-md font-semibold text-on-surface">LLM Consensus</h4>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {language === 'zh' 
                ? `实时语义映射，同步评估您的品牌在 12 个以上基础大模型中的市场推荐度偏见 (${brandName})。` 
                : `Real-time semantic mapping of how your brand (${brandName}) is perceived across 12+ foundational models simultaneously.`
              }
            </p>
          </div>

          {/* Bottom Panel: GEO calculations */}
          <div id="bento-box-geo" className="glass-panel rounded-2xl p-6 flex flex-col justify-center border-primary/30 bg-primary/5">
            <p className="font-mono text-[10px] text-primary mb-2 flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>&gt; GEO_SCORE_CALCULATING...</span>
            </p>
            
            {/* Pulsing loading progress bar */}
            <div className="w-full bg-outline-variant/30 h-2 rounded-full overflow-hidden mb-3">
              <div 
                className="bg-primary h-full transition-all duration-3000 ease-out animate-pulse status-glow"
                style={{ width: `${geoScore * 100}%` }}
              ></div>
            </div>

            <div className="flex items-baseline justify-between mt-1">
              <p className="font-headline text-3xl font-bold text-on-surface">
                {geoScore.toFixed(2)}
              </p>
              <span className="text-[11px] font-mono font-normal text-outline">/ 1.0 MAX</span>
            </div>
          </div>

        </div>
      </section>

      {/* Deep Intelligence Features */}
      <section id="landing-deep-features" className="max-w-6xl mx-auto px-2">
        <div className="mb-12 text-center">
          <h2 className="font-headline text-2xl md:text-3xl font-extrabold text-on-surface mb-3">{t('landing.features_title')}</h2>
          <p className="text-sm text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            {language === 'zh'
              ? '专为需要在 AI 优先世界中，捍卫和监控品牌声量占比的现代 SEO 负责人与市场决策者量身打造。'
              : 'Architected for the modern SEO lead who needs to prove and defend share of voice in an AI-first world.'
            }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Multi-Model Intelligence */}
          <div className="group p-6 rounded-2xl border border-outline-variant hover:border-primary bg-surface-container-low transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Cpu className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-3">{t('landing.feat_item_0_title')}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed mb-6">
                {t('landing.feat_item_0_desc')}
              </p>
            </div>
            <ul className="space-y-2 border-t border-outline-variant/30 pt-4 text-xs text-on-surface-variant">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                <span>{language === 'zh' ? '锁版评测引擎对标分析' : 'Version-locked engine comparisons'}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                <span>{language === 'zh' ? 'RAG 检索上下文来源追溯' : 'RAG context-source attribution'}</span>
              </li>
            </ul>
          </div>

          {/* Semantic Extraction */}
          <div className="group p-6 rounded-2xl border border-outline-variant hover:border-tertiary bg-surface-container-low transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-tertiary/10 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Zap className="w-5 h-5 text-tertiary" />
              </div>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-3">{t('landing.feat_item_1_title')}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed mb-6">
                {t('landing.feat_item_1_desc')}
              </p>
            </div>
            <ul className="space-y-2 border-t border-outline-variant/30 pt-4 text-xs text-on-surface-variant">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-tertiary shrink-0" />
                <span>{language === 'zh' ? '推荐份额智能统计' : 'Automated sentiment indexing'}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-tertiary shrink-0" />
                <span>{language === 'zh' ? '推荐位置关系地形网' : 'Entity relation topography'}</span>
              </li>
            </ul>
          </div>

          {/* Cloudflare-Powered */}
          <div className="group p-6 rounded-2xl border border-outline-variant hover:border-secondary bg-surface-container-low transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-secondary/10 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Globe className="w-5 h-5 text-secondary" />
              </div>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-3">{t('landing.feat_item_2_title')}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed mb-6">
                {t('landing.feat_item_2_desc')}
              </p>
            </div>
            <ul className="space-y-2 border-t border-outline-variant/30 pt-4 text-xs text-on-surface-variant">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-secondary shrink-0" />
                <span>{language === 'zh' ? '高频边缘爬虫探针节点' : 'High-frequency scraper swarm'}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-secondary shrink-0" />
                <span>{language === 'zh' ? '跨地域地理位置干扰过滤' : 'Regional geo-target bypass'}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Tech Architecture diagram Section */}
      <section id="infrastructure-schema" className="py-12 bg-surface-container-lowest/50 border-y border-outline-variant overflow-hidden">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            
            {/* Node flow descriptions left */}
            <div className="flex-1 space-y-6">
              <h2 className="font-headline text-2xl md:text-3xl font-extrabold text-on-surface">
                {language === 'zh' ? '企业级分布式运行架构' : 'Enterprise Infrastructure'}
              </h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {language === 'zh'
                  ? '我们的数据指标流程严格通过遍布全球的多区域无服务器通道分发，确保抓取和评测任务可直接模拟全球各主要城市的实际搜索形态。'
                  : 'Our high-fidelity metrics are processed through a distributed serverless pipeline, ensuring scrape tasks execute from regional edges for localized search parity.'
                }
              </p>

              <div className="space-y-4">
                <div className="flex gap-4 p-3 bg-surface-container-low/50 rounded-xl border border-outline-variant/30">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center font-mono text-[9px] font-bold text-primary shrink-0">
                    01
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-on-surface mb-1">
                      {language === 'zh' ? '多地分布式边缘抓取集群' : 'Localized Edge Scrapers'}
                    </h4>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">
                      {language === 'zh' ? '系统自动在超过 300 多个节点城市模拟原生 AI 评测任务。' : 'System endpoints query AI search structures from 300+ geo locations.'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-3 bg-surface-container-low/50 rounded-xl border border-outline-variant/30">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center font-mono text-[9px] font-bold text-primary shrink-0">
                    02
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-on-surface mb-1">
                      {language === 'zh' ? 'AI 语义解析网关' : 'AI Parser Gateway'}
                    </h4>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed flex items-center gap-1">
                      <span>{language === 'zh' ? '实时提纯模型原生大文段答复，转化为结构化的品牌关系坐标。' : 'Refines raw chat completions into high-precision entity coordinates.'}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Graphic Interactive Topologies on Right */}
            <div className="flex-1 w-full flex items-center justify-center relative">
              <div className="grid grid-cols-2 gap-4 p-6 glass-panel rounded-2xl w-full max-w-md relative z-10">
                
                {/* SVG Flow wireframe overlays */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 110,60 L 260,60 M 110,150 L 260,150" stroke="rgba(15, 23, 42, 0.12)" strokeWidth="1.5" className="animate-dash" />
                  <path d="M 110,60 L 260,150 M 110,150 L 260,60" stroke="rgba(15, 23, 42, 0.05)" strokeWidth="1" />
                </svg>

                <div className="bg-surface-container p-4 border border-outline-variant rounded-xl z-10 text-center relative hover:border-secondary transition-all">
                  <Globe className="w-5 h-5 mx-auto text-secondary mb-2" />
                  <p className="font-mono text-[10px] text-on-surface font-semibold uppercase tracking-wider">
                    {language === 'zh' ? '边缘集群 (Scrapers)' : 'Edge Swarms'}
                  </p>
                </div>

                <div className="bg-surface-container p-4 border border-outline-variant rounded-xl z-10 text-center relative hover:border-primary transition-all">
                  <Cpu className="w-5 h-5 mx-auto text-primary mb-2" />
                  <p className="font-mono text-[10px] text-on-surface font-semibold uppercase tracking-wider">
                    {language === 'zh' ? '工作流调度 (Workers)' : 'Workers Array'}
                  </p>
                </div>

                <div className="bg-surface-container p-4 border border-outline-variant rounded-xl z-10 text-center relative hover:border-tertiary transition-all">
                  <Layers className="w-5 h-5 mx-auto text-tertiary mb-2" />
                  <p className="font-mono text-[10px] text-on-surface font-semibold uppercase tracking-wider">
                    {language === 'zh' ? 'AI 网关集成' : 'AI Gateway'}
                  </p>
                </div>

                <div className="bg-surface-container p-4 border border-outline-variant rounded-xl z-10 text-center relative hover:border-red-400 transition-all">
                  <Database className="w-5 h-5 mx-auto text-error mb-2" />
                  <p className="font-mono text-[10px] text-on-surface font-semibold uppercase tracking-wider">D1 SQL Table</p>
                </div>

                <div className="col-span-2 mt-2 p-2.5 bg-primary/5 border border-dashed border-primary/40 rounded-lg flex items-center justify-center gap-2">
                  <Activity className="w-4 h-4 text-primary animate-spin" />
                  <span className="font-mono text-[10px] text-primary font-semibold tracking-wider uppercase">
                    {language === 'zh' ? '端到端无服务器监控集群网络' : 'END-TO-END SERVERLESS AGENT FEED'}
                  </span>
                </div>

              </div>
              <div className="absolute -z-10 w-48 h-48 bg-primary/15 blur-[80px] rounded-full"></div>
            </div>

          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta-landing-footer" className="max-w-4xl mx-auto px-4 text-center">
        <div className="glass-panel rounded-3xl p-8 md:p-12 border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-surface border border-outline-variant rounded-full font-mono text-[9px] font-bold text-on-surface-variant tracking-wider uppercase">
            COMPREHENSIVE ACTION
          </div>

          <h2 className="font-headline text-2xl md:text-3xl font-extrabold text-on-surface mb-4">
            {language === 'zh' ? '捍卫您品牌在 AI 中的推荐占有度' : 'Defend Your AI SOV Score'}
          </h2>
          <p className="text-sm text-on-surface-variant mb-8 max-w-lg mx-auto leading-relaxed">
            {language === 'zh'
              ? '设定专属评测词库，触发实时的倾斜式极性波动报警，精准拦截和规避品牌在主流 LLM 中的声量折损。'
              : 'Configure target lists, setup triggers, and extract citation traces to prevent organic displacement in LLM responses.'
            }
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-sm mx-auto">
            <button
              id="btn-cta-create-free"
              onClick={onStartMonitoring}
              className="w-full py-3 bg-primary text-on-primary font-bold rounded-xl hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer text-xs"
            >
              {language === 'zh' ? '立即开始评测与监控' : 'Analyze Your Brand Now'}
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
