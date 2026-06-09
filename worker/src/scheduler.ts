import { runAllActiveCampaigns } from './services/dispatcher';
import type { Env } from './types';

export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    const isCompensationRun = event.cron === '0 6 * * *';

    ctx.waitUntil(
      runAllActiveCampaigns(env, isCompensationRun).then((count) => {
        console.log(
          JSON.stringify({
            event: 'scheduled_scan',
            cron: event.cron,
            compensation: isCompensationRun,
            campaigns_executed: count,
          }),
        );
      }),
    );
  },
};
