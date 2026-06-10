/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TabType {
  Overview = 'overview',
  Dashboard = 'dashboard',
  Engines = 'engines',
  Keywords = 'keywords',
  Alerts = 'alerts',
  Settings = 'settings',
  Profile = 'profile',
}

export interface MetricCard {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  progress: number;
}

export interface Campaign {
  id: string;
  targetBrand: string;
  competitors: string[];
  status: 'Active' | 'Idle' | 'Quota Alert';
  nodesCount: number;
  promptsCount: number;
  lastRun: string;
  prompts?: string[];
  isActive?: boolean;
  cronSchedule?: string;
  models?: Array<'openai' | 'gemini' | 'deepseek' | 'perplexity' | 'qwen' | 'doubao'>;
}

export interface LogItem {
  id: string;
  model: string;
  campaign: string;
  status: 'SUCCESS' | 'FAILED';
  message: string;
  timestamp: string;
  latency: string;
}

export interface EngineItem {
  id: string;
  name: string;
  sub: string;
  enabled: boolean;
  type: 'ChatGPT' | 'Gemini' | 'DeepSeek' | 'Perplexity';
  icon: string;
}

export interface Citation {
  title?: string;
  url: string;
}

export interface ModelResponse {
  id: string;
  modelId?: string;
  engine: string;
  engineColor: string;
  mentioned: boolean;
  rank: number | null;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  citations: Citation[];
  extractionMeta: string[];
  rawResponse: string;
  latency: string;
}

export interface PromptAnalysis {
  id: string;
  prompt: string;
  lastSync: string;
  sovScore: number;
  avgRank: string;
  mentionsCount: string;
  sentimentScore: number;
  responses: ModelResponse[];
}
