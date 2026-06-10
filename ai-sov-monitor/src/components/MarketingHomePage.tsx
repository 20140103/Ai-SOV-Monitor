/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  ChevronRight,
  Cpu,
  Globe,
  LineChart,
  Shield,
  Sparkles,
  Github,
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useAuth } from '../auth/AuthContext';
import DocsPage from './DocsPage';
import UserProfilePage from './UserProfilePage';
import MarketingUserMenu from './MarketingUserMenu';
import { SITE_HOST, SITE_URL, GITHUB_REPO_URL } from '../constants/site';

interface MarketingHomePageProps {
  onSignIn: () => void;
  onRegister: () => void;
  onGetStarted: () => void;
  onCreateCampaign: () => void;
  onLogout: () => void;
}

const TRUSTED_BRANDS = ['Anker', 'Soundcore', 'Baseus', 'UGREEN', 'Belkin', 'Eufy'];

export default function MarketingHomePage({
  onSignIn,
  onRegister,
  onGetStarted,
  onCreateCampaign,
  onLogout,
}: MarketingHomePageProps) {
  const { t, language, setLanguage } = useLanguage();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [showDocs, setShowDocs] = useState(() =>
    typeof window !== 'undefined' && window.location.hash === '#docs',
  );
  const [showProfile, setShowProfile] = useState(() =>
    typeof window !== 'undefined' && window.location.hash === '#profile',
  );
  const featuresRef = useRef<HTMLElement>(null);
  const pricingRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      setShowDocs(hash === '#docs');
      setShowProfile(hash === '#profile');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openDocs = () => {
    window.history.replaceState(null, '', '#docs');
    setShowDocs(true);
    setShowProfile(false);
  };

  const openProfile = () => {
    window.history.replaceState(null, '', '#profile');
    setShowProfile(true);
    setShowDocs(false);
  };

  const closeDocs = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setShowDocs(false);
  };

  const closeProfile = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setShowProfile(false);
  };

  if (showProfile && isAuthenticated) {
    return (
      <UserProfilePage
        onBack={closeProfile}
      />
    );
  }

  if (showDocs) {
    return (
      <DocsPage
        onBack={closeDocs}
        onGetStarted={() => {
          closeDocs();
          onGetStarted();
        }}
      />
    );
  }

  const scrollTo = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const pricingPlans = [
    {
      id: 'starter',
      name: t('marketing.plan_starter'),
      price: t('marketing.price_free'),
      period: t('marketing.price_forever'),
      desc: t('marketing.plan_starter_desc'),
      features: [
        t('marketing.feat_1_campaign'),
        t('marketing.feat_10_prompts'),
        t('marketing.feat_2_models'),
        t('marketing.feat_basic_dashboard'),
      ],
      cta: t('marketing.cta_get_started'),
      highlighted: false,
      onClick: onCreateCampaign,
    },
    {
      id: 'pro',
      name: t('marketing.plan_pro'),
      price: '$99',
      period: t('marketing.price_month'),
      desc: t('marketing.plan_pro_desc'),
      features: [
        t('marketing.feat_5_campaigns'),
        t('marketing.feat_50_prompts'),
        t('marketing.feat_all_models'),
        t('marketing.feat_slack_alerts'),
        t('marketing.feat_csv_export'),
      ],
      cta: t('marketing.cta_start_pro'),
      highlighted: true,
      badge: t('marketing.most_popular'),
      onClick: onGetStarted,
    },
    {
      id: 'enterprise',
      name: t('marketing.plan_enterprise'),
      price: t('marketing.price_custom'),
      period: '',
      desc: t('marketing.plan_enterprise_desc'),
      features: [
        t('marketing.feat_unlimited'),
        t('marketing.feat_sso'),
        t('marketing.feat_dedicated'),
        t('marketing.feat_sla'),
      ],
      cta: t('marketing.cta_contact'),
      highlighted: false,
      onClick: onCreateCampaign,
    },
  ];

  const productFeatures = [
    {
      icon: LineChart,
      title: t('marketing.product_sov_title'),
      desc: t('marketing.product_sov_desc'),
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      icon: Cpu,
      title: t('marketing.product_engines_title'),
      desc: t('marketing.product_engines_desc'),
      color: 'text-secondary',
      bg: 'bg-secondary/10',
    },
    {
      icon: Bell,
      title: t('marketing.product_alerts_title'),
      desc: t('marketing.product_alerts_desc'),
      color: 'text-tertiary',
      bg: 'bg-tertiary/10',
    },
    {
      icon: Shield,
      title: t('marketing.product_infra_title'),
      desc: t('marketing.product_infra_desc'),
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
  ];

  return (
    <div id="marketing-home" className="min-h-screen bg-surface text-on-background overflow-x-hidden">
      {/* Marketing Nav */}
      <header className="sticky top-0 z-50 border-b border-outline-variant/60 bg-surface/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-on-primary" />
            </div>
            <span className="font-headline font-bold text-lg text-on-surface">AI-SOV</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm text-on-surface-variant">
            <button onClick={() => scrollTo(featuresRef)} className="hover:text-on-surface transition-colors">
              {t('marketing.nav_product')}
            </button>
            <button onClick={() => scrollTo(pricingRef)} className="hover:text-on-surface transition-colors">
              {t('marketing.nav_pricing')}
            </button>
            <button onClick={openDocs} className="hover:text-on-surface transition-colors">
              {t('marketing.nav_docs')}
            </button>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors"
            >
              <Github className="w-4 h-4" />
              {t('marketing.nav_github')}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={t('marketing.nav_github')}
              className="md:hidden p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-lg transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <button
              onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
              className="hidden sm:flex px-2.5 py-1.5 text-[11px] font-mono font-bold border border-outline-variant rounded-lg hover:border-primary transition-colors"
            >
              {language === 'en' ? '中文' : 'EN'}
            </button>

            {!isLoading && isAuthenticated && user ? (
              <>
                <button
                  onClick={onGetStarted}
                  className="hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5 rounded-lg transition-colors"
                >
                  {t('profile.go_dashboard')}
                </button>
                <MarketingUserMenu
                  onDashboard={onGetStarted}
                  onProfile={openProfile}
                  onLogout={onLogout}
                />
              </>
            ) : (
              <>
                <button
                  onClick={onSignIn}
                  className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:text-on-surface"
                >
                  {t('marketing.nav_sign_in')}
                </button>
                <button
                  onClick={onRegister}
                  className="px-4 py-2 bg-on-surface text-surface text-xs font-bold rounded-lg hover:opacity-90 transition-opacity flex items-center gap-1.5"
                >
                  {t('marketing.nav_get_started')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Promo Banner */}
      <div className="bg-primary text-on-primary text-center py-2 px-4 text-xs font-medium">
        {isAuthenticated && user ? (
          <span className="opacity-90">
            {t('profile.welcome_back')}{' '}
            <strong>{user.name || user.email.split('@')[0]}</strong>
            {' · '}
            <button onClick={onGetStarted} className="underline underline-offset-2 font-bold">
              {t('profile.go_dashboard')} →
            </button>
          </span>
        ) : (
          <>
            <span className="opacity-90">{t('marketing.promo_banner')}</span>
            <button onClick={() => scrollTo(pricingRef)} className="ml-2 underline underline-offset-2 font-bold">
              {t('marketing.promo_cta')}
            </button>
          </>
        )}
      </div>

      {/* Hero */}
      <section className="marketing-hero relative px-4 pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/25 bg-primary/5 text-[10px] font-mono font-bold text-primary uppercase tracking-widest mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            {t('marketing.hero_badge')}
          </p>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mb-4 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
          >
            <Github className="w-4 h-4" />
            {t('marketing.github_link')}
          </a>
          <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-on-surface leading-[1.1] mb-6 text-balance">
            {t('marketing.hero_title')}
          </h1>
          <p className="text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed mb-10 text-balance">
            {t('marketing.hero_subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-3.5 bg-primary text-on-primary font-bold rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-primary/20"
            >
              {t('marketing.hero_cta_primary')}
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-3.5 border border-outline-variant bg-surface text-on-surface font-semibold rounded-xl hover:bg-surface-container-high transition-all text-sm text-center"
            >
              {t('marketing.hero_cta_secondary')}
            </a>
          </div>
        </div>

        {/* Product Preview */}
        <div className="max-w-5xl mx-auto mt-14 px-2 relative z-10">
          <div className="rounded-2xl border border-outline-variant bg-surface shadow-[0_24px_80px_-12px_rgba(15,23,42,0.15)] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-outline-variant bg-surface-container-low">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-error/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-secondary/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              </div>
              <span className="flex-1 text-center font-mono text-[10px] text-outline">
                {SITE_HOST} / dashboard
              </span>
            </div>
            <div className="p-4 md:p-6 grid grid-cols-12 gap-3 bg-surface-container-lowest">
              <div className="col-span-3 hidden md:block space-y-2">
                {['Dashboard', 'Engines', 'Alerts', 'Settings'].map((item, i) => (
                  <div
                    key={item}
                    className={`px-3 py-2 rounded-lg text-[10px] font-medium ${i === 0 ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="col-span-12 md:col-span-9 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'SOV Score', value: '64%', color: 'text-primary' },
                    { label: 'Avg Rank', value: '#2.1', color: 'text-on-surface' },
                    { label: 'Sentiment', value: '88', color: 'text-secondary' },
                  ].map((kpi) => (
                    <div key={kpi.label} className="p-3 rounded-xl border border-outline-variant/60 bg-surface">
                      <p className="font-mono text-[8px] text-outline uppercase">{kpi.label}</p>
                      <p className={`font-headline text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-xl border border-outline-variant/60 bg-surface h-32 flex items-end gap-1">
                  {[40, 55, 48, 72, 65, 80, 58, 90, 70, 85].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t bg-primary/80"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-10 border-y border-outline-variant/50 bg-surface-container-low">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="font-mono text-[10px] text-outline uppercase tracking-widest mb-6">
            {t('marketing.trusted_by')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60">
            {TRUSTED_BRANDS.map((brand) => (
              <span key={brand} className="font-headline text-lg font-bold text-on-surface-variant">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" ref={featuresRef} className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-4">
              {t('marketing.features_title')}
            </h2>
            <p className="text-sm text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
              {t('marketing.features_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {productFeatures.map((feature) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl border border-outline-variant hover:border-primary/40 bg-surface transition-all hover:shadow-lg hover:shadow-primary/5"
              >
                <div className={`w-11 h-11 rounded-xl ${feature.bg} flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <h3 className="font-headline text-lg font-bold text-on-surface mb-2">{feature.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* Highlight block */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center p-8 rounded-2xl bg-on-surface text-surface">
            <div>
              <p className="font-mono text-[10px] text-surface/60 uppercase tracking-widest mb-3">
                {t('marketing.highlight_label')}
              </p>
              <h3 className="font-headline text-2xl md:text-3xl font-bold mb-4 leading-tight">
                {t('marketing.highlight_title')}
              </h3>
              <p className="text-sm text-surface/75 leading-relaxed mb-6">{t('marketing.highlight_desc')}</p>
              <ul className="space-y-2 text-sm">
                {[t('marketing.highlight_1'), t('marketing.highlight_2'), t('marketing.highlight_3')].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['OpenAI', 'Gemini', 'DeepSeek', 'Perplexity'].map((engine) => (
                <div
                  key={engine}
                  className="p-4 rounded-xl border border-surface/20 bg-surface/10 text-center"
                >
                  <Cpu className="w-5 h-5 mx-auto mb-2 text-primary" />
                  <p className="font-mono text-[10px] font-bold">{engine}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" ref={pricingRef} className="py-20 px-4 bg-surface-container-low border-y border-outline-variant/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-4">
              {t('marketing.pricing_title')}
            </h2>
            <p className="text-sm text-on-surface-variant max-w-xl mx-auto">{t('marketing.pricing_subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pricingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative p-6 rounded-2xl border flex flex-col ${
                  plan.highlighted
                    ? 'border-primary bg-surface shadow-xl shadow-primary/10 scale-[1.02]'
                    : 'border-outline-variant bg-surface'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-primary text-on-primary text-[10px] font-bold rounded-full uppercase tracking-wider">
                    {plan.badge}
                  </span>
                )}
                <h3 className="font-headline text-lg font-bold text-on-surface">{plan.name}</h3>
                <div className="mt-3 mb-1 flex items-baseline gap-1">
                  <span className="font-headline text-4xl font-extrabold text-on-surface">{plan.price}</span>
                  {plan.period && (
                    <span className="text-sm text-on-surface-variant">/{plan.period}</span>
                  )}
                </div>
                <p className="text-xs text-on-surface-variant mb-6 leading-relaxed">{plan.desc}</p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-on-surface-variant">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={plan.onClick}
                  className={`w-full py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    plan.highlighted
                      ? 'bg-primary text-on-primary hover:opacity-90'
                      : 'border border-outline-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  {plan.cta}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] text-outline mt-8 font-mono">{t('marketing.pricing_note')}</p>
        </div>
      </section>

      {/* Stats / Social Proof */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '4+', label: t('marketing.stat_models') },
            { value: '24/7', label: t('marketing.stat_monitoring') },
            { value: '<500ms', label: t('marketing.stat_api') },
            { value: '99.9%', label: t('marketing.stat_uptime') },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-headline text-3xl md:text-4xl font-extrabold text-primary">{stat.value}</p>
              <p className="text-xs text-on-surface-variant mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center p-10 md:p-14 rounded-3xl marketing-cta-gradient border border-primary/20">
          <BarChart3 className="w-10 h-10 text-primary mx-auto mb-5" />
          <h2 className="font-headline text-2xl md:text-3xl font-extrabold text-on-surface mb-4">
            {t('marketing.final_cta_title')}
          </h2>
          <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">{t('marketing.final_cta_desc')}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onCreateCampaign}
              className="px-8 py-3.5 bg-primary text-on-primary font-bold rounded-xl hover:opacity-90 text-sm"
            >
              {t('marketing.final_cta_primary')}
            </button>
            <button
              onClick={() => scrollTo(pricingRef)}
              className="px-8 py-3.5 border border-outline-variant font-semibold rounded-xl hover:bg-surface-container-high text-sm"
            >
              {t('marketing.final_cta_secondary')}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface-container-low py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="font-headline font-bold text-lg">AI-SOV Monitor</span>
            </div>
            <p className="text-xs text-on-surface-variant max-w-xs leading-relaxed">
              {t('marketing.footer_tagline')}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
            <div>
              <p className="font-bold text-on-surface mb-2">{t('marketing.footer_product')}</p>
              <ul className="space-y-1.5 text-on-surface-variant">
                <li>
                  <button onClick={() => scrollTo(featuresRef)}>{t('marketing.nav_product')}</button>
                </li>
                <li>
                  <button onClick={() => scrollTo(pricingRef)}>{t('marketing.nav_pricing')}</button>
                </li>
                <li>
                  <button onClick={openDocs}>{t('marketing.nav_docs')}</button>
                </li>
                <li>
                  <a
                    href={SITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    {t('marketing.hero_cta_secondary')}
                  </a>
                </li>
                <li>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    {t('marketing.nav_github')}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-on-surface mb-2">{t('marketing.footer_company')}</p>
              <ul className="space-y-1.5 text-on-surface-variant">
                <li>{t('marketing.footer_about')}</li>
                <li>{t('marketing.footer_blog')}</li>
                <li>{t('marketing.footer_careers')}</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-on-surface mb-2">{t('marketing.footer_legal')}</p>
              <ul className="space-y-1.5 text-on-surface-variant">
                <li>{t('marketing.footer_privacy')}</li>
                <li>{t('marketing.footer_terms')}</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-outline-variant/50 flex flex-col sm:flex-row justify-between gap-3 text-[10px] text-outline font-mono">
          <span>© 2026 AI-SOV Labs. {t('marketing.footer_rights')}</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3 h-3" />
              {t('marketing.footer_built')}
            </span>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Github className="w-3 h-3" />
              {t('marketing.github_link')}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
