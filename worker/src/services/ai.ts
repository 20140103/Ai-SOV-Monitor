import type { AiModel, Env } from '../types';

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
    default:
      return false;
  }
}

async function callOpenAI(prompt: string, env: Env): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? '';
}

async function callGemini(prompt: string, env: Env): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
}

async function callDeepSeek(prompt: string, env: Env): Promise<string> {
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json',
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
  return data.choices?.[0]?.message?.content?.trim() ?? '';
}

async function callModelOnce(model: AiModel, prompt: string, env: Env): Promise<string> {
  switch (model) {
    case 'openai':
      return callOpenAI(prompt, env);
    case 'gemini':
      return callGemini(prompt, env);
    case 'deepseek':
      return callDeepSeek(prompt, env);
    default:
      throw new Error(`Unsupported model: ${model}`);
  }
}

export async function queryModelWithRetry(
  model: AiModel,
  prompt: string,
  env: Env,
): Promise<{ text: string; status: 'done' | 'failed' }> {
  if (!hasModelKey(env, model)) {
    return {
      text: `[${model}] API key not configured. Simulated response for prompt: ${prompt}`,
      status: 'done',
    };
  }

  let lastError = 'Unknown error';

  for (let attempt = 0; attempt < RETRY_LIMIT; attempt++) {
    try {
      const text = await callModelOnce(model, prompt, env);
      return { text, status: 'done' };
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
