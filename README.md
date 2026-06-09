# AI-SOV Monitor

**AI 品牌声量监控平台** — 为跨境电商品牌提供 AI 搜索引擎中的 Share of Voice（SOV）监测、竞品对比与引用源分析。

通过自动化调度与多模型语义解析，帮助品牌方将 GEO（Generative Engine Optimization）策略从「凭感觉」升级为「数据驱动」。

| 属性 | 值 |
|------|-----|
| 版本 | v1.0.0 (MVP) |
| 生产地址 | https://ai-sov-monitor.pages.dev |
| 状态 | 开发中 |

## 功能概览

- **Campaign 管理** — 配置品牌词、竞品、测试 Prompt、调度策略与监测模型
- **多模型调度** — 并行请求 OpenAI / Gemini / DeepSeek，单模型故障不阻断整体任务
- **语义解析** — 提取提及率、推荐顺位、引用链接与情感倾向
- **监控看板** — SOV 趋势线、竞品横向对比、引用源热力榜、Prompt 级明细
- **定时扫描** — 每日 UTC 02:00 自动执行，06:00 漏跑补偿（待配置 Cron）

## 技术架构

基于 Cloudflare Serverless 生态，**前端与 API 合并为同一个 Pages 项目**：

```
                         ┌─────────────────────────────────────┐
                         │   Cloudflare Pages: ai-sov-monitor   │
                         │                                     │
  浏览器 ── HTTPS ──────►│  /          →  React 静态资源        │
                         │  /api/*     →  _worker.js (API)     │
                         └──────────────┬──────────────────────┘
                                        │
                           ┌────────────┼────────────┐
                           ▼            ▼            ▼
                     Cloudflare D1   OpenAI API   Gemini / DeepSeek
                     (SQLite)        (情感裁决)    (多模型扫描)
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

需要两个终端：

```bash
# 终端 1 — API Worker（http://127.0.0.1:8787）
npm run dev:worker

# 终端 2 — 前端 Dashboard（http://localhost:3000）
npm run dev:web
```

Vite 会将 `/api` 代理到 Worker，无需修改 `VITE_API_BASE_URL`。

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

# 生产环境建议开启 API 鉴权
wrangler pages secret put API_TOKEN --project-name ai-sov-monitor
```

### 首次部署前

1. 在 Cloudflare Dashboard 创建 D1 数据库 `ai-sov-monitor`
2. 将 `wrangler.toml` 中的 `database_id` 替换为实际 ID
3. 执行 `npm run deploy`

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
| POST | `/api/campaigns/:id/run` | 手动触发扫描 |
| GET | `/api/campaigns/:id/status` | 扫描任务状态 |

完整接口规范见 [PRD 文档](docs/AI-SOV-Monitor-PRD-v1.0.md#4-api-接口规范)。

若配置了 `API_TOKEN`，请求需携带 Header：`Authorization: Bearer <token>`。

## 监测模型（MVP）

| 标识 | 模型 | 说明 |
|------|------|------|
| `openai` | GPT-4o-mini | OpenAI Chat Completions + 情感二次裁决 |
| `gemini` | Gemini 1.5 Flash | Google Gemini API |
| `deepseek` | DeepSeek Chat | DeepSeek API |

未配置对应 API Key 的模型将在扫描时跳过。

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev:worker` | 启动本地 Worker API |
| `npm run dev:web` | 启动前端开发服务器 |
| `npm run db:migrate` | 应用本地 D1 迁移 |
| `npm run build:web` | 仅构建前端 |
| `npm run deploy` | 构建并部署到 Cloudflare Pages |

## 文档

- [产品需求文档 (PRD)](docs/AI-SOV-Monitor-PRD-v1.0.md) — 功能需求、架构设计、数据库 Schema、版本规划
- [PRD 原始文档 (Word)](docs/AI-SOV-Monitor-PRD-v1.0.docx)

## License

前端代码基于 Apache-2.0 许可证（见 `ai-sov-monitor/src/App.tsx` 文件头声明）。
