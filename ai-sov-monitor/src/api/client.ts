/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const TOKEN_KEY = 'ai_sov_token';
const USER_KEY = 'ai_sov_user';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
}

let authToken: string | null =
  typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;

export function getAuthToken(): string | null {
  return authToken;
}

export function setAuthToken(token: string | null): void {
  authToken = token;
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser | null): void {
  if (typeof window !== 'undefined') {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new Error('API_UNAVAILABLE');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 502 || response.status === 503) {
      throw new Error('API_UNAVAILABLE');
    }
    const message = (payload as { error?: string }).error ?? `HTTP ${response.status}`;
    throw new Error(message);
  }
  return payload as T;
}

/** Dev helper: ping API health endpoint */
export async function checkApiHealth(): Promise<boolean> {
  try {
    await request<{ status: string }>('/health');
    return true;
  } catch {
    return false;
  }
}

export interface ApiCampaign {
  id: string;
  brand_name: string;
  competitors: string[];
  prompts: string[];
  cron_schedule: string;
  models: Array<'openai' | 'gemini' | 'deepseek' | 'perplexity' | 'qwen' | 'doubao'>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_run_status?: string | null;
  last_run_at?: string | null;
}

export interface SovTrendPoint {
  date: string;
  model_name: string;
  mention_rate: number;
  total: number;
  mentions: number;
}

export interface CompetitorPoint {
  brand: string;
  mention_count: number;
}

export interface CitationPoint {
  domain: string;
  count: number;
  urls: string[];
}

export interface SovResultItem {
  id: number;
  timestamp: string;
  campaign_id: string;
  model_name: string;
  prompt_text: string;
  is_mentioned: number;
  mention_rank: number;
  citations: string | null;
  sentiment: 'Positive' | 'Neutral' | 'Negative' | null;
  run_status: string;
  raw_response: string | null;
}

export interface AlertItem {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  type: 'scan_failed' | 'sov_drop' | 'low_mention_rate' | 'missing_scan' | 'competitor_surge';
  title: string;
  message: string;
  timestamp: string;
  metrics?: Record<string, number | string>;
}

export const api = {
  register: (body: { email: string; password: string; name?: string }) =>
    request<{ user: AuthUser; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ user: AuthUser; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  me: () => request<{ user: AuthUser }>('/auth/me'),

  updateProfile: (body: { name?: string | null }) =>
    request<{ user: AuthUser }>('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  changePassword: (body: { current_password: string; new_password: string }) =>
    request<{ success: boolean }>('/auth/password', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  health: () => request<{ status: string }>('/health'),

  listCampaigns: () => request<{ campaigns: ApiCampaign[] }>('/campaigns'),

  createCampaign: (body: {
    brand_name: string;
    competitors?: string[];
    prompts?: string[];
    cron_schedule?: string;
    models?: Array<'openai' | 'gemini' | 'deepseek' | 'perplexity' | 'qwen' | 'doubao'>;
    is_active?: boolean;
  }) =>
    request<{ campaign: ApiCampaign }>('/campaigns', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateCampaign: (id: string, body: Partial<{
    brand_name: string;
    competitors: string[];
    prompts: string[];
    cron_schedule: string;
    models: Array<'openai' | 'gemini' | 'deepseek' | 'perplexity' | 'qwen' | 'doubao'>;
    is_active: boolean;
  }>) =>
    request<{ campaign: ApiCampaign }>(`/campaigns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  deleteCampaign: (id: string) =>
    request<{ success: boolean }>(`/campaigns/${id}`, { method: 'DELETE' }),

  runCampaign: (id: string) =>
    request<{ campaign_id: string; runId: string; tasks: number; failures: number }>(
      `/campaigns/${id}/run`,
      { method: 'POST' },
    ),

  getSovTrend: (id: string, days = 30, model?: string) => {
    const params = new URLSearchParams({ days: String(days) });
    if (model) params.set('model', model);
    return request<{ trend: SovTrendPoint[] }>(`/campaigns/${id}/sov?${params}`);
  },

  getCompetitors: (id: string, days = 30, model?: string) => {
    const params = new URLSearchParams({ days: String(days) });
    if (model) params.set('model', model);
    return request<{ brands: CompetitorPoint[] }>(`/campaigns/${id}/competitors?${params}`);
  },

  getCitations: (id: string, days = 30, limit = 50) => {
    const params = new URLSearchParams({ days: String(days), limit: String(limit) });
    return request<{ citations: CitationPoint[] }>(`/campaigns/${id}/citations?${params}`);
  },

  getResults: (
    id: string,
    options: { page?: number; size?: number; model?: string; mentioned?: boolean; date?: string; prompt?: string } = {},
  ) => {
    const params = new URLSearchParams({
      page: String(options.page ?? 1),
      size: String(options.size ?? 50),
    });
    if (options.model) params.set('model', options.model);
    if (options.mentioned === true) params.set('mentioned', 'true');
    if (options.mentioned === false) params.set('mentioned', 'false');
    if (options.date) params.set('date', options.date);
    if (options.prompt) params.set('prompt', options.prompt);
    return request<{ items: SovResultItem[]; total: number }>(`/campaigns/${id}/results?${params}`);
  },

  getStatus: (id: string) =>
    request<{
      campaign_id: string;
      status: string;
      run_id: string | null;
      started_at: string | null;
      finished_at: string | null;
      error_message: string | null;
    }>(`/campaigns/${id}/status`),

  getAlerts: (id: string) =>
    request<{
      campaign_id: string;
      brand_name: string;
      slack_configured: boolean;
      alerts: AlertItem[];
    }>(`/campaigns/${id}/alerts`),

  testSlackWebhook: (id: string) =>
    request<{ success: boolean; message: string }>(`/campaigns/${id}/alerts/test-slack`, {
      method: 'POST',
    }),

  getPromptTemplates: () =>
    request<{ templates: Array<{ id: string; category: string; category_zh: string; prompts: string[] }> }>(
      '/prompt-templates',
    ),

  exportResultsCsv: async (id: string, days = 30): Promise<void> => {
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const response = await fetch(`${API_BASE}/campaigns/${id}/results/export?days=${days}`, { headers });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error((payload as { error?: string }).error ?? `HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${id}-results.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  },
};

export function mapCampaignToUi(campaign: ApiCampaign) {
  const status =
    campaign.last_run_status === 'failed'
      ? 'Quota Alert'
      : campaign.is_active
        ? 'Active'
        : 'Idle';

  return {
    id: campaign.id,
    targetBrand: campaign.brand_name,
    competitors: campaign.competitors,
    status: status as 'Active' | 'Idle' | 'Quota Alert',
    nodesCount: campaign.models.length,
    promptsCount: campaign.prompts.length,
    lastRun: campaign.last_run_at ?? 'Never',
    models: campaign.models,
    prompts: campaign.prompts,
    cronSchedule: campaign.cron_schedule,
    isActive: campaign.is_active,
  };
}
