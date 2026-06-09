const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = (payload as { error?: string }).error ?? `HTTP ${response.status}`;
    throw new Error(message);
  }
  return payload as T;
}

export interface ApiCampaign {
  id: string;
  brand_name: string;
  competitors: string[];
  prompts: string[];
  cron_schedule: string;
  models: Array<'openai' | 'gemini' | 'deepseek'>;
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

export const api = {
  health: () => request<{ status: string }>('/health'),

  listCampaigns: () => request<{ campaigns: ApiCampaign[] }>('/campaigns'),

  createCampaign: (body: {
    brand_name: string;
    competitors?: string[];
    prompts?: string[];
    cron_schedule?: string;
    models?: Array<'openai' | 'gemini' | 'deepseek'>;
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
    models: Array<'openai' | 'gemini' | 'deepseek'>;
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

  getResults: (id: string, page = 1, size = 50) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    return request<{ items: SovResultItem[]; total: number }>(`/campaigns/${id}/results?${params}`);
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
