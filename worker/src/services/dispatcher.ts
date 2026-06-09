import {
  createCampaignRun,
  finishCampaignRun,
  getCampaignWithPromptRows,
  getLatestRunForCampaign,
  listActiveCampaignRows,
} from '../db/campaigns';
import { findRecentCachedResult, hasResultsForToday, insertSovResult } from '../db/results';
import { hasModelKey, queryModelWithRetry } from './ai';
import { notifySlackIfConfigured } from './alerts';
import type { AiModel, Env } from '../types';
import { DEFAULT_MODELS } from '../types';

function parseModels(raw: string): AiModel[] {
  try {
    const parsed = JSON.parse(raw) as AiModel[];
    return Array.isArray(parsed) ? parsed : DEFAULT_MODELS;
  } catch {
    return DEFAULT_MODELS;
  }
}

function parseCompetitors(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function executeScanTask(
  env: Env,
  campaignId: string,
  brandName: string,
  promptText: string,
  model: AiModel,
  runId: string,
  skipCache: boolean,
): Promise<void> {
  if (!skipCache) {
    const cached = await findRecentCachedResult(env.DB, campaignId, model, promptText);
    if (cached?.raw_response) {
      await insertSovResult(env, {
        campaignId,
        modelName: model,
        promptText,
        brandName,
        rawResponse: cached.raw_response,
        runId,
        runStatus: 'cached',
        sentiment: cached.sentiment,
      });
      return;
    }
  }

  const { text, status } = await queryModelWithRetry(model, promptText, env, skipCache);
  await insertSovResult(env, {
    campaignId,
    modelName: model,
    promptText,
    brandName,
    rawResponse: text,
    runId,
    runStatus: status,
  });
}

export async function runCampaignScan(
  env: Env,
  campaignId: string,
  skipCache = false,
): Promise<{ runId: string; tasks: number; failures: number }> {
  const bundle = await getCampaignWithPromptRows(env.DB, campaignId);
  if (!bundle) {
    throw new Error('Campaign 不存在');
  }

  const { campaign, prompts } = bundle;
  if (prompts.length === 0) {
    throw new Error('Campaign 没有可用的 Prompt');
  }

  const models = parseModels(campaign.models).filter((model) => hasModelKey(env, model));
  if (models.length === 0) {
    throw new Error('没有配置任何可用模型的 API Key');
  }

  const runId = await createCampaignRun(env.DB, campaignId);

  const tasks = prompts.flatMap((prompt) =>
    models.map((model) => ({ prompt: prompt.prompt_text, model })),
  );

  const results = await Promise.allSettled(
    tasks.map((task) =>
      executeScanTask(
        env,
        campaignId,
        campaign.brand_name,
        task.prompt,
        task.model,
        runId,
        skipCache,
      ),
    ),
  );

  const failures = results.filter((result) => result.status === 'rejected').length;
  const status = failures === tasks.length ? 'failed' : 'done';

  await finishCampaignRun(
    env.DB,
    runId,
    status,
    failures > 0 ? `${failures}/${tasks.length} tasks failed` : undefined,
  );

  const competitors = parseCompetitors(campaign.competitors);
  await notifySlackIfConfigured(env, campaignId, campaign.brand_name, competitors);

  return { runId, tasks: tasks.length, failures };
}

export async function runAllActiveCampaigns(env: Env, skipIfTodayExists = false): Promise<number> {
  const campaigns = await listActiveCampaignRows(env.DB);
  let executed = 0;

  for (const campaign of campaigns) {
    if (skipIfTodayExists) {
      const hasToday = await hasResultsForToday(env.DB, campaign.id);
      if (hasToday) continue;
    }

    try {
      await runCampaignScan(env, campaign.id, false);
      executed += 1;
    } catch (error) {
      console.error(`Campaign ${campaign.id} scan failed:`, error);
    }
  }

  return executed;
}

export async function getCampaignStatus(env: Env, campaignId: string) {
  const latest = await getLatestRunForCampaign(env.DB, campaignId);

  return {
    campaign_id: campaignId,
    status: latest?.status ?? 'pending',
    run_id: latest?.id ?? null,
    started_at: latest?.started_at ?? null,
    finished_at: latest?.finished_at ?? null,
    error_message: latest?.error_message ?? null,
  };
}
