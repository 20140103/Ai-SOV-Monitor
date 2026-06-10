export type AiModelId =
  | 'openai'
  | 'gemini'
  | 'deepseek'
  | 'perplexity'
  | 'qwen'
  | 'doubao';

export const CHART_MODEL_KEYS: AiModelId[] = [
  'openai',
  'gemini',
  'deepseek',
  'perplexity',
  'qwen',
  'doubao',
];

export const MODEL_DISPLAY: Record<
  AiModelId,
  { label: string; filterLabel: string; color: string; chartLegend: string }
> = {
  openai: { label: 'GPT-4o-mini', filterLabel: 'GPT-4o-mini', color: '#10a37f', chartLegend: 'ChatGPT-4o' },
  gemini: { label: 'Gemini 1.5 Flash', filterLabel: 'Gemini 1.5 Flash', color: '#4285f4', chartLegend: 'Gemini 1.5' },
  deepseek: { label: 'DeepSeek V3', filterLabel: 'DeepSeek V3', color: '#ffb787', chartLegend: 'DeepSeek' },
  perplexity: { label: 'Perplexity Sonar', filterLabel: 'Perplexity Sonar', color: '#20b2aa', chartLegend: 'Perplexity' },
  qwen: { label: 'Qwen Plus', filterLabel: 'Qwen Plus', color: '#ff6a00', chartLegend: '通义千问' },
  doubao: { label: 'Doubao Pro', filterLabel: 'Doubao Pro', color: '#6366f1', chartLegend: '豆包' },
};

export function emptyChartPoint(): Record<AiModelId, number> {
  return { openai: 0, gemini: 0, deepseek: 0, perplexity: 0, qwen: 0, doubao: 0 };
}
