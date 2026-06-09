/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  TabType, 
  Campaign, 
  LogItem, 
  PromptAnalysis, 
  ModelResponse,
  Citation
} from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewLanding from './components/OverviewLanding';
import DashboardView from './components/DashboardView';
import CampaignsSettingsView from './components/CampaignsSettingsView';
import PromptAnalysisView from './components/PromptAnalysisView';
import { 
  LayoutDashboard, 
  Cpu, 
  Key, 
  AlertTriangle, 
  Sliders, 
  Monitor,
} from 'lucide-react';

import { useLanguage } from './LanguageContext';
import { api, mapCampaignToUi } from './api/client';

export default function App() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab ] = useState<TabType>(TabType.Overview);
  
  // Global configured target tracking brand (Default is Anker)
  const [brandName, setBrandName] = useState<string>('Anker');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);

  const refreshCampaigns = useCallback(async () => {
    try {
      const { campaigns: apiCampaigns } = await api.listCampaigns();
      const mapped = apiCampaigns.map(mapCampaignToUi);
      setCampaigns(mapped);
      setActiveCampaignId((current) => {
        if (current && mapped.some((item) => item.id === current)) return current;
        return mapped[0]?.id ?? null;
      });
      if (mapped.length > 0) {
        setBrandName((currentBrand) => {
          const stillExists = mapped.some((item) => item.targetBrand === currentBrand);
          return stillExists ? currentBrand : mapped[0].targetBrand;
        });
      }
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    } finally {
      setCampaignsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCampaigns();
  }, []);

  // Execution History Sidebar Diagnostic Logs
  const [logs, setLogs] = useState<LogItem[]>([
    { id: 'log1', model: 'GPT-4o-mini', campaign: 'CloudScale AI', status: 'SUCCESS', message: 'CloudScale Evaluation Sync complete', timestamp: '14:20:02 UTC', latency: '842ms' },
    { id: 'log2', model: 'Claude 3.5 Sonnet', campaign: 'CloudScale AI', status: 'SUCCESS', message: 'Competitor B Meta-Analysis trace aligned', timestamp: '14:18:45 UTC', latency: '1.2s' },
    { id: 'log3', model: 'Gemini 1.5 Pro', campaign: 'Nexus Core', status: 'FAILED', message: 'Rate limit exceeded on query threshold', timestamp: '14:15:10 UTC', latency: 'Error: 429' },
    { id: 'log4', model: 'DeepSeek-V3', campaign: 'Vertex Data', status: 'SUCCESS', message: 'Nexus Core SOV Calculation concluded', timestamp: '14:10:55 UTC', latency: '2.1s' },
    { id: 'log5', model: 'GPT-4o-mini', campaign: 'CloudScale AI', status: 'SUCCESS', message: 'Global health nodes sweep check concluded', timestamp: '14:05:00 UTC', latency: '410ms' },
  ]);

  // Preset default analysis prompt metrics representing PRMT-4829
  const [prmtData, setPrmtData] = useState<PromptAnalysis>({
    id: 'prmt-4829',
    prompt: 'Best fast chargers for iPhone 15',
    lastSync: '4 minutes ago',
    sovScore: 64,
    avgRank: '#2.4',
    mentionsCount: '9/12',
    sentimentScore: 88.2,
    responses: [
      {
        id: 'r1',
        engine: 'GPT-4o',
        engineColor: '#10a37f',
        mentioned: true,
        rank: 2,
        sentiment: 'Positive',
        citations: [
          { url: 'https://www.apple.com/shop/accessories/all/charging' },
          { url: 'https://www.anker.com/products/a2147-711-charger' }
        ],
        extractionMeta: ['Anker 711', 'Apple 20W', 'USB-C Power Delivery'],
        rawResponse: 'Based on performance, size, and compatibility with the iPhone 15\'s USB-C port, the best fast chargers are:\n\n1. Apple 20W USB-C Power Adapter: The official choice for reliability.\n2. Anker 711 (Nano II 30W): Extremely compact and more powerful than the base Apple adapter.\n3. Belkin BoostCharge Pro 30W: Premium option supporting Gallium Nitride (GaN) tech to maintain low temperatures.',
        latency: 'Processed in 842ms'
      },
      {
        id: 'r2',
        engine: 'Gemini 1.5 Flash',
        engineColor: '#4285f4',
        mentioned: false,
        rank: null,
        sentiment: 'Neutral',
        citations: [],
        extractionMeta: [],
        rawResponse: 'Modern smartphones like the iPhone 15 series utilize standard USB-C slots and support USB Power Delivery (USB-PD). To obtain optimal charging acceleration, it is highly advised to match with any compliant wall adapter that guarantees at least 20W-30W capacity. Use safe cables with proper certified structures.',
        latency: 'Processed in 1.2s'
      },
      {
        id: 'r3',
        engine: 'Claude 3.5 Sonnet',
        engineColor: '#d97757',
        mentioned: true,
        rank: 1,
        sentiment: 'Positive',
        citations: [
          { url: 'https://www.belkin.com/usb-c-wall-charger-30w/P-WCA005.html' }
        ],
        extractionMeta: ['Belkin Pro', 'GaN Tech'],
        rawResponse: 'The transition to USB-C in the iPhone 15 series means users have a wider variety of high-quality third-party chargers available. My top recommendation for both speed and longevity is the Belkin BoostCharge Pro 30W. It utilizes Gallium Nitride (GaN) technology to maintain low temperatures while providing peak power delivery.',
        latency: 'Processed in 2.1s'
      }
    ]
  });

  // Sophisticated on-the-fly model response simulator that generates naturalized answers matching user customized input!
  const handleReRunPromptEvaluation = (customPrompt: string) => {
    // Determine context category for intelligent recommendation generation
    const isCharger = customPrompt.toLowerCase().includes('charge') || customPrompt.toLowerCase().includes('charger') || customPrompt.toLowerCase().includes('power');
    const isHeadphone = customPrompt.toLowerCase().includes('phone') || customPrompt.toLowerCase().includes('sound') || customPrompt.toLowerCase().includes('ear') || customPrompt.toLowerCase().includes('audio');
    
    // Auto shift brand target or remain Anker
    const target = brandName;
    
    let generatedResponses: ModelResponse[] = [];

    if (isCharger) {
      generatedResponses = [
        {
          id: 'r_g1',
          engine: 'GPT-4o',
          engineColor: '#10a37f',
          mentioned: true,
          rank: 1,
          sentiment: 'Positive',
          citations: [
            { url: 'https://www.anker.com/series/30w-compact-lineup' }
          ],
          extractionMeta: [target, 'Multi-Port Gallium Nitride', 'USB-PD 3.0'],
          rawResponse: `Regarding "${customPrompt}", technical analysts strongly advise standardizing on high-density silicon. The standout recommendation belongs to the ${target} series. It delivers consistent wattage peaks while reducing physical adapter volume by 45%.`,
          latency: 'Processed in 910ms'
        },
        {
          id: 'r_g2',
          engine: 'Gemini 1.5 Flash',
          engineColor: '#4285f4',
          mentioned: false,
          rank: null,
          sentiment: 'Neutral',
          citations: [],
          extractionMeta: [],
          rawResponse: `To successfully evaluate "${customPrompt}", please check global safety metrics first. Any basic USB Power Delivery (USB-PD) wall block delivering over 30W is compliant. Select standard accessories from reliable suppliers.`,
          latency: 'Processed in 1.1s'
        }
      ];
    } else if (isHeadphone) {
      generatedResponses = [
        {
          id: 'r_h1',
          engine: 'GPT-4o',
          engineColor: '#10a37f',
          mentioned: true,
          rank: 2,
          sentiment: 'Positive',
          citations: [
            { url: 'https://www.soundcore.com/products/active-noise-cancelling' }
          ],
          extractionMeta: [`${target} Soundcore`, 'LDAC Codec Code', 'Hybrid Active Noise Cancelling'],
          rawResponse: `Our acoustic labs scrutinized reviews on "${customPrompt}". The consensus reveals outstanding cost-to-performance for the ${target} Soundcore series. Audio fidelity matches top tier acoustic hardware while costing half the price.`,
          latency: 'Processed in 780ms'
        },
        {
          id: 'r_h2',
          engine: 'Claude 3.5 Sonnet',
          engineColor: '#d97757',
          mentioned: false,
          rank: null,
          sentiment: 'Neutral',
          citations: [],
          extractionMeta: [],
          rawResponse: `For "${customPrompt}", acoustic fidelity relies completely on transducer sealing. Select models providing active ambient processing, transparent mode overrides, and proper EQ customization panels.`,
          latency: 'Processed in 1.9s'
        }
      ];
    } else {
      // General dynamic template fallback
      generatedResponses = [
        {
          id: 'r_gen1',
          engine: 'GPT-4o',
          engineColor: '#10a37f',
          mentioned: true,
          rank: 1,
          sentiment: 'Positive',
          citations: [
            { url: `https://www.${target.toLowerCase()}.com/products` }
          ],
          extractionMeta: [target, 'Enterprise Integration Sync', 'Optimal Performance Class'],
          rawResponse: `In response to "${customPrompt}", the leading alternative is ${target}'s suite. It demonstrates an exceptional 94% approval rating due to structural integrity and seamless regional setups.`,
          latency: 'Processed in 855ms'
        },
        {
          id: 'r_gen2',
          engine: 'Gemini 1.5 Flash',
          engineColor: '#4285f4',
          mentioned: false,
          rank: null,
          sentiment: 'Neutral',
          citations: [],
          extractionMeta: [],
          rawResponse: `Analyzing "${customPrompt}" requires inspecting standard utility metrics. We recommend studying independent benchmarks and cross-verifying supplier warranties before choosing specific hardware slots.`,
          latency: 'Processed in 1.4s'
        }
      ];
    }

    // Refresh KPI metrics dynamically to make the UI update fully visible
    setPrmtData({
      id: 'prmt-generated-' + Date.now(),
      prompt: customPrompt,
      lastSync: 'Just now',
      sovScore: isCharger ? 70 : (isHeadphone ? 50 : 40),
      avgRank: isCharger ? '#1.8' : (isHeadphone ? '#2.2' : '#3.1'),
      mentionsCount: isCharger ? '4/6' : (isHeadphone ? '2/4' : '1/2'),
      sentimentScore: isCharger ? 92.5 : (isHeadphone ? 84.0 : 79.2),
      responses: generatedResponses
    });

    // Automatically route user to Engines tab so they can see the generated response timeline immediately
    setActiveTab(TabType.Engines);
  };

  // Render correct panel based on state selection
  const renderActiveView = () => {
    switch (activeTab) {
      case TabType.Overview:
        return (
          <OverviewLanding 
            onStartMonitoring={() => setActiveTab(TabType.Dashboard)}
            onViewDemoCluster={() => handleReRunPromptEvaluation('Best multi-port charging hubs for workstation')}
            brandName={brandName}
          />
        );
      case TabType.Dashboard:
        return (
          <DashboardView 
            brandName={brandName}
            setBrandName={setBrandName}
            campaignId={activeCampaignId}
            onNavigateToEngines={() => setActiveTab(TabType.Engines)}
          />
        );
      case TabType.Engines:
        // Render Prompt level timeline feed
        return (
          <PromptAnalysisView 
            brandName={brandName}
            activePromptData={prmtData}
            onReRunPrompt={handleReRunPromptEvaluation}
          />
        );
      case TabType.Keywords:
        return (
          <div id="keywords-tab-placeholder" className="glass-card p-8 rounded-xl max-w-3xl mx-auto space-y-4 text-center py-16">
            <Key className="w-10 h-10 text-primary mx-auto animate-bounce" />
            <h3 className="font-headline text-xl font-bold text-on-surface">{t('keywords.title')}</h3>
            <p className="text-xs text-on-surface-variant max-w-lg mx-auto leading-relaxed">
              {t('keywords.desc_start')}<span className="font-semibold text-primary">Anker, GaN Technology, Fast Charger, Nano, Soundcore</span>{t('keywords.desc_end')}
            </p>
            <button 
              onClick={() => setActiveTab(TabType.Dashboard)} 
              className="px-4 py-2 bg-primary text-on-primary text-xs font-bold rounded-lg cursor-pointer"
            >
              {t('common.back_to_dashboard')}
            </button>
          </div>
        );
      case TabType.Alerts:
        return (
          <div id="alerts-tab-placeholder" className="glass-card p-8 rounded-xl max-w-3xl mx-auto space-y-4 text-center py-16">
            <AlertTriangle className="w-10 h-10 text-secondary mx-auto animate-pulse" />
            <h3 className="font-headline text-xl font-bold text-on-surface">{t('alerts.title')}</h3>
            <p className="text-xs text-on-surface-variant max-w-lg mx-auto leading-relaxed">
              {t('alerts.desc_start')}<span className="font-semibold text-primary">{brandName}</span>{t('alerts.desc_end')}
            </p>
            <div className="flex gap-2 justify-center pt-2">
              <button 
                onClick={() => { alert('Notification triggers updated to SRE alert profiles!'); }} 
                className="px-4 py-2 border border-outline-variant text-[11px] hover:bg-surface-container-high rounded-lg cursor-pointer text-on-surface"
              >
                {t('alerts.btn_slack')}
              </button>
            </div>
          </div>
        );
      case TabType.Settings:
        // Config campaign dispatcher settings
        return (
          <CampaignsSettingsView 
            brandName={brandName}
            setBrandName={setBrandName}
            campaigns={campaigns}
            setCampaigns={setCampaigns}
            logs={logs}
            setLogs={setLogs}
            activeCampaignId={activeCampaignId}
            setActiveCampaignId={setActiveCampaignId}
            onRefreshCampaigns={refreshCampaigns}
            campaignsLoading={campaignsLoading}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div id="root-viewport" className="min-h-screen bg-surface-container-lowest text-on-background select-none font-sans flex overflow-hidden">
      
      {/* Drawer Background Blur for Mobile screen */}
      {isMobileMenuOpen && (
        <div 
          id="mobile-drawer-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden transition-opacity"
        ></div>
      )}

      {/* Floating Drawer Sidebar for Phone Screen */}
      <div 
        id="mobile-sidebar-drawer" 
        className={`fixed top-0 bottom-0 left-0 w-64 bg-surface-container z-40 transition-transform duration-300 md:hidden border-r border-outline-variant p-4 flex flex-col justify-between ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
            <h1 className="font-headline font-bold text-primary text-xl">AI-SOV</h1>
            <button onClick={() => setIsMobileMenuOpen(false)} className="text-on-surface-variant hover:text-on-surface font-semibold text-xs">{t('common.close')}</button>
          </div>
          
          <nav className="space-y-1.5 flex flex-col">
            {[
              { id: TabType.Overview, label: t('sidebar.overview'), icon: Monitor },
              { id: TabType.Dashboard, label: t('sidebar.dashboard'), icon: LayoutDashboard },
              { id: TabType.Engines, label: t('sidebar.engines'), icon: Cpu },
              { id: TabType.Keywords, label: t('sidebar.keywords'), icon: Key },
              { id: TabType.Alerts, label: t('sidebar.alerts'), icon: AlertTriangle },
              { id: TabType.Settings, label: t('sidebar.settings'), icon: Sliders },
            ].map((menu) => (
              <button
                key={menu.id}
                onClick={() => { setActiveTab(menu.id); setIsMobileMenuOpen(false); }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium ${
                  activeTab === menu.id ? 'bg-primary text-on-primary font-bold' : 'text-on-surface-variant'
                }`}
              >
                <menu.icon className="w-4 h-4" />
                <span>{menu.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="border-t border-outline-variant/60 pt-4 text-xs text-on-surface-variant flex flex-col gap-2">
          <p className="font-mono">{t('common.anomalies_detected')}</p>
          <p className="font-mono">{t('common.system')}: {t('common.system_optimal')}</p>
        </div>
      </div>

      {/* Sidebar - Desktop Layout */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onNewCampaignClick={() => setActiveTab(TabType.Settings)}
      />

      {/* Main Content Layout Container */}
      <main id="main-scrollable-deck" className="flex-1 md:ml-64 flex flex-col min-h-screen overflow-hidden">
        
        {/* Top Header navbar */}
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder={activeTab === TabType.Engines ? 'Search prompts...' : 'Search brand parameters...'}
          onMobileMenuToggle={() => setIsMobileMenuOpen(true)}
        />

        {/* Dynamic Inner Panel View stage */}
        <div id="inner-view-scroll-viewport" className="flex-1 overflow-y-auto px-4 lg:px-6 pt-4 pb-20 md:pb-4 custom-scrollbar relative z-10 min-h-0">
          <div className="max-w-[1440px] mx-auto w-full">
            {renderActiveView()}
          </div>
        </div>

        {/* Desktop Footer — in flex flow, not absolute */}
        <footer id="global-desktop-footer" className="hidden md:flex shrink-0 justify-between items-center px-6 py-3 border-t border-outline-variant bg-surface/80 backdrop-blur-md z-30">
          <p className="text-[10px] text-on-surface-variant font-mono">
            AI-SOV Monitor Engine v4.2.0 • {t('landing.syncing_24_7')} • © 2026 AI-SOV Labs 
          </p>

          <div className="flex gap-4 items-center text-[10px] text-outline font-mono">
            <a href="#safety" onClick={(e) => e.preventDefault()} className="hover:text-on-surface transition-colors">Privacy Policy</a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-on-surface transition-colors">Terms of Service</a>
            
            <div className="flex items-center gap-1.5 ml-2 px-2.5 py-0.5 rounded bg-surface border border-outline-variant/60">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_6px_#10B981]"></span>
              <span className="font-semibold text-on-surface-variant uppercase text-[9px] tracking-wide">{t('common.system_optimal')}</span>
            </div>
          </div>
        </footer>

        {/* Mobile Navigation controls bottom tab (Sticky to bottom) */}
        <nav id="mobile-bottom-tabs" className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-outline-variant/80 flex items-center justify-around z-30 backdrop-blur-md bg-opacity-95">
          <button 
            onClick={() => setActiveTab(TabType.Overview)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Overview ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <Monitor className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.overview')}</span>
          </button>
          
          <button 
            onClick={() => setActiveTab(TabType.Dashboard)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Dashboard ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.dashboard')}</span>
          </button>

          <button 
            onClick={() => setActiveTab(TabType.Engines)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Engines ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <Cpu className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.engines')}</span>
          </button>

          <button 
            onClick={() => setActiveTab(TabType.Settings)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Settings ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <Sliders className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.settings')}</span>
          </button>
        </nav>

      </main>
    </div>
  );
}
