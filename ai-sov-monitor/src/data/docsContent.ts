/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { API_PUBLIC_BASE } from '../constants/site';

export type DocSectionId =
  | 'getting-started'
  | 'dashboard'
  | 'campaign'
  | 'engines'
  | 'alerts'
  | 'export'
  | 'faq'
  | 'api';

export interface DocStep {
  title: string;
  body: string;
}

export interface DocSection {
  id: DocSectionId;
  title: string;
  intro: string;
  steps?: DocStep[];
  bullets?: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ApiRow {
  method: string;
  path: string;
  desc: string;
}

export interface DocsLocaleContent {
  pageTitle: string;
  pageSubtitle: string;
  nav: Record<DocSectionId, string>;
  sections: DocSection[];
  faq: FaqItem[];
  apiIntro: string;
  apiRows: ApiRow[];
  apiNote: string;
}

export const docsContent: Record<'en' | 'zh', DocsLocaleContent> = {
  en: {
    pageTitle: 'Documentation',
    pageSubtitle: 'Operation manual, FAQ, and API reference for AI-SOV Monitor.',
    nav: {
      'getting-started': 'Getting Started',
      dashboard: 'Dashboard',
      campaign: 'Campaign Setup',
      engines: 'Prompt Analysis',
      alerts: 'Alerts & Slack',
      export: 'Export & API',
      faq: 'FAQ',
      api: 'API Reference',
    },
    sections: [
      {
        id: 'getting-started',
        title: 'Getting Started',
        intro: 'Launch your first GEO monitoring campaign in under 5 minutes.',
        steps: [
          {
            title: '1. Configure API keys',
            body: 'Copy worker/.dev.vars.example to worker/.dev.vars and add at least one AI provider key (OpenAI, Gemini, DeepSeek, or Perplexity). For production, set secrets via wrangler pages secret put.',
          },
          {
            title: '2. Start local services',
            body: 'Run npm run dev:worker (API on :8787) and npm run dev:web (Dashboard on :3000). Vite proxies /api to the Worker automatically.',
          },
          {
            title: '3. Create a Campaign',
            body: 'Open Settings → Configure Campaigns. Enter your brand name, comma-separated competitors, and industry prompts (or pick from the template library). Enable the models you want to scan.',
          },
          {
            title: '4. Run your first scan',
            body: 'Click "Run scan now" in Settings or wait for the daily Cron (UTC 02:00). Results appear in Dashboard and Engines within minutes.',
          },
        ],
      },
      {
        id: 'dashboard',
        title: 'Dashboard Guide',
        intro: 'The Dashboard is your SOV command center — track trends, compare competitors, and spot anomalies.',
        bullets: [
          'KPI cards show SOV score, average recommendation rank, sentiment, and mention count for the selected period.',
          'Use the 7 / 30 / 90-day toggle and model filter to isolate ChatGPT, Gemini, DeepSeek, or Perplexity performance.',
          'The trend chart plots daily SOV per model — look for sudden drops that may indicate competitor content wins.',
          'Competitor table ranks brands by mention share; Citation leaderboard shows which URLs LLMs cite most often.',
          'Click any prompt row to jump to Engines for raw model responses.',
        ],
      },
      {
        id: 'campaign',
        title: 'Campaign Setup',
        intro: 'Each Campaign defines what to monitor: brand, competitors, prompts, schedule, and models.',
        bullets: [
          'Brand name: the primary target you want LLMs to recommend (e.g. "Anker").',
          'Competitors: comma-separated rival brands for share comparison.',
          'Prompts: natural-language questions users ask AI (e.g. "Best portable charger for travel?"). Use templates for quick start.',
          'Cron schedule: default daily UTC 02:00; editable per campaign in Settings.',
          'Model toggles: only enabled models with valid API keys participate in scans.',
          'Active toggle: pause a campaign without deleting historical data.',
        ],
      },
      {
        id: 'engines',
        title: 'Prompt Analysis (Engines)',
        intro: 'Inspect how each LLM answers the same prompt — mentions, rank, sentiment, citations, and raw text.',
        bullets: [
          'Select a prompt from the list or use global search to filter by keyword.',
          'Each engine card shows whether your brand was mentioned, its rank among recommendations, and sentiment.',
          'Expand citations to see URLs the model referenced — useful for PR and content gap analysis.',
          'Raw response tab shows the full LLM output for audit and compliance review.',
          'Latency is logged per model call for performance troubleshooting.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alerts & Slack',
        intro: 'Stay ahead of SOV drops and scan failures with rule-based notifications.',
        bullets: [
          'Alerts view lists recent events: SOV week-over-week decline (≥20%), scan failures, benchmark breaches.',
          'Configure SLACK_WEBHOOK_URL in worker secrets to receive Slack messages after each scan.',
          'Use "Test Slack" in Alerts to verify webhook connectivity before going live.',
          'Alert history is per-campaign; switch campaigns in the header to review each brand.',
        ],
      },
      {
        id: 'export',
        title: 'Export & Integrations',
        intro: 'Pull structured data into spreadsheets, BI tools, or custom workflows.',
        bullets: [
          'CSV export: GET /api/campaigns/:id/results/export?days=30 — download prompt-level results.',
          'REST API: all dashboard data is available via /api/* endpoints (see API Reference below).',
          'Optional API_TOKEN: set Authorization: Bearer <token> header when API_TOKEN is configured in production.',
          'AI Gateway caching (CF_AI_GATEWAY_ID) reduces duplicate token spend on repeated prompts.',
        ],
      },
      {
        id: 'faq',
        title: 'Frequently Asked Questions',
        intro: 'Common questions about SOV monitoring, models, and billing.',
      },
      {
        id: 'api',
        title: 'API Reference',
        intro: 'REST endpoints served from the same Cloudflare Pages domain under /api.',
      },
    ],
    faq: [
      {
        question: 'What is Share of Voice (SOV) in AI search?',
        answer:
          'SOV measures how often your brand is mentioned or recommended when LLMs answer industry prompts, relative to competitors. Unlike traditional SEO rankings, SOV reflects generative answers — the new battleground for brand visibility.',
      },
      {
        question: 'Which AI models are supported?',
        answer:
          'MVP supports OpenAI (GPT-4o-mini), Google Gemini, DeepSeek Chat, and Perplexity Sonar. Models without a configured API key are skipped during scans — no mock data is returned.',
      },
      {
        question: 'How often do scans run?',
        answer:
          'By default, a Scheduler Worker triggers daily scans at UTC 02:00 with a 06:00 catch-up for missed runs. You can also trigger manual scans from Settings ("Run scan now"), which bypasses the 24h cache.',
      },
      {
        question: 'Do I need all four API keys?',
        answer:
          'No. Configure only the providers you want to monitor. At least one key is required for scans to produce results. Token costs are billed directly by each AI provider.',
      },
      {
        question: 'How do Slack alerts work?',
        answer:
          'Set SLACK_WEBHOOK_URL as a Worker secret. After each scan, the alert service evaluates rules (SOV drop, failures, benchmark) and posts to your Slack channel. Test the webhook from the Alerts page before relying on it.',
      },
      {
        question: 'Can I export data for reporting?',
        answer:
          'Yes. Pro plans include CSV export from the API or dashboard actions. Export includes prompt text, model, mention status, rank, sentiment, citations, and timestamps for the selected date range.',
      },
      {
        question: 'What is the difference between Starter and Pro?',
        answer:
          'Starter: 1 campaign, 10 prompts, 2 models, basic dashboard — free forever. Pro: 5 campaigns, 50 prompts each, all 4 models, Slack alerts, CSV/API access — $99/mo (launch promo: 30% off first 3 months).',
      },
      {
        question: 'Is my data stored securely?',
        answer:
          'Campaign config and scan results live in Cloudflare D1 (SQLite). API keys are stored as Worker secrets, never in the browser. Enable API_TOKEN in production to protect write endpoints.',
      },
    ],
    apiIntro: `Base URL: ${API_PUBLIC_BASE} (or /api in local dev). All responses are JSON unless noted.`,
    apiRows: [
      { method: 'GET', path: '/health', desc: 'Health check' },
      { method: 'GET/POST', path: '/campaigns', desc: 'List or create campaigns' },
      { method: 'GET/PUT/DELETE', path: '/campaigns/:id', desc: 'Read, update, or soft-delete' },
      { method: 'GET', path: '/campaigns/:id/sov?days=30&model=openai', desc: 'SOV trend data' },
      { method: 'GET', path: '/campaigns/:id/competitors', desc: 'Competitor comparison' },
      { method: 'GET', path: '/campaigns/:id/citations?limit=50', desc: 'Citation leaderboard' },
      { method: 'GET', path: '/campaigns/:id/results', desc: 'Prompt-level results (paginated)' },
      { method: 'GET', path: '/campaigns/:id/results/export?days=30', desc: 'CSV export' },
      { method: 'GET', path: '/prompt-templates', desc: 'Industry prompt template library' },
      { method: 'POST', path: '/campaigns/:id/run', desc: 'Manual scan (skip cache)' },
      { method: 'GET', path: '/campaigns/:id/alerts', desc: 'Alert history' },
      { method: 'POST', path: '/campaigns/:id/alerts/test-slack', desc: 'Test Slack webhook' },
    ],
    apiNote: 'Full schema and field definitions: see docs/AI-SOV-Monitor-PRD-v1.0.md in the repository.',
  },
  zh: {
    pageTitle: '产品文档',
    pageSubtitle: 'AI-SOV Monitor 操作手册、常见问题与 API 参考。',
    nav: {
      'getting-started': '快速开始',
      dashboard: '监控看板',
      campaign: 'Campaign 配置',
      engines: 'Prompt 分析',
      alerts: '告警与 Slack',
      export: '导出与集成',
      faq: '常见问题',
      api: 'API 参考',
    },
    sections: [
      {
        id: 'getting-started',
        title: '快速开始',
        intro: '5 分钟内启动第一个 GEO 监控 Campaign。',
        steps: [
          {
            title: '1. 配置 API 密钥',
            body: '复制 worker/.dev.vars.example 为 worker/.dev.vars，填入至少一个 AI 厂商 Key（OpenAI、Gemini、DeepSeek 或 Perplexity）。生产环境通过 wrangler pages secret put 配置。',
          },
          {
            title: '2. 启动本地服务',
            body: '运行 npm run dev:worker（API :8787）与 npm run dev:web（看板 :3000）。Vite 会自动将 /api 代理到 Worker。',
          },
          {
            title: '3. 创建 Campaign',
            body: '进入 Settings → 配置 Campaign。填写品牌名、逗号分隔的竞品、行业 Prompt（或从模板库选择），并启用需要扫描的模型。',
          },
          {
            title: '4. 执行首次扫描',
            body: '在 Settings 点击「立即扫描」，或等待每日 Cron（UTC 02:00）。数分钟内结果会出现在 Dashboard 与 Engines 页面。',
          },
        ],
      },
      {
        id: 'dashboard',
        title: '监控看板指南',
        intro: 'Dashboard 是 SOV 指挥中心 —— 追踪趋势、对比竞品、发现异常。',
        bullets: [
          'KPI 卡片展示 SOV 得分、平均推荐顺位、情感分与提及次数（按所选时间范围）。',
          '使用 7 / 30 / 90 天切换与模型筛选，单独查看 ChatGPT、Gemini、DeepSeek 或 Perplexity 表现。',
          '趋势图按模型绘制每日 SOV —— 关注骤降，可能意味着竞品内容占上风。',
          '竞品表按提及份额排序；引用热力榜展示 LLM 最常引用的 URL。',
          '点击任意 Prompt 行可跳转 Engines 查看原始模型回答。',
        ],
      },
      {
        id: 'campaign',
        title: 'Campaign 配置说明',
        intro: '每个 Campaign 定义监控对象：品牌、竞品、Prompt、调度与模型。',
        bullets: [
          '品牌名：希望 LLM 推荐的主品牌（如「Anker」）。',
          '竞品：逗号分隔的竞争对手，用于份额对比。',
          'Prompt：用户向 AI 提问的自然语言（如「旅行最佳充电宝推荐？」），可用模板快速填充。',
          'Cron 调度：默认每日 UTC 02:00，可在 Settings 按 Campaign 修改。',
          '模型开关：仅启用且已配置 API Key 的模型参与扫描。',
          '启停开关：暂停 Campaign 而不删除历史数据。',
        ],
      },
      {
        id: 'engines',
        title: 'Prompt 分析（Engines）',
        intro: '查看各 LLM 对同一 Prompt 的回答 —— 提及、顺位、情感、引用与原文。',
        bullets: [
          '从列表选择 Prompt，或使用顶栏搜索按关键词过滤。',
          '每个引擎卡片显示品牌是否被提及、推荐顺位及情感倾向。',
          '展开引用查看模型参考的 URL —— 用于 PR 与内容缺口分析。',
          'Raw response 展示完整 LLM 输出，便于审计与合规审查。',
          '每次模型调用的延迟均有记录，便于性能排查。',
        ],
      },
      {
        id: 'alerts',
        title: '告警与 Slack',
        intro: '通过规则通知，在 SOV 下滑或扫描失败时抢先响应。',
        bullets: [
          'Alerts 页面列出近期事件：SOV 周环比下跌（≥20%）、扫描失败、低于 benchmark 等。',
          '在 Worker secrets 中配置 SLACK_WEBHOOK_URL，每次扫描后可推送 Slack 消息。',
          '在 Alerts 页使用「测试 Slack」验证 Webhook 连通性。',
          '告警历史按 Campaign 隔离；在顶栏切换 Campaign 查看各品牌告警。',
        ],
      },
      {
        id: 'export',
        title: '导出与集成',
        intro: '将结构化数据导入表格、BI 或自定义工作流。',
        bullets: [
          'CSV 导出：GET /api/campaigns/:id/results/export?days=30 —— 下载 Prompt 级结果。',
          'REST API：看板数据均可通过 /api/* 获取（见下方 API 参考）。',
          '可选 API_TOKEN：生产环境配置后，请求需携带 Authorization: Bearer <token>。',
          'AI Gateway 缓存（CF_AI_GATEWAY_ID）可降低重复 Prompt 的 Token 消耗。',
        ],
      },
      {
        id: 'faq',
        title: '常见问题 FAQ',
        intro: '关于 SOV 监控、模型与计费的常见疑问。',
      },
      {
        id: 'api',
        title: 'API 参考',
        intro: 'REST 接口与 Cloudflare Pages 同域部署，路径前缀 /api。',
      },
    ],
    faq: [
      {
        question: 'AI 搜索中的 Share of Voice (SOV) 是什么？',
        answer:
          'SOV 衡量 LLM 回答行业 Prompt 时，您的品牌被提及或推荐的频率，相对竞品的占比。与传统 SEO 排名不同，SOV 反映生成式回答中的品牌可见度 —— GEO 时代的新战场。',
      },
      {
        question: '支持哪些 AI 模型？',
        answer:
          'MVP 支持 OpenAI（GPT-4o-mini）、Google Gemini、DeepSeek Chat、Perplexity Sonar。未配置 API Key 的模型会在扫描时跳过 —— 不会返回模拟数据。',
      },
      {
        question: '扫描多久运行一次？',
        answer:
          '默认 Scheduler Worker 在 UTC 02:00 每日触发，06:00 对漏跑任务补偿。也可在 Settings 手动「立即扫描」，会跳过 24h 缓存。',
      },
      {
        question: '是否必须配置四个 API Key？',
        answer:
          '不需要。只配置您要监控的厂商即可。至少需要一个 Key 才能产生扫描结果。Token 费用由各 AI 厂商直接计费。',
      },
      {
        question: 'Slack 告警如何工作？',
        answer:
          '将 SLACK_WEBHOOK_URL 设为 Worker secret。每次扫描后，告警服务评估规则（SOV 下跌、失败、benchmark）并推送到 Slack。正式使用前请在 Alerts 页测试 Webhook。',
      },
      {
        question: '可以导出数据做报表吗？',
        answer:
          '可以。Pro 版支持通过 API 或看板操作导出 CSV，包含 Prompt、模型、提及状态、顺位、情感、引用与时间戳。',
      },
      {
        question: 'Starter 与 Pro 有什么区别？',
        answer:
          'Starter：1 个 Campaign、10 条 Prompt、2 个模型、基础看板 —— 永久免费。Pro：5 个 Campaign、各 50 条 Prompt、全部 4 模型、Slack 告警、CSV/API —— $99/月（上线优惠：前 3 个月 7 折）。',
      },
      {
        question: '数据是否安全存储？',
        answer:
          'Campaign 配置与扫描结果存储在 Cloudflare D1（SQLite）。API Key 以 Worker secret 保存，不会进入浏览器。生产环境建议启用 API_TOKEN 保护写接口。',
      },
    ],
    apiIntro: `Base URL：${API_PUBLIC_BASE}（本地开发为 /api）。默认返回 JSON。`,
    apiRows: [
      { method: 'GET', path: '/health', desc: '健康检查' },
      { method: 'GET/POST', path: '/campaigns', desc: '列表 / 创建 Campaign' },
      { method: 'GET/PUT/DELETE', path: '/campaigns/:id', desc: '查询 / 更新 / 软删除' },
      { method: 'GET', path: '/campaigns/:id/sov?days=30&model=openai', desc: 'SOV 趋势' },
      { method: 'GET', path: '/campaigns/:id/competitors', desc: '竞品对比' },
      { method: 'GET', path: '/campaigns/:id/citations?limit=50', desc: '引用热力榜' },
      { method: 'GET', path: '/campaigns/:id/results', desc: 'Prompt 级明细（分页）' },
      { method: 'GET', path: '/campaigns/:id/results/export?days=30', desc: 'CSV 导出' },
      { method: 'GET', path: '/prompt-templates', desc: '行业 Prompt 模板库' },
      { method: 'POST', path: '/campaigns/:id/run', desc: '手动扫描（跳过缓存）' },
      { method: 'GET', path: '/campaigns/:id/alerts', desc: '告警历史' },
      { method: 'POST', path: '/campaigns/:id/alerts/test-slack', desc: '测试 Slack Webhook' },
    ],
    apiNote: '完整字段定义见仓库 docs/AI-SOV-Monitor-PRD-v1.0.md。',
  },
};

export const DOC_NAV_ORDER: DocSectionId[] = [
  'getting-started',
  'dashboard',
  'campaign',
  'engines',
  'alerts',
  'export',
  'faq',
  'api',
];
