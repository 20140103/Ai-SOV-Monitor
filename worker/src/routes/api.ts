import {
  createCampaign,
  getCampaignById,
  getLatestRunForCampaign,
  listCampaigns,
  softDeleteCampaign,
  updateCampaign,
} from '../db/campaigns';
import {
  queryCitationLeaderboard,
  queryCompetitorComparison,
  queryPromptResults,
  querySovTrend,
} from '../db/results';
import { runCampaignScan, getCampaignStatus } from '../services/dispatcher';
import type { CreateCampaignBody, Env, UpdateCampaignBody } from '../types';
import { corsPreflight, error, json, parseJson, parsePath, requireAuth } from '../lib/http';

export async function handleApiRequest(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') return corsPreflight();

  const authError = requireAuth(request, env);
  if (authError) return authError;

  const url = new URL(request.url);
  const parts = parsePath(url);

  if (parts[0] !== 'api') {
    return error('Not Found', 404);
  }

  try {
    if (parts[1] === 'campaigns') {
      return handleCampaignRoutes(request, env, parts.slice(2), url);
    }
    if (parts[1] === 'health') {
      return json({ status: 'ok', environment: env.ENVIRONMENT });
    }
    return error('Not Found', 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    return error(message, message.includes('不存在') ? 404 : 400);
  }
}

async function handleCampaignRoutes(
  request: Request,
  env: Env,
  parts: string[],
  url: URL,
): Promise<Response> {
  if (parts.length === 0) {
    if (request.method === 'GET') {
      const campaigns = await listCampaigns(env.DB);
      return json({ campaigns });
    }
    if (request.method === 'POST') {
      const body = await parseJson<CreateCampaignBody>(request);
      if (!body) return error('Invalid JSON body');
      const campaign = await createCampaign(env.DB, body);
      return json({ campaign }, 201);
    }
    return error('Method Not Allowed', 405);
  }

  const campaignId = parts[0];
  const subResource = parts[1];

  if (!subResource) {
    if (request.method === 'GET') {
      const campaign = await getCampaignById(env.DB, campaignId);
      if (!campaign) return error('Campaign 不存在', 404);
      return json({ campaign });
    }
    if (request.method === 'PUT') {
      const body = await parseJson<UpdateCampaignBody>(request);
      if (!body) return error('Invalid JSON body');
      const campaign = await updateCampaign(env.DB, campaignId, body);
      if (!campaign) return error('Campaign 不存在', 404);
      return json({ campaign });
    }
    if (request.method === 'DELETE') {
      const deleted = await softDeleteCampaign(env.DB, campaignId);
      if (!deleted) return error('Campaign 不存在', 404);
      return json({ success: true });
    }
    return error('Method Not Allowed', 405);
  }

  const campaign = await getCampaignById(env.DB, campaignId);
  if (!campaign) return error('Campaign 不存在', 404);

  switch (subResource) {
    case 'sov': {
      if (request.method !== 'GET') return error('Method Not Allowed', 405);
      const days = Number(url.searchParams.get('days') ?? '30');
      const model = url.searchParams.get('model') ?? undefined;
      const trend = await querySovTrend(env.DB, campaignId, days, model);
      return json({ campaign_id: campaignId, days, model: model ?? null, trend });
    }
    case 'competitors': {
      if (request.method !== 'GET') return error('Method Not Allowed', 405);
      const days = Number(url.searchParams.get('days') ?? '30');
      const model = url.searchParams.get('model') ?? undefined;
      const brands = await queryCompetitorComparison(
        env.DB,
        campaignId,
        campaign.brand_name,
        campaign.competitors,
        days,
        model,
      );
      return json({ campaign_id: campaignId, days, model: model ?? null, brands });
    }
    case 'citations': {
      if (request.method !== 'GET') return error('Method Not Allowed', 405);
      const days = Number(url.searchParams.get('days') ?? '30');
      const limit = Number(url.searchParams.get('limit') ?? '50');
      const citations = await queryCitationLeaderboard(env.DB, campaignId, days, limit);
      return json({ campaign_id: campaignId, days, citations });
    }
    case 'results': {
      if (request.method !== 'GET') return error('Method Not Allowed', 405);
      const page = Number(url.searchParams.get('page') ?? '1');
      const size = Number(url.searchParams.get('size') ?? '50');
      const model = url.searchParams.get('model') ?? undefined;
      const mentionedParam = url.searchParams.get('mentioned');
      const mentioned =
        mentionedParam === 'true' ? true : mentionedParam === 'false' ? false : undefined;
      const date = url.searchParams.get('date') ?? undefined;
      const { items, total } = await queryPromptResults(env.DB, campaignId, page, size, {
        model,
        mentioned,
        date,
      });
      return json({ campaign_id: campaignId, page, size, total, items });
    }
    case 'run': {
      if (request.method !== 'POST') return error('Method Not Allowed', 405);
      const result = await runCampaignScan(env, campaignId);
      return json({ campaign_id: campaignId, ...result });
    }
    case 'status': {
      if (request.method !== 'GET') return error('Method Not Allowed', 405);
      const status = await getCampaignStatus(env, campaignId);
      const latestRun = await getLatestRunForCampaign(env.DB, campaignId);
      return json({ ...status, latest_run: latestRun });
    }
    default:
      return error('Not Found', 404);
  }
}
