/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import {
  DOC_NAV_ORDER,
  DocSectionId,
  docsContent,
} from '../data/docsContent';

interface DocsPageProps {
  onBack: () => void;
  onGetStarted: () => void;
}

export default function DocsPage({ onBack, onGetStarted }: DocsPageProps) {
  const { language, setLanguage } = useLanguage();
  const content = docsContent[language];
  const [activeSection, setActiveSection] = useState<DocSectionId>('getting-started');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const sectionRefs = useRef<Partial<Record<DocSectionId, HTMLElement | null>>>({});

  const scrollToSection = (id: DocSectionId) => {
    setActiveSection(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id as DocSectionId);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.25, 0.5] },
    );

    DOC_NAV_ORDER.forEach((id) => {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const manualSections = content.sections.filter(
    (s) => s.id !== 'faq' && s.id !== 'api',
  );
  const faqSection = content.sections.find((s) => s.id === 'faq');
  const apiSection = content.sections.find((s) => s.id === 'api');

  return (
    <div id="docs-page" className="min-h-screen bg-surface text-on-background">
      <header className="sticky top-0 z-50 border-b border-outline-variant/60 bg-surface/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-on-surface shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {language === 'zh' ? '返回首页' : 'Back'}
            </button>
            <span className="hidden sm:block w-px h-4 bg-outline-variant" />
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-primary shrink-0" />
              <span className="font-headline font-bold text-sm truncate">{content.pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
              className="hidden sm:flex px-2.5 py-1.5 text-[11px] font-mono font-bold border border-outline-variant rounded-lg hover:border-primary transition-colors"
            >
              {language === 'en' ? '中文' : 'EN'}
            </button>
            <button
              onClick={onGetStarted}
              className="px-4 py-2 bg-on-surface text-surface text-xs font-bold rounded-lg hover:opacity-90 transition-opacity flex items-center gap-1.5"
            >
              {language === 'zh' ? '进入控制台' : 'Open dashboard'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-10 flex gap-10">
        {/* Sidebar */}
        <aside className="hidden lg:block w-52 shrink-0">
          <nav className="sticky top-20 space-y-1">
            <p className="font-mono text-[9px] text-outline uppercase tracking-widest px-3 mb-3">
              {language === 'zh' ? '操作手册' : 'Manual'}
            </p>
            {manualSections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                  activeSection === section.id
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {content.nav[section.id]}
              </button>
            ))}

            <p className="font-mono text-[9px] text-outline uppercase tracking-widest px-3 mt-6 mb-3">
              {language === 'zh' ? '帮助' : 'Help'}
            </p>
            {(['faq', 'api'] as DocSectionId[]).map((id) => (
              <button
                key={id}
                onClick={() => scrollToSection(id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                  activeSection === id
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {content.nav[id]}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 space-y-16 pb-20">
          <div className="border-b border-outline-variant/60 pb-8">
            <h1 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface mb-3">
              {content.pageTitle}
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">{content.pageSubtitle}</p>
          </div>

          {manualSections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              ref={(el) => {
                sectionRefs.current[section.id] = el;
              }}
              className="scroll-mt-24"
            >
              <h2 className="font-headline text-xl md:text-2xl font-bold text-on-surface mb-2">
                {section.title}
              </h2>
              <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">{section.intro}</p>

              {section.steps && (
                <div className="space-y-4">
                  {section.steps.map((step) => (
                    <div
                      key={step.title}
                      className="p-5 rounded-xl border border-outline-variant bg-surface-container-low"
                    >
                      <h3 className="font-semibold text-sm text-on-surface mb-2">{step.title}</h3>
                      <p className="text-sm text-on-surface-variant leading-relaxed">{step.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {section.bullets && (
                <ul className="space-y-2.5">
                  {section.bullets.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-on-surface-variant leading-relaxed"
                    >
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* FAQ */}
          <section
            id="faq"
            ref={(el) => {
              sectionRefs.current.faq = el;
            }}
            className="scroll-mt-24"
          >
            <h2 className="font-headline text-xl md:text-2xl font-bold text-on-surface mb-2">
              {faqSection?.title}
            </h2>
            <p className="text-sm text-on-surface-variant mb-6">{faqSection?.intro}</p>

            <div className="space-y-2">
              {content.faq.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={item.question}
                    className="rounded-xl border border-outline-variant overflow-hidden bg-surface"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-surface-container-low transition-colors"
                    >
                      <span className="text-sm font-semibold text-on-surface">{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-on-surface-variant shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-on-surface-variant leading-relaxed border-t border-outline-variant/50 pt-3">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* API Reference */}
          <section
            id="api"
            ref={(el) => {
              sectionRefs.current.api = el;
            }}
            className="scroll-mt-24"
          >
            <h2 className="font-headline text-xl md:text-2xl font-bold text-on-surface mb-2">
              {apiSection?.title}
            </h2>
            <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">{content.apiIntro}</p>

            <div className="rounded-xl border border-outline-variant overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant">
                      <th className="px-4 py-3 font-mono font-bold text-outline uppercase tracking-wider w-24">
                        Method
                      </th>
                      <th className="px-4 py-3 font-mono font-bold text-outline uppercase tracking-wider">
                        Path
                      </th>
                      <th className="px-4 py-3 font-mono font-bold text-outline uppercase tracking-wider">
                        {language === 'zh' ? '说明' : 'Description'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.apiRows.map((row) => (
                      <tr
                        key={`${row.method}-${row.path}`}
                        className="border-b border-outline-variant/50 last:border-0 hover:bg-surface-container-low/50"
                      >
                        <td className="px-4 py-3 font-mono font-semibold text-primary whitespace-nowrap">
                          {row.method}
                        </td>
                        <td className="px-4 py-3 font-mono text-on-surface">{row.path}</td>
                        <td className="px-4 py-3 text-on-surface-variant">{row.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-4 text-[11px] text-outline font-mono">{content.apiNote}</p>
          </section>

          {/* Bottom CTA */}
          <div className="p-8 rounded-2xl marketing-cta-gradient border border-primary/20 text-center">
            <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
            <p className="font-headline text-lg font-bold text-on-surface mb-2">
              {language === 'zh' ? '准备好开始监控了吗？' : 'Ready to start monitoring?'}
            </p>
            <p className="text-sm text-on-surface-variant mb-5">
              {language === 'zh'
                ? '按照快速开始指南创建 Campaign，5 分钟即可看到首个 SOV 报告。'
                : 'Follow the getting started guide — your first SOV report in 5 minutes.'}
            </p>
            <button
              onClick={onGetStarted}
              className="px-6 py-3 bg-primary text-on-primary font-bold rounded-xl text-sm hover:opacity-90"
            >
              {language === 'zh' ? '进入控制台' : 'Open dashboard'}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
