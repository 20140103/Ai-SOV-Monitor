/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Download, 
  RefreshCw, 
  TrendingUp, 
  Link as LinkIcon, 
  ExternalLink, 
  Heart, 
  ChevronRight, 
  Search, 
  Smile, 
  Meh, 
  EyeOff, 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  Bolt, 
  Sparkles,
  Award,
  AlertTriangle,
  Info
} from 'lucide-react';
import { PromptAnalysis, ModelResponse, TabType } from '../types';

interface PromptAnalysisViewProps {
  brandName: string;
  activePromptData: PromptAnalysis;
  onReRunPrompt: (customPrompt: string) => void;
}

export default function PromptAnalysisView({
  brandName,
  activePromptData,
  onReRunPrompt
}: PromptAnalysisViewProps) {
  // Filters & sorts states
  const [sortOrder, setSortOrder] = useState<'chronological' | 'rank'>('chronological');
  const [selectedEngineFilter, setSelectedEngineFilter] = useState('All Models');
  
  // Custom expandable triggers matching each card unique key
  const [expandedResponseIds, setExpandedResponseIds] = useState<Record<string, boolean>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [promptInput, setPromptInput] = useState(activePromptData.prompt);
  const [isSearchingCustom, setIsSearchingCustom] = useState(false);

  const toggleExpandResponse = (id: string) => {
    setExpandedResponseIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Selected prompt telemetry database exported to JSON structure successfully!');
    }, 1200);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (promptInput.trim()) {
      setIsSearchingCustom(true);
      onReRunPrompt(promptInput.trim());
      setTimeout(() => {
        setIsSearchingCustom(false);
      }, 1000);
    }
  };

  const handleTriggerReRunSimple = () => {
    setIsSearchingCustom(true);
    onReRunPrompt(promptInput.trim() || activePromptData.prompt);
    setTimeout(() => {
      setIsSearchingCustom(false);
    }, 1000);
  };

  // Determine correct filter routing matching list items
  const filteredResponses = activePromptData.responses
    .filter(resp => {
      if (selectedEngineFilter === 'All Models') return true;
      return resp.engine.toLowerCase().includes(selectedEngineFilter.toLowerCase().split(' ')[0]);
    })
    .sort((a, b) => {
      if (sortOrder === 'rank') {
        const rA = a.rank ?? 99;
        const rB = b.rank ?? 99;
        return rA - rB;
      }
      // Original sequence representing chronology
      return 0;
    });

  return (
    <div id="engines-feed-container" className="space-y-6 py-4 w-full">
      
      {/* Breadcrumbs & Header Section */}
      <section id="breadcrumb-and-actions" className="space-y-4">
        
        {/* Horizontal Breadcrumb trail */}
        <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-mono">
          <span className="hover:text-primary transition-colors cursor-pointer">Engines</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span className="hover:text-primary transition-colors cursor-pointer">Prompt Analysis</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span className="text-on-surface font-semibold bg-surface-container px-1.5 py-0.5 border border-outline-variant/30 rounded">PRMT-4829</span>
        </div>

        {/* Display header row */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 max-w-3xl">
            <h2 className="font-headline text-2xl lg:text-3xl font-extrabold text-on-surface tracking-tight leading-tight">
              Prompt: {activePromptData.prompt}
            </h2>
            <p className="text-xs text-on-surface-variant flex items-center gap-2">
              <span>Analysis conducted across {activePromptData.responses.length} LLM model providers.</span>
              <span className="w-1 h-1 rounded-full bg-outline"></span>
              <span>Last sync: Just updated.</span>
            </p>
          </div>

          {/* Prompt controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-export-prmt"
              onClick={handleExport}
              disabled={isExporting}
              className="px-4 py-2 bg-surface-container-high border border-outline-variant rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-surface-container-highest transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Compiling JSON...' : 'Export Data'}</span>
            </button>
            <button
              id="btn-rerun-prmt"
              onClick={handleTriggerReRunSimple}
              disabled={isSearchingCustom}
              className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5 hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSearchingCustom ? 'animate-spin' : ''}`} />
              <span>{isSearchingCustom ? 'Evaluating Models...' : 'Re-Run Prompt'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Prompt Modifier Input Box */}
        <form onSubmit={handleCustomSubmit} className="flex gap-2 w-full max-w-4xl bg-surface-container-low border border-outline-variant/50 p-2 rounded-xl focus-within:border-primary transition-all">
          <div className="flex items-center gap-2 flex-1 pl-2 text-outline">
            <Search className="w-4 h-4 text-primary" />
            <input
              id="custom-prmt-inputs"
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Test another search query (e.g., 'Best fast charger for travel', etc.)..."
              className="bg-transparent border-none outline-none text-xs text-on-surface placeholder:text-outline w-full p-0 py-0.5 focus:ring-0"
            />
          </div>
          <button
            type="submit"
            disabled={isSearchingCustom}
            className="px-4 py-1.5 bg-surface-container-high border border-outline-variant hover:border-primary hover:text-primary rounded-lg text-[10px] font-mono tracking-wider font-bold transition-all cursor-pointer whitespace-nowrap uppercase"
          >
            {isSearchingCustom ? 'Syncing...' : 'Submit Query'}
          </button>
        </form>
      </section>

      {/* Bento dashboard metrics row */}
      <section id="prompt-telemetry-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* SOV Score */}
        <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl flex flex-col justify-between">
          <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">SOV SCORE</p>
          <div className="flex items-baseline justify-between mt-2">
            <p className="font-headline text-2xl font-bold text-primary">{activePromptData.sovScore}%</p>
            <span className="text-secondary text-[11px] font-mono font-bold flex items-center gap-0.5">
              <span>+4.2%</span>
              <TrendingUp className="w-3.5 h-3.5 text-secondary" />
            </span>
          </div>
        </div>

        {/* Avg. Rank */}
        <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl flex flex-col justify-between">
          <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">AVG. RANK</p>
          <div className="flex items-baseline justify-between mt-2">
            <p className="font-headline text-2xl font-bold text-on-surface">{activePromptData.avgRank}</p>
            <span className="text-on-surface-variant text-[10px]">Top 3 consistent</span>
          </div>
        </div>

        {/* Mentions */}
        <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl flex flex-col justify-between">
          <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">MENTIONS</p>
          <div className="flex items-baseline justify-between mt-2">
            <p className="font-headline text-2xl font-bold text-on-surface">{activePromptData.mentionsCount}</p>
            <span className="text-on-surface-variant text-[10px]">Engines reached</span>
          </div>
        </div>

        {/* Sentiment score */}
        <div className="bg-surface-container border border-outline-variant/60 p-4 rounded-xl flex flex-col justify-between">
          <p className="font-mono text-[9px] text-on-surface-variant mb-1 uppercase tracking-wider font-semibold">SENTIMENT</p>
          <div className="flex items-baseline justify-between mt-2">
            <p className="font-headline text-2xl font-bold text-secondary">{activePromptData.sentimentScore}</p>
            
            {/* Sentiment small visual meters */}
            <div className="flex gap-0.5 h-4 items-end">
              <div className="w-1 bg-secondary h-full rounded-t"></div>
              <div className="w-1 bg-secondary h-3 rounded-t"></div>
              <div className="w-1 bg-secondary h-4 rounded-t"></div>
            </div>
          </div>
        </div>

      </section>

      {/* Main timeline filters hub header */}
      <section id="responses-timeline-filter-deck" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div className="flex items-center gap-4 flex-wrap">
          <h3 className="font-headline text-md font-bold text-on-surface">AI Dispatcher Responses</h3>
          
          <div className="flex bg-surface-container rounded-lg p-1 border border-outline-variant text-[10px] font-mono tracking-wider uppercase font-bold">
            <button 
              onClick={() => setSortOrder('chronological')}
              className={`px-3 py-1 rounded ${sortOrder === 'chronological' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Chronological
            </button>
            <button 
              onClick={() => setSortOrder('rank')}
              className={`px-3 py-1 rounded ${sortOrder === 'rank' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              By Rank
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-on-surface-variant font-mono uppercase">Filter by Engine:</span>
          <select 
            value={selectedEngineFilter} 
            onChange={(e) => setSelectedEngineFilter(e.target.value)}
            className="bg-surface-container-low border border-outline-variant/60 rounded-lg px-2.5 py-1 text-xs text-on-surface focus:border-primary outline-none"
          >
            <option>All Models</option>
            <option>GPT-4o</option>
            <option>Gemini 1.5</option>
            <option>Claude 3.5</option>
          </select>
        </div>
      </section>

      {/* Standard vertical Timeline timeline */}
      <section id="chronological-timeline" className="space-y-6 relative before:absolute before:left-8 before:top-0 before:bottom-0 before:w-px before:bg-outline-variant/30">
        
        {filteredResponses.length === 0 ? (
          <div className="p-8 text-center bg-surface-container-low border border-outline-variant rounded-xl max-w-xl mx-auto space-y-2">
            <EyeOff className="w-8 h-8 text-outline mx-auto" />
            <h4 className="text-sm font-semibold text-on-surface">No responses match filtering criteria</h4>
            <p className="text-xs text-on-surface-variant">Switch your engine filter selection or insert another search target.</p>
          </div>
        ) : (
          filteredResponses.map((response) => {
            const isMentioned = response.mentioned;
            const isExpanded = expandedResponseIds[response.id] ?? false;

            return (
              <div key={response.id} id={`timeline-row-${response.id}`} className="relative pl-12 sm:pl-16 transition-all duration-300">
                
                {/* Visual Timeline Spotting Dot */}
                <div 
                  className={`absolute left-7 sm:left-7.5 top-6 w-3 h-3 rounded-full border-2 border-[#000000] z-20 transition-all ${
                    isMentioned ? 'bg-primary status-glow' : 'bg-outline-variant'
                  }`}
                ></div>

                {/* Main Glass card container */}
                <div className={`bg-surface-container border border-outline-variant/65 rounded-xl overflow-hidden shadow-sm hover:border-primary/40 transition-colors ${
                  !isMentioned ? 'opacity-90 grayscale-[0.3]' : ''
                }`}>
                  
                  {/* Card Main Metadata Header bar */}
                  <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/20 bg-surface-container-low/60">
                    <div id="engine-model-creds" className="flex items-center gap-3 flex-wrap">
                      <span 
                        className="px-2.5 py-1 rounded flex items-center gap-1 font-bold text-xs border"
                        style={{ 
                          backgroundColor: `${response.engineColor}15`, 
                          borderColor: `${response.engineColor}30`,
                          color: response.engineColor 
                        }}
                      >
                        <Cpu className="w-3.5 h-3.5" />
                        <span>{response.engine}</span>
                      </span>

                      {/* Mention status dynamic marker pill */}
                      {isMentioned ? (
                        <div className="flex items-center gap-1 bg-secondary-container/10 border border-secondary/25 px-2.5 py-0.5 rounded-full text-secondary">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                          <span className="font-mono text-[9px] font-bold tracking-wider">MENTIONED</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 bg-outline-variant/10 border border-outline-variant/25 px-2.5 py-0.5 rounded-full text-outline">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline-variant"></span>
                          <span className="font-mono text-[9px] font-bold tracking-wider">NOT MENTIONED</span>
                        </div>
                      )}

                      {response.rank && (
                        <span className="text-xs font-semibold text-on-surface font-mono bg-surface-container px-2 py-0.5 border border-outline-variant/30 rounded">
                          Rank #{response.rank}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 font-mono text-[11px] text-outline">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 bg-surface-container-high text-on-surface`}>
                        <Smile className={`w-3.5 h-3.5 ${response.sentiment === 'Positive' ? 'text-secondary' : 'text-outline-variant'}`} />
                        <span>{response.sentiment}</span>
                      </span>
                      <span>{response.latency}</span>
                    </div>
                  </div>

                  {/* Dynamic conditional render if we didn't mention brand */}
                  {!isMentioned ? (
                    <div id="no-mention-card-body" className="p-6 flex flex-col items-center justify-center py-8 text-center bg-surface-container-low/20">
                      <EyeOff className="w-8 h-8 text-outline mb-2" />
                      <h4 className="font-headline text-on-surface-variant font-semibold text-sm">No Brand Mentions Found</h4>
                      <p className="text-xs text-on-surface-variant/80 max-w-md leading-relaxed mt-1">
                        The {response.engine} model provided general answers without naming physical hardware matching your target queries.
                      </p>
                      
                      {/* View generic response interaction toggle */}
                      <button 
                        onClick={() => toggleExpandResponse(response.id)}
                        className="mt-4 text-primary text-xs font-bold hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <span>{isExpanded ? 'Hide Generic Response text' : 'View Generic Response text'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>

                      {isExpanded && (
                        <div className="w-full max-w-xl text-left bg-surface-container-lowest border border-outline-variant/40 p-3 rounded-lg font-mono text-outline text-[11px] leading-relaxed mt-4">
                          {response.rawResponse}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Double side main view data grids */
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      
                      {/* Left: Top citation lists & entities extraction */}
                      <div className="space-y-4">
                        
                        {/* Publications citations list links */}
                        <div>
                          <p className="font-mono text-[9px] text-on-surface-variant mb-1.5 uppercase font-semibold">TOP CITATIONS</p>
                          <div className="space-y-1.5">
                            {response.citations.map((cit, cIdx) => (
                              <div 
                                key={cIdx} 
                                onClick={() => { if (cit.url) window.open(cit.url, '_blank'); }}
                                className="flex items-center justify-between p-2 bg-surface-container-lowest hover:bg-surface-container-high rounded border border-outline-variant/30 group cursor-pointer transition-colors"
                              >
                                <div className="flex items-center gap-2 overflow-hidden flex-1 select-none">
                                  <LinkIcon className="w-3.5 h-3.5 text-primary shrink-0" />
                                  <span className="text-xs text-on-surface truncate pr-2 font-mono">{cit.url}</span>
                                </div>
                                <ExternalLink className="w-3 h-3 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* NLP Brand Entities parsing */}
                        <div>
                          <p className="font-mono text-[9px] text-on-surface-variant mb-1.5 uppercase font-semibold">EXTRACTION META</p>
                          <div className="flex flex-wrap gap-1.5">
                            {response.extractionMeta.map((tag) => (
                              <span 
                                key={tag} 
                                className="px-2.5 py-0.5 bg-surface-container-high rounded-full text-[10px] text-on-surface border border-outline-variant/30 font-mono font-medium"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: raw completion blocks */}
                      <div className="relative">
                        <p className="font-mono text-[9px] text-on-surface-variant mb-1.5 uppercase font-semibold">RAW RESPONSE DIRECT COMPLETE</p>
                        <div 
                          className={`bg-surface-container-lowest border border-outline-variant/50 p-3.5 rounded-lg font-mono text-outline leading-relaxed text-[11px] relative select-all transition-all duration-300 overflow-hidden ${
                            isExpanded ? 'h-auto max-h-none' : 'h-32'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{response.rawResponse}</p>
                          
                          {/* Absolute gradient overlay with collapse trigger */}
                          <div className={`absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface-container-lowest to-transparent flex items-end justify-center pb-1.5 ${
                            isExpanded ? 'relative bg-none h-6 mt-2 pt-0 pb-0' : ''
                          }`}>
                            <button 
                              onClick={() => toggleExpandResponse(response.id)}
                              className="text-primary text-[10px] font-bold flex items-center gap-1 hover:underline cursor-pointer bg-surface-container-lowest/80 px-3 py-1 rounded border border-outline-variant/40"
                            >
                              <span>{isExpanded ? 'COLLAPSE RESPONSE' : 'EXPAND FULL RESPONSE'}</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}

      </section>

      {/* Grid imagery sections */}
      <section id="imagery-interactive-grids" className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
        
        {/* Trend Analysis Card */}
        <div className="relative rounded-xl overflow-hidden h-44 group border border-outline-variant/60">
          <img 
            alt="Visual Trend Analysis background" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDpfwoj2uOSoyVyMM9AGlWSWilEdiFPnm8MOo3aq0BZb_4WBEy-UL36esSxarZ1kZSjr-hvxrQZCLCW7BJg08Vcy-Pt5Ghz5V7YANwiRrgLJqGqIaYgTy9Mmw7oS-_WUEvrUzcZtknrobl8DPHXfwGHhzch3aOsvd6d-blkC4_bU0wf_hp0xQX1jj_ADZXyPijEgBbwwwgAOy2hb__LrqB0q2HOJBXw3n4ad42IEbzXrKrWbGPqq6fe87cFKC2cYSZbmMV2S2op7b0"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 brightness-75 select-none"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent flex flex-col justify-end p-4">
            <h5 className="text-on-surface font-extrabold text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary shrink-0 animate-pulse" />
              <span>Trend Analysis telemetry</span>
            </h5>
            <p className="text-[11px] text-on-surface-variant font-mono mt-0.5 font-semibold">Mention share velocity increased by 12% globally</p>
          </div>
        </div>

        {/* SOV Heatmap Card */}
        <div className="relative rounded-xl overflow-hidden h-44 group border border-outline-variant/60">
          <img 
            alt="Market share visualization background" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXu_m7uIxvUURGYkt7nZww71_aR18gQie4HuP54m7mNna8sgwJR9vaJhHHsilS58bkfnv6KUk60wLckArunhGNLds5wdpf5X495JAXtod2V88iGH8LCCXbdQFF0IPFDXT4AoC-87_P0m2__Xtoxn5lgBT-VZjgITS_QdJ81MBLJFHOuSOJiXb2-5tuXD7x9oq8tj2QMwa042-76LigcLzop9jDzwVEWIIokCZU6Ph6Rmv6oeXshpVtRRLXH7F51YEZ353vVgb7Z80LM"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 brightness-75 select-none"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent flex flex-col justify-end p-4">
            <h5 className="text-on-surface font-extrabold text-sm flex items-center gap-1.5">
              <Award className="w-4 h-4 text-secondary shrink-0" />
              <span>GEO Score Heatmaps</span>
            </h5>
            <p className="text-[11px] text-on-surface-variant font-mono mt-0.5 font-semibold">Regional semantic recommendation parity validated</p>
          </div>
        </div>

      </section>

    </div>
  );
}
