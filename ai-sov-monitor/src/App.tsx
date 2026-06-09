/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { TabType, Campaign, LogItem } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MarketingHomePage from './components/MarketingHomePage';
import DashboardView from './components/DashboardView';
import CampaignsSettingsView from './components/CampaignsSettingsView';
import PromptAnalysisView from './components/PromptAnalysisView';
import KeywordsView from './components/KeywordsView';
import AlertsView from './components/AlertsView';
import AuthModal from './components/AuthModal';
import DevApiBanner from './components/DevApiBanner';
import UserProfilePage from './components/UserProfilePage';
import {
  LayoutDashboard,
  Cpu,
  Key,
  AlertTriangle,
  Sliders,
  Monitor,
} from 'lucide-react';

import { useLanguage } from './LanguageContext';
import { useAuth } from './auth/AuthContext';
import { api, mapCampaignToUi } from './api/client';
import { loadActiveCampaignId, saveActiveCampaignId } from './lib/campaignStorage';

export default function App() {
  const { t } = useLanguage();
  const { isAuthenticated, isLoading, requireAuth, openAuthModal, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>(TabType.Overview);
  const pendingTabRef = useRef<TabType | null>(null);

  const [brandName, setBrandName] = useState<string>('Anker');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedEnginePrompt, setSelectedEnginePrompt] = useState<string | undefined>();

  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [newCampaignRequest, setNewCampaignRequest] = useState(0);

  const activeCampaign = useMemo(
    () => campaigns.find((item) => item.id === activeCampaignId) ?? null,
    [campaigns, activeCampaignId],
  );

  const selectCampaign = useCallback(
    (campaignId: string | null) => {
      setActiveCampaignId(campaignId);
      saveActiveCampaignId(campaignId);
      if (campaignId) {
        const campaign = campaigns.find((item) => item.id === campaignId);
        if (campaign) setBrandName(campaign.targetBrand);
      }
    },
    [campaigns],
  );

  const refreshCampaigns = useCallback(async () => {
    if (!isAuthenticated) {
      setCampaigns([]);
      setActiveCampaignId(null);
      setCampaignsLoading(false);
      return;
    }
    try {
      const { campaigns: apiCampaigns } = await api.listCampaigns();
      const mapped = apiCampaigns.map(mapCampaignToUi);
      setCampaigns(mapped);
      setActiveCampaignId((current) => {
        const saved = loadActiveCampaignId();
        if (saved && mapped.some((item) => item.id === saved)) return saved;
        if (current && mapped.some((item) => item.id === current)) return current;
        return mapped[0]?.id ?? null;
      });
      setBrandName((currentBrand) => {
        const saved = loadActiveCampaignId();
        const savedCampaign = saved ? mapped.find((item) => item.id === saved) : null;
        if (savedCampaign) return savedCampaign.targetBrand;
        const activeMatch = mapped.find((item) => item.targetBrand === currentBrand);
        if (activeMatch) return currentBrand;
        return mapped[0]?.targetBrand ?? currentBrand;
      });
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    } finally {
      setCampaignsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshCampaigns();
  }, [refreshCampaigns]);

  useEffect(() => {
    if (isLoading) return;
    if (activeTab !== TabType.Overview && !isAuthenticated) {
      setActiveTab(TabType.Overview);
      openAuthModal('login');
    }
  }, [activeTab, isAuthenticated, isLoading, openAuthModal]);

  useEffect(() => {
    if (isAuthenticated && pendingTabRef.current) {
      setActiveTab(pendingTabRef.current);
      pendingTabRef.current = null;
    }
  }, [isAuthenticated]);

  const enterApp = (tab: TabType, authMode: 'login' | 'register' = 'register') => {
    if (requireAuth(authMode)) {
      setActiveTab(tab);
      return;
    }
    pendingTabRef.current = tab;
  };

  const setProtectedTab = (tab: TabType) => {
    if (tab === TabType.Overview) {
      setActiveTab(tab);
      return;
    }
    if (requireAuth('login')) {
      setActiveTab(tab);
    } else {
      pendingTabRef.current = tab;
    }
  };

  const openNewCampaign = () => {
    setProtectedTab(TabType.Settings);
    setNewCampaignRequest((value) => value + 1);
  };

  const navigateToEngines = (prompt?: string) => {
    setSelectedEnginePrompt(prompt);
    setProtectedTab(TabType.Engines);
  };

  const navigateToDocs = () => {
    window.history.replaceState(null, '', '#docs');
    setActiveTab(TabType.Overview);
  };

  const handleLogout = () => {
    logout();
    setActiveTab(TabType.Overview);
    setCampaigns([]);
    setActiveCampaignId(null);
  };

  if (activeTab === TabType.Overview) {
    return (
      <>
        <DevApiBanner />
        <MarketingHomePage
          onSignIn={() => openAuthModal('login')}
          onRegister={() => enterApp(TabType.Dashboard, 'register')}
          onGetStarted={() => enterApp(TabType.Dashboard, 'register')}
          onCreateCampaign={() => enterApp(TabType.Settings, 'register')}
          onViewDemo={() => enterApp(TabType.Engines, 'login')}
          onLogout={handleLogout}
        />
        <AuthModal />
      </>
    );
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case TabType.Dashboard:
        return (
          <DashboardView
            brandName={brandName}
            setBrandName={setBrandName}
            campaignId={activeCampaignId}
            campaignsLoading={campaignsLoading}
            searchTerm={searchTerm}
            onNavigateToEngines={() => navigateToEngines()}
            onManageCampaigns={openNewCampaign}
          />
        );
      case TabType.Engines:
        return (
          <PromptAnalysisView
            brandName={brandName}
            campaignId={activeCampaignId}
            campaignPrompts={activeCampaign?.prompts ?? []}
            initialPrompt={selectedEnginePrompt}
            searchTerm={searchTerm}
          />
        );
      case TabType.Keywords:
        return (
          <KeywordsView
            brandName={brandName}
            campaignId={activeCampaignId}
            prompts={activeCampaign?.prompts ?? []}
            searchTerm={searchTerm}
            onNavigateToEngines={navigateToEngines}
          />
        );
      case TabType.Alerts:
        return (
          <AlertsView brandName={brandName} campaignId={activeCampaignId} />
        );
      case TabType.Settings:
        return (
          <CampaignsSettingsView
            campaigns={campaigns}
            setCampaigns={setCampaigns}
            logs={logs}
            setLogs={setLogs}
            activeCampaignId={activeCampaignId}
            onSelectCampaign={selectCampaign}
            onRefreshCampaigns={refreshCampaigns}
            campaignsLoading={campaignsLoading}
            newCampaignRequest={newCampaignRequest}
          />
        );
      case TabType.Profile:
        return (
          <UserProfilePage
            variant="embedded"
            onBack={() => setActiveTab(TabType.Dashboard)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      id="root-viewport"
      className="min-h-screen bg-surface-container-lowest text-on-background select-none font-sans flex overflow-hidden"
    >
      <DevApiBanner />
      {isMobileMenuOpen && (
        <div
          id="mobile-drawer-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden transition-opacity"
        ></div>
      )}

      <div
        id="mobile-sidebar-drawer"
        className={`fixed top-0 bottom-0 left-0 w-64 bg-surface-container z-40 transition-transform duration-300 md:hidden border-r border-outline-variant p-4 flex flex-col justify-between ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
            <h1 className="font-headline font-bold text-primary text-xl">AI-SOV</h1>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-on-surface-variant hover:text-on-surface font-semibold text-xs"
            >
              {t('common.close')}
            </button>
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
                onClick={() => {
                  setProtectedTab(menu.id);
                  setIsMobileMenuOpen(false);
                }}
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
          <p className="font-mono">
            {t('common.system')}: {t('common.system_optimal')}
          </p>
        </div>
      </div>

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setProtectedTab}
        onNewCampaignClick={openNewCampaign}
        onDocsClick={navigateToDocs}
        activeCampaignBrand={activeCampaign?.targetBrand}
      />

      <main id="main-scrollable-deck" className="flex-1 md:ml-64 flex flex-col min-h-screen overflow-hidden">
        <Header
          activeTab={activeTab}
          setActiveTab={setProtectedTab}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder={
            activeTab === TabType.Engines || activeTab === TabType.Keywords
              ? 'Search prompts...'
              : 'Search brand parameters...'
          }
          onMobileMenuToggle={() => setIsMobileMenuOpen(true)}
          onAlertsClick={() => setProtectedTab(TabType.Alerts)}
          onLogout={handleLogout}
          onProfileClick={() => setProtectedTab(TabType.Profile)}
          campaigns={campaigns}
          activeCampaignId={activeCampaignId}
          campaignsLoading={campaignsLoading}
          onSelectCampaign={selectCampaign}
          onManageCampaigns={() => setProtectedTab(TabType.Settings)}
          onCreateCampaign={openNewCampaign}
        />

        <div
          id="inner-view-scroll-viewport"
          className="flex-1 overflow-y-auto px-4 lg:px-6 pt-4 pb-20 md:pb-4 custom-scrollbar relative z-10 min-h-0"
        >
          <div className="max-w-[1440px] mx-auto w-full">{renderActiveView()}</div>
        </div>

        <footer
          id="global-desktop-footer"
          className="hidden md:flex shrink-0 justify-between items-center px-6 py-3 border-t border-outline-variant bg-surface/80 backdrop-blur-md z-30"
        >
          <p className="text-[10px] text-on-surface-variant font-mono">
            AI-SOV Monitor Engine v4.2.0 • {t('landing.syncing_24_7')} • © 2026 AI-SOV Labs
          </p>

          <div className="flex gap-4 items-center text-[10px] text-outline font-mono">
            <a
              href="#safety"
              onClick={(e) => e.preventDefault()}
              className="hover:text-on-surface transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="hover:text-on-surface transition-colors"
            >
              Terms of Service
            </a>

            <div className="flex items-center gap-1.5 ml-2 px-2.5 py-0.5 rounded bg-surface border border-outline-variant/60">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_6px_#10B981]"></span>
              <span className="font-semibold text-on-surface-variant uppercase text-[9px] tracking-wide">
                {t('common.system_optimal')}
              </span>
            </div>
          </div>
        </footer>

        <nav
          id="mobile-bottom-tabs"
          className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-outline-variant/80 flex items-center justify-around z-30 backdrop-blur-md bg-opacity-95"
        >
          <button
            onClick={() => setActiveTab(TabType.Overview)}
            className="flex flex-col items-center gap-1 cursor-pointer text-on-surface-variant hover:text-primary transition-colors"
          >
            <Monitor className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.overview')}</span>
          </button>

          <button
            onClick={() => setProtectedTab(TabType.Dashboard)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Dashboard ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.dashboard')}</span>
          </button>

          <button
            onClick={() => setProtectedTab(TabType.Engines)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Engines ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <Cpu className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.engines')}</span>
          </button>

          <button
            onClick={() => setProtectedTab(TabType.Settings)}
            className={`flex flex-col items-center gap-1 cursor-pointer ${activeTab === TabType.Settings ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <Sliders className="w-4 h-4" />
            <span className="text-[9px] font-medium">{t('sidebar.settings')}</span>
          </button>
        </nav>
      </main>
      <AuthModal />
    </div>
  );
}
