import { handleApiRequest } from './routes/api';
import { runAllActiveCampaigns } from './services/dispatcher';
import type { Env } from './types';

async function serveStatic(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const assetResponse = await env.ASSETS.fetch(request);

  if (assetResponse.status !== 404) {
    return assetResponse;
  }

  // SPA fallback: non-file GET routes serve index.html
  if (request.method === 'GET' && !url.pathname.includes('.')) {
    return env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
  }

  return assetResponse;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api')) {
      return handleApiRequest(request, env);
    }

    if (!env.ASSETS) {
      return Response.json({ error: 'Static assets unavailable in API-only dev mode' }, { status: 404 });
    }

    return serveStatic(request, env);
  },

  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    const cron = event.cron;
    const isCompensationRun = cron === '0 6 * * *';

    ctx.waitUntil(
      runAllActiveCampaigns(env, isCompensationRun).then((count) => {
        console.log(
          JSON.stringify({
            event: 'scheduled_scan',
            cron,
            compensation: isCompensationRun,
            campaigns_executed: count,
          }),
        );
      }),
    );
  },
};
