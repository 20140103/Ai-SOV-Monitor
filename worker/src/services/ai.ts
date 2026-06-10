import type { AiModel, Env } from '../types';
import {
  buildGatewayUrl,
  gatewayCacheHeaders,
  isGatewayEnabled,
  isWebSearchEnabled,
  resolveRunStatus,
} from './gateway';

const RETRY_LIMIT = 3;
const RETRY_BASE_MS = 5000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hasModelKey(env: Env, model: AiModel): boolean {
  switch (model) {
    case 'openai':
      return Boolean(env.OPENAI_API_KEY);
    case 'gemini':
      return Boolean(env.GEMINI_API_KEY);
    case 'deepseek':
      return Boolean(env.DEEPSEEK_API_KEY);
    case 'perplexity':
      return Boolean(env.PERPLEXITY_API_KEY);
    case 'qwen':
      return Boolean(env.DASHSCOPE_API_KEY);
    case 'doubao':
      return Boolean(env.DOUBAO_API_KEY);
    default:
      return false;
  }
}

async function callOpenAI(
  prompt: string,
  env: Env,
  skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  const webSearch = isWebSearchEnabled(env);
  const model = webSearch ? 'gpt-4o-mini-search-preview' : 'gpt-4o-mini';
  const gatewayUrl = buildGatewayUrl(env, 'openai', '/chat/completions');
  const url = gatewayUrl ?? 'https://api.openai.com/v1/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
      ...gatewayCacheHeaders(env, skipCache),
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [{ role: 'user', content: prompt }],
      ...(webSearch ? { web_search_options: { search_context_size: 'medium' } } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    text: data.choices?.[0]?.message?.content?.trim() ?? '',
    status: isGatewayEnabled(env) ? resolveRunStatus(response) : 'done',
  };
}

async function callGemini(
  prompt: string,
  env: Env,
  skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  const webSearch = isWebSearchEnabled(env);
  const modelName = webSearch ? 'gemini-2.0-flash' : 'gemini-1.5-flash';
  const gatewayPath = `/v1beta/models/${modelName}:generateContent`;
  const gatewayUrl = buildGatewayUrl(env, 'google-ai-studio', gatewayPath);
  const directUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${env.GEMINI_API_KEY}`;
  const url = gatewayUrl ?? directUrl;

  const body: Record<string, unknown> = {
    contents: [{ parts: [{ text: prompt }] }],
  };
  if (webSearch) {
    body.tools = [{ google_search: {} }];
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...gatewayCacheHeaders(env, skipCache),
  };
  if (gatewayUrl) {
    headers['x-goog-api-key'] = env.GEMINI_API_KEY ?? '';
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return {
    text: data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '',
    status: isGatewayEnabled(env) ? resolveRunStatus(response) : 'done',
  };
}

async function callDeepSeek(
  prompt: string,
  env: Env,
  skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  const gatewayUrl = buildGatewayUrl(env, 'compat', '/chat/completions');
  const url = gatewayUrl ?? 'https://api.deepseek.com/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json',
      ...gatewayCacheHeaders(env, skipCache),
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      temperature: 0.2,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    text: data.choices?.[0]?.message?.content?.trim() ?? '',
    status: isGatewayEnabled(env) ? resolveRunStatus(response) : 'done',
  };
}

async function callPerplexity(
  prompt: string,
  env: Env,
  skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  const gatewayUrl = buildGatewayUrl(env, 'compat', '/chat/completions');
  const url = gatewayUrl ?? 'https://api.perplexity.ai/chat/completions';
  const model = isWebSearchEnabled(env) ? 'sonar-pro' : 'sonar';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
      ...gatewayCacheHeaders(env, skipCache),
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Perplexity HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    text: data.choices?.[0]?.message?.content?.trim() ?? '',
    status: isGatewayEnabled(env) ? resolveRunStatus(response) : 'done',
  };
}

async function callQwen(
  prompt: string,
  env: Env,
  _skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  const model = env.DASHSCOPE_MODEL?.trim() || 'qwen-plus';
  const url = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
  const webSearch = isWebSearchEnabled(env);

  const body: Record<string, unknown> = {
    model,
    temperature: 0.2,
    messages: [{ role: 'user', content: prompt }],
  };
  if (webSearch) {
    body.enable_search = true;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.DASHSCOPE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Qwen HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    text: data.choices?.[0]?.message?.content?.trim() ?? '',
    status: 'done',
  };
}

async function callDoubao(
  prompt: string,
  env: Env,
  _skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  const model = env.DOUBAO_MODEL?.trim() || 'doubao-pro-32k';
  const url = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.DOUBAO_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Doubao HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    text: data.choices?.[0]?.message?.content?.trim() ?? '',
    status: 'done',
  };
}

async function callModelOnce(
  model: AiModel,
  prompt: string,
  env: Env,
  skipCache: boolean,
): Promise<{ text: string; status: 'done' | 'cached' }> {
  switch (model) {
    case 'openai':
      return callOpenAI(prompt, env, skipCache);
    case 'gemini':
      return callGemini(prompt, env, skipCache);
    case 'deepseek':
      return callDeepSeek(prompt, env, skipCache);
    case 'perplexity':
      return callPerplexity(prompt, env, skipCache);
    case 'qwen':
      return callQwen(prompt, env, skipCache);
    case 'doubao':
      return callDoubao(prompt, env, skipCache);
    default:
      throw new Error(`Unsupported model: ${model}`);
  }
}

export async function queryModelWithRetry(
  model: AiModel,
  prompt: string,
  env: Env,
  skipCache = false,
): Promise<{ text: string; status: 'done' | 'failed' | 'cached' }> {
  if (!hasModelKey(env, model)) {
    throw new Error(`${model} API key not configured`);
  }

  let lastError = 'Unknown error';

  for (let attempt = 0; attempt < RETRY_LIMIT; attempt++) {
    try {
      const result = await callModelOnce(model, prompt, env, skipCache);
      return result;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < RETRY_LIMIT - 1) {
        const delay = RETRY_BASE_MS * Math.pow(2, attempt);
        await sleep(delay);
      }
    }
  }

  return { text: lastError, status: 'failed' };
}

export { hasModelKey };
