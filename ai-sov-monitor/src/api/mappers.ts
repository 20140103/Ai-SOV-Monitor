import type { PromptAnalysis, ModelResponse } from '../types';
import type { SovResultItem } from './client';
import { MODEL_DISPLAY, type AiModelId } from '../constants/aiModels';

const MODEL_META: Record<string, { label: string; color: string }> = Object.fromEntries(
  (Object.entries(MODEL_DISPLAY) as [AiModelId, (typeof MODEL_DISPLAY)[AiModelId]][]).map(
    ([key, meta]) => [key, { label: meta.label, color: meta.color }],
  ),
);

function parseCitations(raw: string | null): Array<{ url: string }> {
  if (!raw) return [];
  try {
    const items = JSON.parse(raw) as Array<{ url?: string; domain?: string }>;
    return items.filter((item) => item.url).map((item) => ({ url: item.url! }));
  } catch {
    return [];
  }
}

function sentimentScore(items: SovResultItem[]): number {
  const mentioned = items.filter((item) => item.is_mentioned === 1);
  if (mentioned.length === 0) return 0;
  const weights = { Positive: 100, Neutral: 50, Negative: 0 };
  const sum = mentioned.reduce(
    (acc, item) => acc + (weights[item.sentiment ?? 'Neutral'] ?? 50),
    0,
  );
  return Math.round(sum / mentioned.length);
}

export function mapResultToModelResponse(item: SovResultItem): ModelResponse {
  const meta = MODEL_META[item.model_name] ?? { label: item.model_name, color: '#888888' };
  return {
    id: String(item.id),
    modelId: item.model_name,
    engine: meta.label,
    engineColor: meta.color,
    mentioned: item.is_mentioned === 1,
    rank: item.mention_rank > 0 ? item.mention_rank : null,
    sentiment: item.sentiment ?? 'Neutral',
    citations: parseCitations(item.citations),
    extractionMeta: item.is_mentioned === 1 ? [`Rank #${item.mention_rank || '—'}`] : [],
    rawResponse: item.raw_response ?? '',
    latency: item.timestamp,
  };
}

export function buildPromptAnalysis(prompt: string, items: SovResultItem[]): PromptAnalysis {
  const responses = items.map(mapResultToModelResponse);
  const total = items.length;
  const mentions = items.filter((item) => item.is_mentioned === 1).length;
  const ranks = items
    .filter((item) => item.mention_rank > 0)
    .map((item) => item.mention_rank);
  const avgRank =
    ranks.length > 0
      ? `#${(ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(1)}`
      : '—';
  const lastSync = items[0]?.timestamp ?? 'Never';

  return {
    id: `prmt-${prompt.slice(0, 24).replace(/\s+/g, '-').toLowerCase()}`,
    prompt,
    lastSync,
    sovScore: total > 0 ? Math.round((mentions / total) * 100) : 0,
    avgRank,
    mentionsCount: `${mentions}/${total}`,
    sentimentScore: sentimentScore(items),
    responses,
  };
}

export function groupResultsByPrompt(items: SovResultItem[]): Map<string, SovResultItem[]> {
  const map = new Map<string, SovResultItem[]>();
  for (const item of items) {
    const list = map.get(item.prompt_text) ?? [];
    list.push(item);
    map.set(item.prompt_text, list);
  }
  for (const [, list] of map) {
    list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }
  return map;
}

export function computeDashboardKpis(items: SovResultItem[]) {
  const total = items.length;
  const mentions = items.filter((item) => item.is_mentioned === 1).length;
  const ranks = items.filter((item) => item.mention_rank > 0).map((item) => item.mention_rank);
  const avgRank =
    ranks.length > 0 ? `#${(ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(1)}` : '—';
  const withCitations = items.filter((item) => {
    try {
      const c = JSON.parse(item.citations ?? '[]') as unknown[];
      return c.length > 0;
    } catch {
      return false;
    }
  }).length;

  return {
    totalMentions: mentions,
    totalQueries: total,
    mentionRate: total > 0 ? Math.round((mentions / total) * 100) : 0,
    avgRank,
    sentimentScore: sentimentScore(items),
    citationCoverage: total > 0 ? Math.round((withCitations / total) * 100) : 0,
  };
}
