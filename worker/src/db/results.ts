import { buildGatewayUrl, gatewayCacheHeaders } from '../services/gateway';
import type { AiModel, CitationItem, Env, Sentiment, SovResultRow } from '../types';

const URL_REGEX = /https?:\/\/[^\s)\]"'<>]+/gi;
const LIST_ITEM_REGEX = /^\s*(?:\d+[\.\)]|[-*•])\s+(.+)$/gm;

export function extractCitations(text: string): CitationItem[] {
  const matches = text.match(URL_REGEX) ?? [];
  const seen = new Set<string>();
  const citations: CitationItem[] = [];

  for (const rawUrl of matches) {
    const url = rawUrl.replace(/[.,;]+$/, '');
    if (seen.has(url)) continue;
    seen.add(url);
    try {
      const domain = new URL(url).hostname.replace(/^www\./, '');
      citations.push({ domain, url });
    } catch {
      // skip invalid URLs
    }
  }
  return citations;
}

export function detectMention(text: string, brandName: string): boolean {
  if (!brandName.trim()) return false;
  const escaped = brandName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(escaped, 'i').test(text);
}

export function detectMentionRank(text: string, brandName: string): number {
  if (!detectMention(text, brandName)) return 0;

  const lines = text.split('\n');
  let listRank = 0;

  for (const line of lines) {
    const numbered = line.match(/^\s*(\d+)[\.\)]\s+/);
    if (numbered) {
      listRank = Number(numbered[1]);
      if (detectMention(line, brandName)) return listRank;
    }
  }

  const globalMatches = [...text.matchAll(LIST_ITEM_REGEX)];
  for (let i = 0; i < globalMatches.length; i++) {
    const itemText = globalMatches[i][1] ?? '';
    if (detectMention(itemText, brandName)) return i + 1;
  }

  return listRank || 1;
}

export function countBrandMentions(text: string, brandName: string): number {
  if (!text || !brandName.trim()) return 0;
  const escaped = brandName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matches = text.match(new RegExp(escaped, 'gi'));
  return matches?.length ?? 0;
}

export function extractBrandContext(text: string, brandName: string, radius = 200): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(brandName.toLowerCase());
  if (idx === -1) return text.slice(0, radius * 2);
  const start = Math.max(0, idx - radius);
  const end = Math.min(text.length, idx + brandName.length + radius);
  return text.slice(start, end);
}

export async function analyzeSentiment(
  env: Env,
  brandName: string,
  context: string,
): Promise<Sentiment> {
  if (!env.OPENAI_API_KEY) return 'Neutral';

  const prompt = `Analyze sentiment toward brand "${brandName}" in this excerpt. Reply ONLY with JSON: {"sentiment":"Positive|Neutral|Negative","reason":"..."}\n\n${context}`;

  try {
    const gatewayUrl = buildGatewayUrl(env, 'openai', '/chat/completions');
    const url = gatewayUrl ?? 'https://api.openai.com/v1/chat/completions';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
        ...gatewayCacheHeaders(env, false),
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) return 'Neutral';
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content ?? '';
    const parsed = JSON.parse(content) as { sentiment?: Sentiment };
    if (parsed.sentiment === 'Positive' || parsed.sentiment === 'Negative') {
      return parsed.sentiment;
    }
    return 'Neutral';
  } catch {
    return 'Neutral';
  }
}

export async function findRecentCachedResult(
  db: D1Database,
  campaignId: string,
  modelName: string,
  promptText: string,
): Promise<{ raw_response: string; sentiment: Sentiment | null } | null> {
  return db
    .prepare(
      `SELECT raw_response, sentiment FROM sov_results
       WHERE campaign_id = ?
         AND model_name = ?
         AND prompt_text = ?
         AND run_status IN ('done', 'cached')
         AND timestamp >= datetime('now', '-1 day')
       ORDER BY timestamp DESC
       LIMIT 1`,
    )
    .bind(campaignId, modelName, promptText)
    .first<{ raw_response: string; sentiment: Sentiment | null }>();
}

