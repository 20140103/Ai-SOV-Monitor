import type { Env } from '../types';

type GatewayProvider = 'openai' | 'google-ai-studio' | 'compat';

export function isGatewayEnabled(env: Env): boolean {
  return Boolean(env.CF_ACCOUNT_ID && env.CF_AI_GATEWAY_ID);
}

export function buildGatewayUrl(env: Env, provider: GatewayProvider, path: string): string | null {
  if (!isGatewayEnabled(env)) return null;
  return `https://gateway.ai.cloudflare.com/v1/${env.CF_ACCOUNT_ID}/${env.CF_AI_GATEWAY_ID}/${provider}${path}`;
}

export function gatewayCacheHeaders(env: Env, skipCache: boolean): Record<string, string> {
  if (!isGatewayEnabled(env)) return {};

  if (skipCache) {
    return {
      'cf-aig-cache-ttl': '0',
      'cf-aig-skip-cache': 'true',
    };
  }

  const ttl = env.CF_AIG_CACHE_TTL ?? '86400';
  return { 'cf-aig-cache-ttl': ttl };
}

export function resolveRunStatus(response: Response): 'done' | 'cached' {
  const cacheStatus = response.headers.get('cf-aig-cache-status');
  return cacheStatus === 'HIT' ? 'cached' : 'done';
}

export function isWebSearchEnabled(env: Env): boolean {
  return env.ENABLE_WEB_SEARCH === 'true' || env.ENABLE_WEB_SEARCH === '1';
}
