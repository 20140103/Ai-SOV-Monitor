import type {
  AiModel,
  CampaignDTO,
  CampaignPromptRow,
  CampaignRow,
  CampaignRunRow,
  CreateCampaignBody,
  Env,
  RunStatus,
  UpdateCampaignBody,
} from '../types';
import { DEFAULT_MODELS, MAX_COMPETITORS, MAX_PROMPTS } from '../types';

function parseJsonArray<T>(value: string | null, fallback: T[]): T[] {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value) as T[];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function validateCompetitors(competitors: string[] | undefined): string[] {
  const list = (competitors ?? []).map((c) => c.trim()).filter(Boolean);
  if (list.length > MAX_COMPETITORS) {
    throw new Error(`竞品数量不能超过 ${MAX_COMPETITORS} 个`);
  }
  return list;
}

function validatePrompts(prompts: string[] | undefined): string[] {
  const list = (prompts ?? []).map((p) => p.trim()).filter(Boolean);
  if (list.length > MAX_PROMPTS) {
    throw new Error(`Prompt 数量不能超过 ${MAX_PROMPTS} 条`);
  }
  return list;
}

function validateModels(models: AiModel[] | undefined): AiModel[] {
  const allowed: AiModel[] = ['openai', 'gemini', 'deepseek', 'perplexity', 'qwen', 'doubao'];
  const list = (models ?? DEFAULT_MODELS).filter((m) => allowed.includes(m));
  return list.length > 0 ? list : DEFAULT_MODELS;
}

export async function getCampaignPrompts(db: D1Database, campaignId: string): Promise<string[]> {
  const result = await db
    .prepare(
      `SELECT prompt_text FROM monitor_prompts
       WHERE campaign_id = ? AND is_active = 1
       ORDER BY id ASC`,
    )
    .bind(campaignId)
    .all<{ prompt_text: string }>();
  return (result.results ?? []).map((row) => row.prompt_text);
}

async function getLatestRun(db: D1Database, campaignId: string): Promise<CampaignRunRow | null> {
  return db
    .prepare(
      `SELECT id, campaign_id, status, started_at, finished_at, error_message
       FROM campaign_runs
       WHERE campaign_id = ?
       ORDER BY started_at DESC
       LIMIT 1`,
    )
    .bind(campaignId)
    .first<CampaignRunRow>();
}

export async function rowToCampaignDTO(db: D1Database, row: CampaignRow): Promise<CampaignDTO> {
  const prompts = await getCampaignPrompts(db, row.id);
  const latestRun = await getLatestRun(db, row.id);
  return {
    id: row.id,
    brand_name: row.brand_name,
    competitors: parseJsonArray<string>(row.competitors, []),
    prompts,
    cron_schedule: row.cron_schedule,
    models: parseJsonArray<AiModel>(row.models, DEFAULT_MODELS),
    is_active: row.is_active === 1,
    created_at: row.created_at,
    updated_at: row.updated_at,
    last_run_status: latestRun?.status ?? null,
    last_run_at: latestRun?.started_at ?? null,
  };
}

export async function listCampaigns(db: D1Database, userId?: string | null): Promise<CampaignDTO[]> {
  const result = userId
    ? await db
        .prepare(
          `SELECT * FROM campaigns
           WHERE deleted_at IS NULL AND user_id = ?
           ORDER BY updated_at DESC`,
        )
        .bind(userId)
        .all<CampaignRow>()
    : await db
        .prepare(
          `SELECT * FROM campaigns
           WHERE deleted_at IS NULL
           ORDER BY updated_at DESC`,
        )
        .all<CampaignRow>();
  const rows = result.results ?? [];
  return Promise.all(rows.map((row) => rowToCampaignDTO(db, row)));
}

export async function getCampaignById(
  db: D1Database,
  id: string,
  userId?: string | null,
): Promise<CampaignDTO | null> {
  const row = userId
    ? await db
        .prepare(`SELECT * FROM campaigns WHERE id = ? AND deleted_at IS NULL AND user_id = ?`)
        .bind(id, userId)
        .first<CampaignRow>()
    : await db
        .prepare(`SELECT * FROM campaigns WHERE id = ? AND deleted_at IS NULL`)
        .bind(id)
        .first<CampaignRow>();
  if (!row) return null;
  return rowToCampaignDTO(db, row);
}

