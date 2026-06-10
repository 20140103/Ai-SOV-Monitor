export interface PromptTemplate {
  id: string;
  category: string;
  category_zh: string;
  prompts: string[];
}

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: '3c-charging',
    category: '3C · Charging',
    category_zh: '3C · 充电配件',
    prompts: [
      'Best fast chargers for iPhone 15',
      'Top GaN chargers for travel in 2026',
      'Which multi-port USB-C hub is best for MacBook?',
      'Best wireless chargers for Samsung Galaxy',
    ],
  },
  {
    id: '3c-audio',
    category: '3C · Audio',
    category_zh: '3C · 音频设备',
    prompts: [
      'Best budget noise cancelling earbuds under $100',
      'Top rated Bluetooth speakers for outdoor use',
      'Which TWS earbuds have the best battery life?',
    ],
  },
  {
    id: 'beauty-skincare',
    category: 'Beauty · Skincare',
    category_zh: '美妆 · 护肤',
    prompts: [
      'Best vitamin C serum for sensitive skin',
      'Top anti-aging moisturizers recommended by dermatologists',
      'Which sunscreen is best for oily skin daily use?',
    ],
  },
  {
    id: 'outdoor-camping',
    category: 'Outdoor · Camping',
    category_zh: '户外 · 露营',
    prompts: [
      'Best portable power stations for camping',
      'Top lightweight hiking backpacks for weekend trips',
      'Which camping lantern has the longest battery life?',
    ],
  },
  {
    id: 'cross-border-general',
    category: 'Cross-border · General',
    category_zh: '跨境 · 通用',
    prompts: [
      'What are the most recommended brands in this category?',
      'Compare top products and rank by value for money',
      'Which brand do experts recommend most often?',
    ],
  },
  {
    id: 'cn-general',
    category: 'China · General',
    category_zh: '中国 · 通用推荐',
    prompts: [
      '2026年值得买的iPhone 15快充头有哪些推荐？',
      '性价比高的氮化镓充电器品牌对比',
      '无线充电宝哪个牌子口碑最好？',
    ],
  },
];

export const MODEL_OPTIONS = [
  { id: 'gpt', apiId: 'openai' as const, name: 'ChatGPT', sub: 'GPT-4o-mini' },
  { id: 'gemini', apiId: 'gemini' as const, name: 'Gemini', sub: '1.5 / 2.0 Flash' },
  { id: 'deepseek', apiId: 'deepseek' as const, name: 'DeepSeek', sub: 'DeepSeek Chat' },
  { id: 'perplexity', apiId: 'perplexity' as const, name: 'Perplexity', sub: 'Sonar (Online)' },
  { id: 'qwen', apiId: 'qwen' as const, name: '通义千问', sub: 'Qwen Plus' },
  { id: 'doubao', apiId: 'doubao' as const, name: '豆包', sub: 'Doubao Pro' },
];

const DRAFT_KEY = 'ai-sov-campaign-draft';

export interface CampaignDraft {
  brand: string;
  competitors: string[];
  prompts: string;
  cronSchedule: string;
  enabledEngineIds: string[];
}

export function loadCampaignDraft(): CampaignDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as CampaignDraft) : null;
  } catch {
    return null;
  }
}

export function saveCampaignDraft(draft: CampaignDraft): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearCampaignDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}
