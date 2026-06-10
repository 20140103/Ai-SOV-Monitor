# AI-SOV Monitor

**AI 品牌声量监控平台** — 为跨境电商品牌提供 AI 搜索引擎中的 Share of Voice（SOV）监测、竞品对比与引用源分析。

通过自动化调度与多模型语义解析，帮助品牌方将 GEO（Generative Engine Optimization）策略从「凭感觉」升级为「数据驱动」。

| 属性 | 值 |
|------|-----|
| 版本 | v1.1.0 |
| **在线演示** | **https://sov.xuzhen.top** |
| 生产地址 | https://sov.xuzhen.top |
| API 基址 | https://sov.xuzhen.top/api |
| Pages 默认域 | https://ai-sov-monitor.pages.dev |
| 开源仓库 | https://github.com/20140103/Ai-SOV-Monitor |
| 状态 | 持续迭代 |

> **在线演示**：访问 [sov.xuzhen.top](https://sov.xuzhen.top) 可浏览营销首页与产品文档；注册账号后即可创建 Campaign、触发扫描并查看看板。无需本地部署即可体验完整 SaaS 流程。

## 功能概览

- **Campaign 管理** — 多项目并行，配置品牌词、竞品、测试 Prompt、调度策略与监测模型
- **多模型调度** — 并行请求 OpenAI / Gemini / DeepSeek / Perplexity / 通义千问 / 豆包，单模型故障不阻断整体任务
- **语义解析** — 提取提及率、推荐顺位、引用链接与情感倾向
- **监控看板** — SOV 趋势线、竞品横向对比、引用源热力榜、Prompt 级明细
- **SaaS 多租户** — 邮箱注册登录、JWT 会话、Campaign 按用户隔离
- **国际化** — 中英文界面切换，营销页与控制台均支持
- **定时扫描** — 独立 Scheduler Worker，每日 UTC 02:00 自动执行，06:00 漏跑补偿
- **AI Gateway** — 可选经 CF AI Gateway 代理，24h 缓存降低 Token 消耗
- **告警通知** — SOV 下降、扫描失败、低于 benchmark 等规则，支持 Slack Webhook
- **数据导出** — Prompt 级结果 CSV 导出，便于二次分析
- **开源可部署** — MIT/Apache 前端 + 完整 Worker 源码，可自托管至 Cloudflare

## 产品功能

### GEO / SOV 监测

面向 **Generative Engine Optimization（GEO）** 场景，自动向多个 AI 搜索引擎发送行业 Prompt，统计品牌在回答中的 **Share of Voice（声量占比）**：

- 按 Campaign 配置品牌词与 1～5 个竞品词
- 支持最多 50 条行业测试 Prompt（可引用内置模板库）
- 计算各模型、各 Prompt 下的提及率与推荐顺位
- 趋势图展示 SOV 随时间变化，便于评估 GEO 策略效果

### 多模型并行调度

一次扫描并行调用已配置的 AI 模型，结果独立落库、互不影响：

| 能力 | 说明 |
|------|------|
| 并行请求 | `Promise.allSettled`，单模型超时/5xx 不阻断其他模型 |
| 自动重试 | 失败最多重试 3 次，指数退避 |
| 联网搜索 | OpenAI / Gemini / 千问 / Perplexity 等支持联网检索（需配置 `ENABLE_WEB_SEARCH=1`） |
| 缓存 | 可选 CF AI Gateway，相同 Prompt 24h 内命中缓存 |
| 手动触发 | 控制台一键「立即扫描」，跳过缓存获取最新结果 |

### 竞品与引用分析

- **竞品横向对比**：同一 Prompt 下各品牌提及频次与顺位分布
- **引用源热力榜**：聚合 AI 回答中的外链域名，识别被频繁引用的媒体/测评站
- **Prompt 级明细**：逐条查看原始回答、解析结果、情感标签与引用链接
- **CSV 导出**：按时间范围导出明细，对接 BI 或外部分享

### 项目管理与 SaaS

- **多 Campaign**：顶栏全局切换，localStorage 记住当前项目
- **用户隔离**：每个账号仅可见、操作自己的 Campaign
- **Campaign 设置**：品牌/竞品/Prompt/模型/ Cron / Slack Webhook 一站式配置
- **扫描状态**：实时展示最近一次扫描进度与失败模型

### 告警与运维

- SOV 较基准下降、扫描失败、低于阈值等规则
- Slack Webhook 推送（可测试连通性）
- 独立 Scheduler Worker + 漏跑补偿 Cron
- `/api/health` 健康检查，便于监控探活

### 开发者友好

- 同域 REST API（`/api/*`），Bearer JWT 或 `API_TOKEN` 鉴权
- 内置产品文档页（操作手册、FAQ、API 参考）
- 单命令 `npm run dev` 本地联调，单命令 `npm run deploy` 生产发布

## 竞品对比

AI-SOV Monitor 聚焦 **AI 搜索引擎中的品牌声量**，与传统 SEO 工具及通用 AI 监测产品在能力边界上互补而非完全替代：

| 能力维度 | AI-SOV Monitor | 传统 SEO（Ahrefs / SEMrush 等） | 手动测试（ChatGPT 网页） | 商业 GEO 工具（Profound / Otterly 等） |
|----------|----------------|-----------------------------------|--------------------------|----------------------------------------|
| **监测对象** | ChatGPT、Gemini、DeepSeek、Perplexity、千问、豆包等 AI 回答 |  Google/Bing 自然排名、外链、关键词 | 单次对话，无历史 | 部分 AI 引擎，视产品而定 |
| **SOV / 提及率** | ✅ 自动化统计，多 Prompt 批量 | ❌ 不覆盖 AI 推荐 | ⚠️ 人工估算 | ✅ 通常支持 |
| **竞品对比** | ✅ 同 Prompt 多品牌横向对比 | ⚠️ 多为搜索排名而非 AI 推荐 | ❌ 需重复提问 | ✅ 通常支持 |
| **引用源分析** | ✅ 域名级 Citations 热力榜 | ⚠️ 反向链接 ≠ AI 引用 | ❌ 需人工复制链接 | ✅ 部分产品支持 |
| **多模型覆盖** | ✅ 6 模型可配置，开源可扩展 | ❌ | ❌ 一次一个界面 | ⚠️ 模型数量因产品而异 |
| **定时自动扫描** | ✅ Cron + 手动触发 | ✅ | ❌ | ✅ |
| **数据导出 / API** | ✅ CSV + REST API | ✅ | ❌ | ⚠️ 视套餐 |
| **开源 / 自托管** | ✅ 完整源码，Cloudflare 部署 | ❌ | — | ❌ |
| **定价** | 自托管按 API Token 计费 | 订阅制（较高） | 免费但不可规模化 | 订阅制（通常较高） |
| **适用场景** | 跨境品牌 GEO、代理商多项目管理 | 经典 SEO、外链建设 | 偶尔 spot check | 企业级 GEO 监测 |

**选型建议**：

- 若核心诉求是 **Google 排名与外链**，仍需要 Ahrefs / SEMrush 等传统工具。
- 若需要 **持续、可对比、多模型** 的 AI 声量数据，AI-SOV Monitor 提供开箱 SaaS（[在线演示](https://sov.xuzhen.top)）与开源自托管两种路径。
- 商业 GEO 产品往往在 UI、报告与客户成功上更成熟；本项目的优势在于 **透明、可定制、多模型聚合与低成本 Serverless 架构**。

## 技术架构

基于 Cloudflare Serverless 生态，**前端与 API 合并为同一个 Pages 项目**：

```
                         ┌──────────────────────────────────────────────┐
                         │  Cloudflare Pages: ai-sov-monitor            │
                         │  自定义域: sov.xuzhen.top                       │
                         │                                              │
  浏览器 ── HTTPS ──────►│  /          →  React 静态资源（营销页+控制台）  │
                         │  /api/*     →  _worker.js (REST API)          │
                         └──────────────┬───────────────────────────────┘
                                        │
                           ┌────────────┼────────────┐
                           ▼            ▼            ▼
                     Cloudflare D1   CF AI Gateway   Slack Webhook
                     (SQLite)        (可选缓存)       (可选告警)
                           │            │
                           └────────────┼────────────────────────┐
                                        ▼                        ▼
                              OpenAI · Gemini · DeepSeek · Perplexity
                              通义千问 (DashScope) · 豆包 (火山方舟)
```

| 层级 | 技术 | 目录 |
|------|------|------|
| 前端看板 | React 19 · Vite · Tailwind CSS 4 | `ai-sov-monitor/` |
| 后端 API | Cloudflare Workers（Pages `_worker.js`） | `worker/src/` |
| 数据库 | Cloudflare D1 (SQLite) | `worker/migrations/` |
| 统一部署 | Wrangler Pages | 根目录 `wrangler.toml` |

## 项目结构

```
Ai-SOV-Monitor/
├── wrangler.toml              # Pages 生产部署配置（D1 绑定、环境变量）
├── package.json               # 根脚本：dev / build / deploy
├── ai-sov-monitor/            # 前端 Dashboard
│   ├── src/
│   │   ├── components/        # 看板、Campaign 设置、Prompt 分析等视图
│   │   └── api/               # REST API 客户端
│   ├── .env.example           # 前端环境变量模板
│   └── vite.config.ts         # 开发时 /api 代理至 Worker (8787)
├── worker/                    # 后端 Worker 源码
│   ├── src/
│   │   ├── routes/            # REST API 路由
│   │   ├── services/          # AI 调度与解析
│   │   └── db/                # D1 数据访问层
│   ├── migrations/            # D1 数据库迁移
│   ├── wrangler.jsonc         # 本地 Worker 开发配置
│   ├── wrangler.scheduler.jsonc  # Cron 定时 Worker 配置
│   └── .dev.vars.example      # 本地密钥模板
└── docs/                      # 产品文档
    ├── AI-SOV-Monitor-PRD-v1.0.md
    └── AI-SOV-Monitor-PRD-v1.0.docx
```

## 环境要求

- [Node.js](https://nodejs.org/) 18+（推荐 20+）
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) 3.x
- Cloudflare 账号（部署时需要）

## 快速开始

### 1. 安装依赖

```bash
# 后端
cd worker && npm install

# 前端
cd ai-sov-monitor && npm install
```

### 2. 配置本地密钥

```bash
cp worker/.dev.vars.example worker/.dev.vars
# 编辑 worker/.dev.vars，填入至少一个 AI API Key
```

```bash
cp ai-sov-monitor/.env.example ai-sov-monitor/.env
# 本地开发保持 VITE_API_BASE_URL=/api 即可
```

`worker/.dev.vars` 与 `ai-sov-monitor/.env` 均已被 `.gitignore` 忽略，请勿提交。

### 3. 初始化本地数据库

```bash
npm run db:migrate
```

### 4. 启动开发服务

**推荐：一条命令同时启动 API + 前端**

```bash
npm run dev
```

- API Worker：`http://127.0.0.1:8787`
- 前端：`http://localhost:3000`

也可分两个终端启动：

```bash
# 终端 1 — API Worker（必须先启动，否则登录/注册会失败）
npm run dev:worker

# 终端 2 — 前端
npm run dev:web
```

Vite 会将 `/api` 代理到 Worker。本地登录依赖 `worker/.dev.vars` 中的 `JWT_SECRET`（见 `.dev.vars.example`）。

若页面顶部出现红色提示「API 服务未启动」，说明 Worker 未运行或 8787 端口不可达。

## 部署

生产环境使用 **单一 Pages 项目** 部署，前端与 API 同域（`/api`）：

```bash
npm run deploy
```

该命令依次执行：

1. 构建前端（`VITE_API_BASE_URL=/api`）
2. 打包 Worker 为 `ai-sov-monitor/dist/_worker.js`
3. 应用远程 D1 迁移
4. 发布到 Cloudflare Pages（项目名 `ai-sov-monitor`）

### 生产密钥

Pages 项目的 Secrets 需在 Cloudflare 中单独配置：

```bash
# 示例：配置 DeepSeek Key
printf '%s' 'your-key' | wrangler pages secret put DEEPSEEK_API_KEY --project-name ai-sov-monitor

# 其他可选 Key
wrangler pages secret put OPENAI_API_KEY --project-name ai-sov-monitor
wrangler pages secret put GEMINI_API_KEY --project-name ai-sov-monitor
wrangler pages secret put DASHSCOPE_API_KEY --project-name ai-sov-monitor
wrangler pages secret put DOUBAO_API_KEY --project-name ai-sov-monitor

# 可选：指定模型/接入点（留空则用默认 qwen-plus / doubao-pro-32k）
wrangler pages secret put DASHSCOPE_MODEL --project-name ai-sov-monitor
wrangler pages secret put DOUBAO_MODEL --project-name ai-sov-monitor

# 生产环境建议开启 API 鉴权
wrangler pages secret put API_TOKEN --project-name ai-sov-monitor

# 可选：Slack 告警
wrangler pages secret put SLACK_WEBHOOK_URL --project-name ai-sov-monitor

# 可选：AI Gateway（Account ID 也可放在 wrangler.toml [vars]）
wrangler pages secret put CF_ACCOUNT_ID --project-name ai-sov-monitor
wrangler pages secret put CF_AI_GATEWAY_ID --project-name ai-sov-monitor
```

### 定时扫描 Worker

Pages 项目不支持 Cron Trigger，需单独部署 Scheduler Worker：

```bash
npm run deploy:scheduler
```

Scheduler 需配置与 Pages 相同的 D1 绑定及 AI API Secrets（在 Cloudflare Dashboard 为 `ai-sov-monitor-scheduler` 配置）。

### 可选环境变量

| 变量 | 说明 |
|------|------|
| `CF_ACCOUNT_ID` | Cloudflare Account ID，启用 AI Gateway 时必填 |
| `CF_AI_GATEWAY_ID` | AI Gateway ID |
| `CF_AIG_CACHE_TTL` | Gateway 缓存 TTL（秒），默认 86400 |
| `ENABLE_WEB_SEARCH` | 设为 `1` 启用 OpenAI/Gemini/千问 联网搜索 |
| `SLACK_WEBHOOK_URL` | Slack Incoming Webhook，扫描后推送告警 |

### 首次部署前

1. 在 Cloudflare Dashboard 创建 D1 数据库 `ai-sov-monitor`
2. 将 `wrangler.toml` 中的 `database_id` 替换为实际 ID
3. 执行 `npm run deploy`

### 自定义域名

生产环境使用自定义域名 **sov.xuzhen.top**（API 同域：`https://sov.xuzhen.top/api`）。

在 Cloudflare Dashboard → Pages → `ai-sov-monitor` → **Custom domains** 中添加 `sov.xuzhen.top`，按提示在 DNS 中添加 CNAME 记录指向 Pages 项目即可。前端构建保持 `VITE_API_BASE_URL=/api`，无需为域名单独改代码。

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| GET/POST | `/api/campaigns` | 列表 / 创建 Campaign |
| GET/PUT/DELETE | `/api/campaigns/:id` | 查询 / 更新 / 软删除 |
| GET | `/api/campaigns/:id/sov` | SOV 趋势（`?days=30&model=openai`） |
| GET | `/api/campaigns/:id/competitors` | 竞品对比 |
| GET | `/api/campaigns/:id/citations` | 引用源热力榜（`?limit=50`） |
| GET | `/api/campaigns/:id/results` | Prompt 级明细（分页） |
| GET | `/api/campaigns/:id/results/export` | 导出 CSV（`?days=30`） |
| GET | `/api/prompt-templates` | 行业 Prompt 模板库 |
| POST | `/api/campaigns/:id/run` | 手动触发扫描（跳过缓存） |
| GET | `/api/campaigns/:id/status` | 扫描任务状态 |
| GET | `/api/campaigns/:id/alerts` | 告警列表（SOV 下降、扫描失败等） |
| POST | `/api/campaigns/:id/alerts/test-slack` | 测试 Slack Webhook |

完整接口规范见 [PRD 文档](docs/AI-SOV-Monitor-PRD-v1.0.md#4-api-接口规范)。

若配置了 `API_TOKEN`，服务级请求需携带 Header：`Authorization: Bearer <token>`（与用户 JWT 可并存）。

### 用户认证（SaaS）

平台支持邮箱注册/登录，JWT 会话有效期 7 天。

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 `{ email, password, name? }` |
| POST | `/api/auth/login` | 登录 `{ email, password }` |
| GET | `/api/auth/me` | 当前用户（需 Bearer JWT） |
| PUT | `/api/auth/me` | 更新资料 `{ name }` |
| PUT | `/api/auth/password` | 修改密码 `{ current_password, new_password }` |

**配置 JWT_SECRET**（生产必填）：

```bash
printf '%s' 'your-strong-random-secret' | wrangler pages secret put JWT_SECRET --project-name ai-sov-monitor
```

本地开发在 `worker/.dev.vars` 中设置 `JWT_SECRET=`。配置后，Campaign API 需登录访问；每个用户仅能操作自己的 Campaign（`user_id` 隔离）。

**密码规则**：至少 8 位，包含字母与数字。

## 监测模型

| 标识 | 模型 | 说明 |
|------|------|------|
| `openai` | GPT-4o-mini | OpenAI Chat Completions + 情感二次裁决 |
| `gemini` | Gemini 1.5 / 2.0 Flash | Google Gemini API |
| `deepseek` | DeepSeek Chat | DeepSeek API |
| `perplexity` | Sonar / Sonar Pro | Perplexity 联网搜索 API |
| `qwen` | 通义千问 (qwen-plus 等) | 阿里云 DashScope，可选联网 |
| `doubao` | 豆包 (doubao-pro-32k 等) | 火山方舟 API |

未配置对应 API Key 的模型将在扫描时跳过。Key 名称见 [生产密钥](#生产密钥) 一节。

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 同时启动 Worker API + 前端 |
| `npm run dev:worker` | 启动本地 Worker API |
| `npm run dev:web` | 启动前端开发服务器 |
| `npm run db:migrate` | 应用本地 D1 迁移 |
| `npm run clean` | 清除本地缓存与构建产物（保留 node_modules） |
| `npm run clean:all` | 深度清理，含全部 node_modules（需重装依赖） |
| `npm run build:web` | 仅构建前端 |
| `npm run deploy` | 构建并部署到 Cloudflare Pages |
| `npm run deploy:scheduler` | 部署 Cron 定时扫描 Worker |

## 文档

- **在线演示** — [https://sov.xuzhen.top](https://sov.xuzhen.top)（营销首页 → 注册 → 控制台）
- **产品文档页** — 首页顶栏「文档」或控制台 Sidebar「规范与接口文档」，含操作手册、FAQ、API 参考（支持 `#docs` 直达）
- [产品需求文档 (PRD)](docs/AI-SOV-Monitor-PRD-v1.0.md) — 功能需求、架构设计、数据库 Schema、版本规划
- [PRD 原始文档 (Word)](docs/AI-SOV-Monitor-PRD-v1.0.docx)
- [GitHub 仓库](https://github.com/20140103/Ai-SOV-Monitor) — Issue / PR 欢迎贡献

## License

前端代码基于 Apache-2.0 许可证（见 `ai-sov-monitor/src/App.tsx` 文件头声明）。
