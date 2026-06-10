export type Sentiment = 'Positive' | 'Neutral' | 'Negative';
export type RunStatus = 'pending' | 'running' | 'done' | 'failed';
export type ResultRunStatus = 'done' | 'failed' | 'cached';
export type AiModel = 'openai' | 'gemini' | 'deepseek' | 'perplexity' | 'qwen' | 'doubao';

export interface CitationItem {
  domain: string;
  url: string;
}

export interface CampaignRow {
  id: string;
  brand_name: string;
  competitors: string;
  cron_schedule: string;
  models: string;
  is_active: number;
  deleted_at: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CampaignPromptRow {
  id: number;
  campaign_id: string;
  prompt_text: string;
  is_active: number;
}

export interface CampaignRunRow {
  id: string;
  campaign_id: string;
  status: RunStatus;
  started_at: string | null;
  finished_at: string | null;
  error_message: string | null;
}

export interface SovResultRow {
  id: number;
  timestamp: string;
  campaign_id: string;
  model_name: string;
  prompt_text: string;
  is_mentioned: number;
  mention_rank: number;
  citations: string | null;
  sentiment: Sentiment | null;
  run_status: ResultRunStatus;
  raw_response: string | null;
  run_id: string | null;
}

export interface CampaignDTO {
  id: string;
  brand_name: string;
  competitors: string[];
  prompts: string[];
  cron_schedule: string;
  models: AiModel[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_run_status?: RunStatus | null;
  last_run_at?: string | null;
}

export interface CreateCampaignBody {
  brand_name: string;
  competitors?: string[];
  prompts?: string[];
  cron_schedule?: string;
  models?: AiModel[];
  is_active?: boolean;
}

export interface UpdateCampaignBody {
  brand_name?: string;
  competitors?: string[];
  prompts?: string[];
  cron_schedule?: string;
  models?: AiModel[];
  is_active?: boolean;
}

export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  ENVIRONMENT: string;
  API_TOKEN?: string;
  JWT_SECRET?: string;
  OPENAI_API_KEY?: string;
  GEMINI_API_KEY?: string;
  DEEPSEEK_API_KEY?: string;
  PERPLEXITY_API_KEY?: string;
  DASHSCOPE_API_KEY?: string;
  DASHSCOPE_MODEL?: string;
  DOUBAO_API_KEY?: string;
  DOUBAO_MODEL?: string;
  CF_ACCOUNT_ID?: string;
  CF_AI_GATEWAY_ID?: string;
  CF_AIG_CACHE_TTL?: string;
  ENABLE_WEB_SEARCH?: string;
  SLACK_WEBHOOK_URL?: string;
}

export const DEFAULT_MODELS: AiModel[] = ['openai', 'gemini', 'deepseek'];
export const MAX_COMPETITORS = 5;
export const MAX_PROMPTS = 50;
