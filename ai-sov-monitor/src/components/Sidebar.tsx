/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  Key, 
  AlertTriangle, 
  Sliders, 
  Plus, 
  Activity, 
  BookOpen,
  Monitor
} from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../LanguageContext';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onNewCampaignClick?: () => void;
  onDocsClick?: () => void;
  activeCampaignBrand?: string | null;
}

export default function Sidebar({ activeTab, setActiveTab, onNewCampaignClick, onDocsClick, activeCampaignBrand }: SidebarProps) {
  const { t } = useLanguage();
  
  const menuItems = [
    { id: TabType.Overview, label: t('sidebar.overview'), icon: Monitor },
    { id: TabType.Dashboard, label: t('sidebar.dashboard'), icon: LayoutDashboard },
    { id: TabType.Engines, label: t('sidebar.engines'), icon: Cpu },
    { id: TabType.Keywords, label: t('sidebar.keywords'), icon: Key },
    { id: TabType.Alerts, label: t('sidebar.alerts'), icon: AlertTriangle },
    { id: TabType.Settings, label: t('sidebar.settings'), icon: Sliders },
  ];

  return (
    <aside id="sidebar-container" className="fixed left-0 top-0 bottom-0 flex flex-col p-4 z-40 bg-surface-container border-r border-outline-variant w-64 hidden md:flex transition-all">
      {/* Brand Header */}
      <div id="sidebar-header" className="mb-8 px-2">
        <h1 id="brand-title" className="font-headline text-2xl font-bold text-on-surface tracking-tight flex items-center gap-2">
          AI-SOV <span className="text-primary text-[10px] font-mono px-1.5 py-0.5 border border-primary/20 bg-primary/10 rounded">v4.2</span>
        </h1>
        
        {/* Active Project Card */}
        <div id="project-active-card" className="mt-4 flex items-center gap-3 p-3 rounded-lg bg-surface-container-high border border-outline-variant">
          <div id="project-icon" className="w-8 h-8 rounded bg-primary-container flex items-center justify-center text-on-primary-container">
            <Cpu className="w-4 h-4 text-primary" />
          </div>
          <div id="project-details">
            <p className="font-mono text-xs font-semibold text-on-surface truncate">
              {activeCampaignBrand ?? t('sidebar.project')}
            </p>
            <p className="text-[10px] text-on-surface-variant flex items-center gap-1.5 leading-none mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse shadow-[0_0_6px_#ffb787]"></span>
              {activeCampaignBrand ? t('sidebar.monitoring_active') : t('campaign.switcher_none')}
            </p>
          </div>
        </div>
      </div>


      {/* Main Nav Items */}
      <nav id="sidebar-nav" className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-left text-sm ${
                isActive
                  ? 'bg-primary-container text-on-primary-container font-semibold shadow-inner'
                  : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-on-surface-variant'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Campaign & System Foot */}
      <div id="sidebar-footer" className="mt-auto pt-4 border-t border-outline-variant space-y-2">
        <button
          id="btn-new-campaign-sidebar"
          onClick={onNewCampaignClick}
          className="w-full py-2.5 bg-primary text-on-primary rounded-lg font-bold mb-3 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('common.new_campaign')}</span>
        </button>

        <a
          id="link-system-status"
          href="#status"
          onClick={(e) => { e.preventDefault(); setActiveTab(TabType.Settings); }}
          className="flex items-center gap-3 p-2 text-on-surface-variant hover:text-on-surface text-xs rounded transition-colors"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{t('common.system_status')}</span>
        </a>
        
        <a
          id="link-documentation"
          href="#docs"
          onClick={(e) => {
            e.preventDefault();
            onDocsClick?.();
          }}
          className="flex items-center gap-3 p-2 text-on-surface-variant hover:text-on-surface text-xs rounded transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{t('common.documentation')}</span>
        </a>
      </div>
    </aside>
  );
}