export async function insertSovResult(
  env: Env,
  input: {
    campaignId: string;
    modelName: AiModel;
    promptText: string;
    brandName: string;
    rawResponse: string;
    runId: string;
    runStatus: 'done' | 'failed' | 'cached';
    sentiment?: Sentiment | null;
  },
): Promise<void> {
  const isMentioned = detectMention(input.rawResponse, input.brandName);
  const mentionRank = isMentioned ? detectMentionRank(input.rawResponse, input.brandName) : 0;
  const citations = extractCitations(input.rawResponse);
  let sentiment: Sentiment | null = input.sentiment ?? null;

  if (isMentioned && !sentiment) {
    const context = extractBrandContext(input.rawResponse, input.brandName);
    sentiment = await analyzeSentiment(env, input.brandName, context);
  } else if (!isMentioned) {
    sentiment = 'Neutral';
  }

  await env.DB
    .prepare(
      `INSERT INTO sov_results (
         timestamp, campaign_id, model_name, prompt_text,
         is_mentioned, mention_rank, citations, sentiment,
         run_status, raw_response, run_id
       ) VALUES (datetime('now'), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      input.campaignId,
      input.modelName,
      input.promptText,
      isMentioned ? 1 : 0,
      mentionRank,
      JSON.stringify(citations),
      sentiment,
      input.runStatus,
      input.rawResponse,
      input.runId,
    )
    .run();
}

export async function querySovTrend(
  db: D1Database,
  campaignId: string,
  days: number,
  model?: string,
): Promise<Array<{ date: string; model_name: string; mention_rate: number; total: number; mentions: number }>> {
  const params: Array<string | number> = [campaignId, days];
  let modelFilter = '';
  if (model) {
    modelFilter = 'AND model_name = ?';
    params.push(model);
  }

  const result = await db
    .prepare(
      `SELECT
         substr(timestamp, 1, 10) AS date,
         model_name,
         COUNT(*) AS total,
         SUM(is_mentioned) AS mentions,
         ROUND(SUM(is_mentioned) * 100.0 / COUNT(*), 2) AS mention_rate
       FROM sov_results
       WHERE campaign_id = ?
         AND run_status IN ('done', 'cached')
         AND timestamp >= datetime('now', '-' || ? || ' days')
         ${modelFilter}
       GROUP BY substr(timestamp, 1, 10), model_name
       ORDER BY date ASC, model_name ASC`,
    )
    .bind(...params)
    .all<{ date: string; model_name: string; total: number; mentions: number; mention_rate: number }>();

  return result.results ?? [];
}

export async function queryCompetitorComparison(
  db: D1Database,
  campaignId: string,
  brandName: string,
  competitors: string[],
  days: number,
  model?: string,
): Promise<Array<{ brand: string; mention_count: number }>> {
  const params: Array<string | number> = [campaignId, days];
  let modelFilter = '';
  if (model) {
    modelFilter = 'AND model_name = ?';
    params.push(model);
  }

  const rows = await db
    .prepare(
      `SELECT raw_response, is_mentioned
       FROM sov_results
       WHERE campaign_id = ?
         AND run_status IN ('done', 'cached')
         AND timestamp >= datetime('now', '-' || ? || ' days')
         ${modelFilter}`,
    )
    .bind(...params)
    .all<{ raw_response: string | null; is_mentioned: number }>();

  const counts = new Map<string, number>();
  counts.set(brandName, 0);
  for (const competitor of competitors) counts.set(competitor, 0);

  for (const row of rows.results ?? []) {
    if (row.is_mentioned === 1) {
      counts.set(brandName, (counts.get(brandName) ?? 0) + 1);
    }
    const text = row.raw_response ?? '';
    for (const competitor of competitors) {
      if (countBrandMentions(text, competitor) > 0) {
        counts.set(competitor, (counts.get(competitor) ?? 0) + 1);
      }
    }
  }

  return [...counts.entries()].map(([brand, mention_count]) => ({ brand, mention_count }));
}

export async function queryCitationLeaderboard(
  db: D1Database,
  campaignId: string,
  days: number,
  limit: number,
): Promise<Array<{ domain: string; count: number; urls: string[] }>> {
  const result = await db
    .prepare(
      `SELECT citations FROM sov_results
       WHERE campaign_id = ?
         AND run_status IN ('done', 'cached')
         AND citations IS NOT NULL
         AND timestamp >= datetime('now', '-' || ? || ' days')`,
    )
    .bind(campaignId, days)
    .all<{ citations: string }>();

  const domainMap = new Map<string, { count: number; urls: Set<string> }>();

  for (const row of result.results ?? []) {
    try {
      const items = JSON.parse(row.citations) as CitationItem[];
      for (const item of items) {
        const entry = domainMap.get(item.domain) ?? { count: 0, urls: new Set<string>() };
        entry.count += 1;
        entry.urls.add(item.url);
        domainMap.set(item.domain, entry);
      }
    } catch {
      // ignore malformed citation JSON
    }
  }

  return [...domainMap.entries()]
    .map(([domain, value]) => ({
      domain,
      count: value.count,
      urls: [...value.urls],
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function queryPromptResults(
  db: D1Database,
  campaignId: string,
  page: number,
  size: number,
  filters: { model?: string; mentioned?: boolean; date?: string; prompt?: string },
): Promise<{ items: SovResultRow[]; total: number }> {
  const where: string[] = ['campaign_id = ?'];
  const params: Array<string | number> = [campaignId];

  if (filters.model) {
    where.push('model_name = ?');
    params.push(filters.model);
  }
  if (filters.mentioned !== undefined) {
    where.push('is_mentioned = ?');
    params.push(filters.mentioned ? 1 : 0);
  }
  if (filters.date) {
    where.push("substr(timestamp, 1, 10) = ?");
    params.push(filters.date);
  }
  if (filters.prompt) {
    where.push('prompt_text = ?');
    params.push(filters.prompt);
  }

  const whereClause = where.join(' AND ');
  const offset = (page - 1) * size;

  const totalResult = await db
    .prepare(`SELECT COUNT(*) AS total FROM sov_results WHERE ${whereClause}`)
    .bind(...params)
    .first<{ total: number }>();

  const itemsResult = await db
    .prepare(
      `SELECT * FROM sov_results
       WHERE ${whereClause}
       ORDER BY timestamp DESC
       LIMIT ? OFFSET ?`,
    )
    .bind(...params, size, offset)
    .all<SovResultRow>();

  return {
    items: itemsResult.results ?? [],
    total: totalResult?.total ?? 0,
  };
}

export async function hasResultsForToday(db: D1Database, campaignId: string): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS count FROM sov_results
       WHERE campaign_id = ?
         AND substr(timestamp, 1, 10) = substr(datetime('now'), 1, 10)`,
    )
    .bind(campaignId)
    .first<{ count: number }>();
  return (row?.count ?? 0) > 0;
}

