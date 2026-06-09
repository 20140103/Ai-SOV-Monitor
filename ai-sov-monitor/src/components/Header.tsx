/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Radio, Bell, Settings, Menu, Globe, LogOut } from 'lucide-react';
import { TabType, Campaign } from '../types';
import { useLanguage } from '../LanguageContext';
import { useAuth } from '../auth/AuthContext';
import CampaignSwitcher from './CampaignSwitcher';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  searchPlaceholder?: string;
  onMobileMenuToggle?: () => void;
  onAlertsClick?: () => void;
  onLogout?: () => void;
  onProfileClick?: () => void;
  campaigns?: Campaign[];
  activeCampaignId?: string | null;
  campaignsLoading?: boolean;
  onSelectCampaign?: (id: string) => void;
  onManageCampaigns?: () => void;
  onCreateCampaign?: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  searchTerm,
  setSearchTerm,
  searchPlaceholder,
  onMobileMenuToggle,
  onAlertsClick,
  onLogout,
  onProfileClick,
  campaigns = [],
  activeCampaignId = null,
  campaignsLoading = false,
  onSelectCampaign,
  onManageCampaigns,
  onCreateCampaign,
}: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { user } = useAuth();
  
  // Custom navigation tabs linking our UI states naturally
  const topTabs = [
    { id: TabType.Overview, label: t('header.tab_dashboard') },
    { id: TabType.Dashboard, label: t('header.tab_analytics') },
    { id: TabType.Engines, label: t('header.tab_feed') },
  ];

  const actualPlaceholder = searchPlaceholder || (activeTab === TabType.Engines ? t('common.search_placeholder_prompt') : t('common.search_placeholder_brand'));

  return (
    <header id="top-navbar" className="flex justify-between items-center w-full px-4 lg:px-6 h-16 sticky top-0 z-50 bg-surface border-b border-outline-variant/60 backdrop-blur-md bg-opacity-95 transition-all">
      <div id="left-navbar-section" className="flex items-center gap-4">
        {/* Mobile Menu Icon */}
        <button 
          id="btn-mobile-menu"
          onClick={onMobileMenuToggle} 
          className="md:hidden p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand Accent for Mobile or Shell */}
        <span id="mobile-brand-accent" className="font-headline font-bold text-primary md:hidden text-lg">AI-SOV</span>

        {/* Desktop Header Links */}
        <div id="desktop-routing-tabs" className="hidden md:flex gap-6 items-center">
          {topTabs.map((tab) => {
            // Check routing match cleanly
            const isMatch = activeTab === tab.id || 
              (tab.id === TabType.Overview && activeTab === TabType.Dashboard) ||
              (tab.id === TabType.Dashboard && activeTab === TabType.Settings);
            
            return (
              <button
                key={tab.id}
                id={`top-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`py-1 text-sm font-medium transition-all cursor-pointer ${
                  isMatch
                    ? 'text-primary font-bold border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high px-2 py-1 rounded'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {onSelectCampaign && onManageCampaigns && onCreateCampaign && (
          <CampaignSwitcher
            campaigns={campaigns}
            activeCampaignId={activeCampaignId}
            loading={campaignsLoading}
            onSelect={onSelectCampaign}
            onManage={onManageCampaigns}
            onCreate={onCreateCampaign}
          />
        )}
      </div>

      {/* Center Search & Right Telemetry */}
      <div id="right-navbar-section" className="flex items-center gap-4 lg:gap-6">
        {/* Advanced Search bar */}
        <div id="search-bar-wrapper" className="hidden sm:flex items-center bg-surface-container-low rounded-full px-3 py-1.5 border border-outline-variant focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/40 transition-all max-w-[280px]">
          <Search className="w-4 h-4 text-outline" />
          <input
            id="global-input-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={actualPlaceholder}
            className="bg-transparent border-none outline-none text-xs text-on-surface placeholder:text-outline ml-2 w-full p-0"
          />
        </div>

        {/* Action Controls */}
        <div id="header-action-utils" className="flex items-center gap-1 sm:gap-2">
          {/* Language Switcher Button (Globe) */}
          <button 
            id="btn-language-selector"
            onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container border border-outline hover:border-primary transition-all text-[11px] font-mono font-bold cursor-pointer text-on-surface mr-1"
            title={language === 'en' ? '切换为中文 / Switch to Chinese' : 'Switch to English / 切换为英文'}
          >
            <Globe className="w-3.5 h-3.5 text-primary" />
            <span className="uppercase">{language}</span>
          </button>

          {/* Signal Sensor Status Live status */}
          <button 
            id="btn-sensors-status"
            className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-full transition-colors relative cursor-pointer group"
            title={t('header.sensors_title')}
          >
            <Radio className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            
            {/* Minimal Hover tooltip */}
            <span className="absolute top-10 right-0 scale-0 group-hover:scale-100 transition-all duration-100 bg-surface-container-high border border-outline-variant text-[10px] text-on-surface font-mono px-2 py-1 rounded shadow-lg whitespace-nowrap">
              {t('header.sensors_tooltip')}
            </span>
          </button>

          {/* Core Dispatcher Alerts */}
          <button 
            id="btn-notifications"
            onClick={onAlertsClick}
            className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-full transition-colors relative cursor-pointer group"
            title={t('header.notifications_title')}
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-secondary rounded-full border border-surface"></span>

            <span className="absolute top-10 right-0 scale-0 group-hover:scale-100 transition-all duration-100 bg-surface-container-high border border-outline-variant text-[10px] text-on-surface font-mono px-2 py-1 rounded shadow-lg whitespace-nowrap">
              {t('header.notifications_tooltip')}
            </span>
          </button>

          {/* Quick Settings tab trigger */}
          <button 
            id="btn-settings-shortcut"
            onClick={() => setActiveTab(TabType.Settings)}
            className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-full transition-colors cursor-pointer"
            title={t('header.settings_shortcut')}
          >
            <Settings className="w-4 h-4" />
          </button>

          <div id="divider-navbar-actions" className="h-6 w-px bg-outline-variant mx-1 sm:mx-2"></div>

          <div className="flex items-center gap-2">
            <button
              onClick={onProfileClick}
              className="hidden md:flex flex-col items-end max-w-[140px] hover:opacity-80 transition-opacity text-right"
              title={t('profile.title')}
            >
              <span className="text-[11px] font-semibold text-on-surface truncate w-full">
                {user?.name || user?.email?.split('@')[0]}
              </span>
              <span className="text-[9px] text-outline truncate w-full">{user?.email}</span>
            </button>
            <button
              onClick={onProfileClick}
              className="md:hidden w-8 h-8 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0"
              title={t('profile.title')}
            >
              {(user?.name || user?.email || '?').charAt(0).toUpperCase()}
            </button>
            <button
              onClick={onLogout}
              className="p-2 text-on-surface-variant hover:text-error hover:bg-surface-container rounded-full transition-colors"
              title={t('auth.logout')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