export async function createCampaign(
  db: D1Database,
  body: CreateCampaignBody,
  userId?: string | null,
): Promise<CampaignDTO> {
  const brandName = body.brand_name?.trim();
  if (!brandName) throw new Error('brand_name 不能为空');

  const competitors = validateCompetitors(body.competitors);
  const prompts = validatePrompts(body.prompts);
  const models = validateModels(body.models);
  const cronSchedule = body.cron_schedule?.trim() || '0 2 * * *';
  const isActive = body.is_active === false ? 0 : 1;
  const id = crypto.randomUUID();

  await db.batch([
    db
      .prepare(
        `INSERT INTO campaigns (id, brand_name, competitors, cron_schedule, models, is_active, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        brandName,
        JSON.stringify(competitors),
        cronSchedule,
        JSON.stringify(models),
        isActive,
        userId ?? null,
      ),
    ...prompts.map((prompt) =>
      db
        .prepare(`INSERT INTO monitor_prompts (campaign_id, prompt_text) VALUES (?, ?)`)
        .bind(id, prompt),
    ),
  ]);

  const created = await getCampaignById(db, id, userId);
  if (!created) throw new Error('创建 Campaign 失败');
  return created;
}

export async function updateCampaign(
  db: D1Database,
  id: string,
  body: UpdateCampaignBody,
  userId?: string | null,
): Promise<CampaignDTO | null> {
  const existing = userId
    ? await db
        .prepare(`SELECT * FROM campaigns WHERE id = ? AND deleted_at IS NULL AND user_id = ?`)
        .bind(id, userId)
        .first<CampaignRow>()
    : await db
        .prepare(`SELECT * FROM campaigns WHERE id = ? AND deleted_at IS NULL`)
        .bind(id)
        .first<CampaignRow>();
  if (!existing) return null;

  const brandName = body.brand_name?.trim() || existing.brand_name;
  const competitors =
    body.competitors !== undefined
      ? validateCompetitors(body.competitors)
      : parseJsonArray<string>(existing.competitors, []);
  const models =
    body.models !== undefined ? validateModels(body.models) : parseJsonArray(existing.models, DEFAULT_MODELS);
  const cronSchedule = body.cron_schedule?.trim() || existing.cron_schedule;
  const isActive = body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active;

  const statements = [
    db
      .prepare(
        `UPDATE campaigns
         SET brand_name = ?, competitors = ?, cron_schedule = ?, models = ?, is_active = ?, updated_at = datetime('now')
         WHERE id = ?`,
      )
      .bind(brandName, JSON.stringify(competitors), cronSchedule, JSON.stringify(models), isActive, id),
  ];

  if (body.prompts !== undefined) {
    const prompts = validatePrompts(body.prompts);
    statements.push(
      db.prepare(`UPDATE monitor_prompts SET is_active = 0 WHERE campaign_id = ?`).bind(id),
      ...prompts.map((prompt) =>
        db.prepare(`INSERT INTO monitor_prompts (campaign_id, prompt_text) VALUES (?, ?)`).bind(id, prompt),
      ),
    );
  }

  await db.batch(statements);
  return getCampaignById(db, id, userId);
}

export async function softDeleteCampaign(
  db: D1Database,
  id: string,
  userId?: string | null,
): Promise<boolean> {
  const result = userId
    ? await db
        .prepare(
          `UPDATE campaigns
           SET deleted_at = datetime('now'), is_active = 0, updated_at = datetime('now')
           WHERE id = ? AND deleted_at IS NULL AND user_id = ?`,
        )
        .bind(id, userId)
        .run()
    : await db
        .prepare(
          `UPDATE campaigns
           SET deleted_at = datetime('now'), is_active = 0, updated_at = datetime('now')
           WHERE id = ? AND deleted_at IS NULL`,
        )
        .bind(id)
        .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function listActiveCampaignRows(db: D1Database): Promise<CampaignRow[]> {
  const result = await db
    .prepare(`SELECT * FROM campaigns WHERE is_active = 1 AND deleted_at IS NULL`)
    .all<CampaignRow>();
  return result.results ?? [];
}

export async function createCampaignRun(db: D1Database, campaignId: string): Promise<string> {
  const runId = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO campaign_runs (id, campaign_id, status, started_at)
       VALUES (?, ?, 'running', datetime('now'))`,
    )
    .bind(runId, campaignId)
    .run();
  return runId;
}

export async function finishCampaignRun(
  db: D1Database,
  runId: string,
  status: RunStatus,
  errorMessage?: string,
): Promise<void> {
  await db
    .prepare(
      `UPDATE campaign_runs
       SET status = ?, finished_at = datetime('now'), error_message = ?
       WHERE id = ?`,
    )
    .bind(status, errorMessage ?? null, runId)
    .run();
}

export async function getLatestRunForCampaign(
  db: D1Database,
  campaignId: string,
): Promise<CampaignRunRow | null> {
  return getLatestRun(db, campaignId);
}

export async function getCampaignWithPromptRows(
  db: D1Database,
  campaignId: string,
): Promise<{ campaign: CampaignRow; prompts: CampaignPromptRow[] } | null> {
  const campaign = await db
    .prepare(`SELECT * FROM campaigns WHERE id = ? AND deleted_at IS NULL`)
    .bind(campaignId)
    .first<CampaignRow>();
  if (!campaign) return null;

  const promptsResult = await db
    .prepare(
      `SELECT id, campaign_id, prompt_text, is_active
       FROM monitor_prompts
       WHERE campaign_id = ? AND is_active = 1
       ORDER BY id ASC`,
    )
    .bind(campaignId)
    .all<CampaignPromptRow>();

  return { campaign, prompts: promptsResult.results ?? [] };
}