function escapeCsvField(value: string | number | null | undefined): string {
  const text = String(value ?? '');
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export async function exportResultsCsv(
  db: D1Database,
  campaignId: string,
  days: number,
): Promise<string> {
  const result = await db
    .prepare(
      `SELECT timestamp, model_name, prompt_text, is_mentioned, mention_rank, sentiment, run_status, citations
       FROM sov_results
       WHERE campaign_id = ?
         AND run_status IN ('done', 'cached', 'failed')
         AND timestamp >= datetime('now', '-' || ? || ' days')
       ORDER BY timestamp DESC`,
    )
    .bind(campaignId, days)
    .all<{
      timestamp: string;
      model_name: string;
      prompt_text: string;
      is_mentioned: number;
      mention_rank: number;
      sentiment: string | null;
      run_status: string;
      citations: string | null;
    }>();

  const header =
    'timestamp,model_name,prompt_text,is_mentioned,mention_rank,sentiment,run_status,citations';
  const lines = (result.results ?? []).map((row) =>
    [
      escapeCsvField(row.timestamp),
      escapeCsvField(row.model_name),
      escapeCsvField(row.prompt_text),
      row.is_mentioned,
      row.mention_rank,
      escapeCsvField(row.sentiment),
      escapeCsvField(row.run_status),
      escapeCsvField(row.citations),
    ].join(','),
  );

  return [header, ...lines].join('\n');
}
