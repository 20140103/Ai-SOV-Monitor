import { getLatestRunForCampaign } from '../db/campaigns';
import { hasResultsForToday, queryCompetitorComparison } from '../db/results';
import type { Env } from '../types';

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertType =
  | 'scan_failed'
  | 'sov_drop'
  | 'low_mention_rate'
  | 'missing_scan'
  | 'competitor_surge';

export interface AlertItem {
  id: string;
  severity: AlertSeverity;
  type: AlertType;
  title: string;
  message: string;
  timestamp: string;
  metrics?: Record<string, number | string>;
}

async function queryMentionRate(db: D1Database, campaignId: string, days: number): Promise<number> {
  const row = await db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(is_mentioned) AS mentions
       FROM sov_results
       WHERE campaign_id = ?
         AND run_status IN ('done', 'cached')
         AND timestamp >= datetime('now', '-' || ? || ' days')`,
    )
    .bind(campaignId, days)
    .first<{ total: number; mentions: number }>();

  const total = row?.total ?? 0;
  const mentions = row?.mentions ?? 0;
  return total > 0 ? Math.round((mentions / total) * 100) : 0;
}

async function queryPreviousWeekMentionRate(db: D1Database, campaignId: string): Promise<number> {
  const row = await db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(is_mentioned) AS mentions
       FROM sov_results
       WHERE campaign_id = ?
         AND run_status IN ('done', 'cached')
         AND timestamp >= datetime('now', '-14 days')
         AND timestamp < datetime('now', '-7 days')`,
    )
    .bind(campaignId)
    .first<{ total: number; mentions: number }>();

  const total = row?.total ?? 0;
  const mentions = row?.mentions ?? 0;
  return total > 0 ? Math.round((mentions / total) * 100) : 0;
}

export async function computeCampaignAlerts(
  env: Env,
  campaignId: string,
  brandName: string,
  competitors: string[],
): Promise<AlertItem[]> {
  const alerts: AlertItem[] = [];
  const now = new Date().toISOString();

  const latestRun = await getLatestRunForCampaign(env.DB, campaignId);
  if (latestRun?.status === 'failed') {
    alerts.push({
      id: 'scan_failed',
      severity: 'critical',
      type: 'scan_failed',
      title: 'Scan Failed',
      message: latestRun.error_message ?? 'Latest campaign scan failed completely.',
      timestamp: latestRun.finished_at ?? now,
      metrics: { run_id: latestRun.id },
    });
  }

  const hasToday = await hasResultsForToday(env.DB, campaignId);
  if (!hasToday) {
    alerts.push({
      id: 'missing_scan',
      severity: 'warning',
      type: 'missing_scan',
      title: 'No Scan Today',
      message: 'No monitoring results recorded for today. Cron or manual scan may be overdue.',
      timestamp: now,
    });
  }

  const currentRate = await queryMentionRate(env.DB, campaignId, 7);
  const previousRate = await queryPreviousWeekMentionRate(env.DB, campaignId);

  if (previousRate > 0 && currentRate < previousRate) {
    const dropPct = Math.round(((previousRate - currentRate) / previousRate) * 100);
    if (dropPct >= 20) {
      alerts.push({
        id: 'sov_drop',
        severity: 'warning',
        type: 'sov_drop',
        title: 'SOV Drop Detected',
        message: `7-day mention rate dropped ${dropPct}% (${previousRate}% → ${currentRate}%).`,
        timestamp: now,
        metrics: { previous_rate: previousRate, current_rate: currentRate, drop_pct: dropPct },
      });
    }
  }

  if (currentRate > 0 && currentRate < 40) {
    alerts.push({
      id: 'low_mention_rate',
      severity: 'warning',
      type: 'low_mention_rate',
      title: 'Below SOV Benchmark',
      message: `7-day mention rate is ${currentRate}%, below the 40% benchmark.`,
      timestamp: now,
      metrics: { mention_rate: currentRate, benchmark: 40 },
    });
  }

  if (competitors.length > 0) {
    const comparison = await queryCompetitorComparison(
      env.DB,
      campaignId,
      brandName,
      competitors,
      7,
    );
    const brandCount = comparison.find((item) => item.brand === brandName)?.mention_count ?? 0;
    const topCompetitor = comparison
      .filter((item) => item.brand !== brandName)
      .sort((a, b) => b.mention_count - a.mention_count)[0];

    if (topCompetitor && topCompetitor.mention_count > brandCount) {
      alerts.push({
        id: 'competitor_surge',
        severity: 'info',
        type: 'competitor_surge',
        title: 'Competitor Leading',
        message: `${topCompetitor.brand} has ${topCompetitor.mention_count} mentions vs ${brandName}'s ${brandCount} in the last 7 days.`,
        timestamp: now,
        metrics: {
          brand_mentions: brandCount,
          competitor: topCompetitor.brand,
          competitor_mentions: topCompetitor.mention_count,
        },
      });
    }
  }

  return alerts;
}

export async function sendSlackNotification(
  webhookUrl: string,
  brandName: string,
  alerts: AlertItem[],
): Promise<void> {
  if (alerts.length === 0) return;

  const lines = alerts.map(
    (alert) => `• *[${alert.severity.toUpperCase()}]* ${alert.title}: ${alert.message}`,
  );

  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `AI-SOV Monitor alerts for *${brandName}*`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*AI-SOV Monitor* — ${brandName}\n${lines.join('\n')}`,
          },
        },
      ],
    }),
  });
}

export async function notifySlackIfConfigured(
  env: Env,
  campaignId: string,
  brandName: string,
  competitors: string[],
): Promise<void> {
  if (!env.SLACK_WEBHOOK_URL) return;

  const alerts = await computeCampaignAlerts(env, campaignId, brandName, competitors);
  const actionable = alerts.filter((alert) => alert.severity !== 'info');
  if (actionable.length === 0) return;

  try {
    await sendSlackNotification(env.SLACK_WEBHOOK_URL, brandName, actionable);
  } catch (error) {
    console.error('Slack notification failed:', error);
  }
}

export async function testSlackWebhook(env: Env, brandName: string): Promise<void> {
  if (!env.SLACK_WEBHOOK_URL) {
    throw new Error('SLACK_WEBHOOK_URL 未配置');
  }

  await sendSlackNotification(env.SLACK_WEBHOOK_URL, brandName, [
    {
      id: 'test',
      severity: 'info',
      type: 'missing_scan',
      title: 'Test Notification',
      message: 'Slack webhook is configured correctly.',
      timestamp: new Date().toISOString(),
    },
  ]);
}
