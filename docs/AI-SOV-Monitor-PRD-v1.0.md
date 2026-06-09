# AI-SOV Monitor

**AI 品牌声量监控平台**

产品需求文档 (PRD) · 技术架构方案

| 属性 | 值 |
|------|-----|
| 版本 | v1.0.0 (MVP) |
| 作者 | Zhen Xu |
| 更新日期 | 2025 年 6 月 |
| 状态 | 待评审 |

---

## 1. 项目背景与产品定位

### 1.1 市场痛点

在大模型与生成式搜索全面普及的背景下，GEO（Generative Engine Optimization，生成式引擎优化）正逐步取代或补充传统 SEO，成为品牌数字营销的核心战场。然而，独立站卖家与跨境品牌方目前面临严重的流量盲区——

- 无法定量观测品牌在 ChatGPT Search、Perplexity、Gemini、DeepSeek 等 AI 引擎中的曝光率（Share of Voice, SOV）
- 缺乏竞品横向对比视角，不知道竞品被 AI 推荐的频次是否显著高于自身
- 无法追踪 AI 引用了哪些第三方媒体/测评站，导致 PR 铺量方向盲目
- 传统 SEO 监控工具（如 Ahrefs、SEMrush）完全不覆盖 AI 引擎的推荐行为

### 1.2 产品定位

AI-SOV Monitor 通过自动化调度与多模型语义解析，为跨境电商品牌方提供可视化的 AI 提及率（Mention Rate）与引用源（Citations）监测服务，帮助品牌方将 GEO 策略从「凭感觉」升级为「数据驱动」。

### 1.3 目标用户

| 用户类型 | 说明 |
|----------|------|
| **主要用户** | 跨境电商品牌方 / 独立站运营团队，月均 GMV ≥ ¥50 万，有明确品牌建设诉求 |
| **次要用户** | 数字营销代理商，同时服务多个品牌，需要多项目管理能力 |
| **潜在用户** | SaaS / 软件出海团队，关注在 AI 搜索中的产品曝光与竞争排名 |

---

## 2. 核心功能需求

### 2.1 项目与配置管理（Campaign Management）

用户可为特定品牌建立独立监控项目，每个项目包含以下核心配置参数：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `brand_name` | String | 目标品牌词，大小写不敏感匹配，如 `"Anker"` |
| `competitors` | Array\<String\> | 竞品词列表，MVP 限 1~5 个，如 `["Baseus", "UGREEN"]` |
| `prompts` | Array\<String\> | 行业测试词阵列，MVP 限最多 50 条/项目 |
| `cron_schedule` | String | 调度策略，默认 `"0 2 * * *"`（每日 UTC 02:00 执行） |
| `models` | Array\<String\> | 目标监测模型列表，可多选，默认全选 |
| `is_active` | Boolean | 项目启停开关，停用后 Cron 不触发 |

### 2.2 智能多模型调度器（AI Dispatcher）

调度器被 Cron Trigger 激活后，并行异步请求所有已配置的 AI 模型 API，确保单模型故障不阻断整体任务。

#### MVP 覆盖模型

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `openai` | GPT-4o-mini（联网版） | OpenAI ChatGPT Search，通过 Web Search 工具联网 |
| `gemini` | Gemini 1.5 Flash | Google Gemini，支持 Grounding 联网搜索 |
| `deepseek` | DeepSeek V3（联网版） | 国产大模型，在中国市场搜索行为中影响力较强 |

#### 容错机制

- **单模型超时或 HTTP 5xx**：自动重试最多 3 次，每次间隔 5 秒指数退避
- **重试耗尽后**：写入 `status='failed'` 记录，不中断其他模型任务
- **并发控制**：使用 `Promise.allSettled()` 确保所有 Promise 独立结算
- **CF AI Gateway 缓存**：相同 Prompt 在 24h 内命中缓存，不消耗 Token

### 2.3 数据解析与语义提取引擎（Data Extraction）

系统对 AI 返回的原始 Markdown 文本进行清洗，提取以下结构化字段：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `is_mentioned` | Integer (0/1) | 品牌词是否出现在回答正文中（大小写不敏感） |
| `mention_rank` | Integer | 品牌词在推荐列表中的排序位置；未出现则为 0 |
| `citations` | JSON Array | 正则抽取回答中包含的 `https://` 引用链接，含域名与完整 URL |
| `sentiment` | Enum | 对品牌的情感倾向：Positive（推荐）/ Neutral（罗列）/ Negative（吐槽） |
| `raw_response` | Text | 保存 AI 原始回答全文，用于人工抽查与复核 |

#### 情感分析流程

情感分析采用二次裁决策略，避免硬规则误判：

1. **第一步**：主调度模型在回答中提及品牌时，系统提取包含品牌词的上下文段落（前后各 200 字符）
2. **第二步**：将该片段发送给 GPT-4o-mini，使用结构化 Prompt 要求其仅输出 JSON：`{"sentiment": "Positive|Neutral|Negative", "reason": "..."}`
3. **第三步**：解析 JSON 并写入数据库；解析失败则回退为 Neutral

### 2.4 监控看板（Dashboard）

#### 模块 A：AI SOV 趋势线

展示过去 30 天内，各模型下目标品牌提及率（被提及次数 / 总 Prompt 数）的折线图，支持按模型筛选。

#### 模块 B：竞品横向对比图

柱状图展示在同一批 Prompts 下，目标品牌与各竞品在选定时间段内的被提及频次对比，支持按模型和日期范围筛选。

#### 模块 C：引用源热力榜

汇总所有被引用的第三方链接，按域名计数降序排列，用于精准指导全网 PR 铺量方向。该榜单可直接输出为 CSV，交付给内容运营团队。

#### 模块 D：Prompt 级明细表（v1.1 规划）

逐条展示每个 Prompt 在各模型下的完整解析结果，支持按日期、模型、是否被提及进行筛选与导出。

---

## 3. 技术架构设计方案

### 3.1 整体架构概览

本架构 100% 依赖 Cloudflare Serverless 生态，实现零服务器运维（Zero-Infra）和极低成本运行。所有计算、存储、调度均在 Cloudflare 全球边缘网络完成，无需传统云服务器。

| 架构层级 | 选用产品 | 职责描述 |
|----------|----------|----------|
| 前端静态托管 | Cloudflare Pages | 部署轻量级分析看板，全球 CDN 节点直发，支持 React 单页应用 |
| 核心业务网关 | Cloudflare Workers | 承载 REST API、Cron 定时调度、文本正则清洗与结构化解析 |
| AI 流量代理 | CF AI Gateway | 统一代理各 AI 模型请求，提供缓存、速率控制、Token 消耗监控，降低 API 成本 |
| 结构化存储 | Cloudflare D1 | 边缘分布式 SQLite，存储项目配置、Prompts 及历史监控结果 |
| 定时触发器 | Cron Triggers | Workers 原生组件，每日 UTC 02:00 自动激活监控调度脚本 |
| 语义裁决模型 | GPT-4o-mini | 对原始 AI 回答做二次情感分析（Positive / Neutral / Negative） |

### 3.2 数据流向

1. Cron Trigger（UTC 02:00）→ 触发 Worker 调度脚本
2. Worker 读取 D1 中所有 `is_active = 1` 的 Campaign 及其 Prompts
3. Worker 通过 AI Gateway 并发请求 GPT-4o-mini / Gemini / DeepSeek
4. Worker 对每条回答执行文本清洗 + 情感二次裁决
5. 结构化结果写入 D1 `sov_results` 表，原始回答一并存储
6. 前端 Dashboard（Cloudflare Pages）通过 Worker REST API 查询 D1 并渲染图表

### 3.3 AI Gateway 配置要点

- **统一接入路由**：所有 AI 请求经由 CF AI Gateway 转发，无需在 Worker 中硬编码各厂商 Base URL
- **请求缓存**：相同 Prompt + 相同模型在 24h 内命中缓存，预估节省 30%~50% Token 消耗
- **速率限制**：为每个 AI 提供商单独配置 RPM 上限，防止超出 API 配额导致扣费
- **可观测性**：在 CF Dashboard 中实时查看 Token 消耗明细与各模型错误率

---

## 4. API 接口规范

### 4.1 Campaign 管理接口

| 方法 | 接口路径 | 说明 |
|------|----------|------|
| GET | `/api/campaigns` | 获取当前用户所有项目列表，含最近一次运行状态 |
| POST | `/api/campaigns` | 创建新监控项目，Body 含 `brand_name` / `competitors` / `prompts` / `schedule` |
| PUT | `/api/campaigns/:id` | 更新项目配置（含启停 `is_active` 开关） |
| DELETE | `/api/campaigns/:id` | 软删除项目（保留历史数据，仅停止调度） |

### 4.2 数据查询接口

| 方法 | 接口路径 | 说明 |
|------|----------|------|
| GET | `/api/campaigns/:id/sov` | 查询 SOV 趋势数据，支持 `?days=30&model=openai` 参数 |
| GET | `/api/campaigns/:id/competitors` | 查询竞品横向对比数据，返回各品牌提及次数 |
| GET | `/api/campaigns/:id/citations` | 查询引用源热力榜，按域名聚合，支持 `?limit=50` |
| GET | `/api/campaigns/:id/results` | 查询 Prompt 级明细，支持分页 `?page=1&size=50` |

### 4.3 手动触发接口

| 方法 | 接口路径 | 说明 |
|------|----------|------|
| POST | `/api/campaigns/:id/run` | 手动触发单次全量扫描（跳过缓存，强制执行） |
| GET | `/api/campaigns/:id/status` | 查询当前扫描任务状态（`pending` / `running` / `done` / `failed`） |

---

## 5. D1 数据库设计

### 5.1 建表 DDL

以下为完整的 D1 SQLite 建表语句（MVP 版本）：

```sql
-- ① 监控项目表
CREATE TABLE IF NOT EXISTS campaigns (
  id          TEXT    PRIMARY KEY,
  brand_name  TEXT    NOT NULL,
  competitors TEXT,                          -- JSON: ["Baseus","UGREEN"]
  is_active   INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT    DEFAULT (datetime('now')),
  updated_at  TEXT    DEFAULT (datetime('now'))
);

-- ② Prompt 词库表
CREATE TABLE IF NOT EXISTS monitor_prompts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT    NOT NULL,
  prompt_text TEXT    NOT NULL,
  is_active   INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT    DEFAULT (datetime('now')),
  FOREIGN KEY(campaign_id) REFERENCES campaigns(id)
);

-- ③ 监控结果表（核心）
CREATE TABLE IF NOT EXISTS sov_results (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp    TEXT    NOT NULL,
  campaign_id  TEXT    NOT NULL,
  model_name   TEXT    NOT NULL,
  prompt_text  TEXT    NOT NULL,
  is_mentioned INTEGER NOT NULL DEFAULT 0,
  mention_rank INTEGER NOT NULL DEFAULT 0,
  citations    TEXT,                         -- JSON: [{"domain":"...","url":"..."}]
  sentiment    TEXT    CHECK(sentiment IN ('Positive','Neutral','Negative')),
  run_status   TEXT    DEFAULT 'done',       -- done / failed / cached
  raw_response TEXT,
  FOREIGN KEY(campaign_id) REFERENCES campaigns(id)
);

-- ④ 索引优化
CREATE INDEX IF NOT EXISTS idx_sov_query
  ON sov_results(campaign_id, timestamp, model_name);

CREATE INDEX IF NOT EXISTS idx_sov_mention
  ON sov_results(campaign_id, is_mentioned, timestamp);
```

### 5.2 sov_results 字段说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `id` | INTEGER | 自增主键 |
| `timestamp` | TEXT | 扫描执行时间，ISO 8601 格式（UTC） |
| `campaign_id` | TEXT | 关联的监控项目 ID（外键） |
| `model_name` | TEXT | 执行本次扫描的 AI 模型标识，如 `'openai'`、`'gemini'` |
| `prompt_text` | TEXT | 本次测试使用的完整 Prompt 文本 |
| `is_mentioned` | INTEGER | 品牌是否被提及：1 = 是，0 = 否 |
| `mention_rank` | INTEGER | 推荐列表中的排名，0 表示未出现在列表中 |
| `citations` | TEXT | JSON 数组，每项含 `domain` 和 `url` 两个字段 |
| `sentiment` | TEXT | 情感标签：Positive / Neutral / Negative |
| `run_status` | TEXT | 本条记录状态：done / failed / cached |
| `raw_response` | TEXT | AI 模型原始回答全文（Markdown） |

---

## 6. 版本规划与里程碑

### 6.1 MVP（v1.0.0）—— 目标 4 周交付

| 阶段 | 模块 | 交付内容 |
|------|------|----------|
| Week 1 | 基础架构 | D1 建表、Workers 骨架、CF Pages 初始化、AI Gateway 配置、环境变量管理 |
| Week 2 | 调度与采集 | Cron 调度脚本、多模型并发请求、容错重试逻辑、原始结果入库 |
| Week 3 | 解析与 API | 文本清洗、提及检测、Rank 提取、Citation 抽取、情感裁决、REST API |
| Week 4 | 前端看板 | SOV 趋势线、竞品对比图、Citation 热力榜、基础 Auth |

### 6.2 v1.1 扩展功能规划

- Prompt 级明细表与 CSV 导出
- 邮件/Webhook 告警（SOV 周环比下降超 20% 时触发）
- Perplexity AI 模型接入
- 多用户 / 多项目权限管理（Teams 功能）
- Prompt 模板库：内置行业通用测试词模板（3C 数码 / 美妆 / 户外运动等）

### 6.3 v2.0 长期愿景

- AI 搜索结果截图存档（视觉留证）
- GEO 建议引擎：基于 Citation 分析，自动推荐应铺量的媒体站点
- 竞品监控报告自动生成（Weekly PDF Report）
- 公开 API 支持第三方 BI 工具接入（如 Metabase、Grafana）

---

## 7. 非功能性需求

### 7.1 性能

- 单次全量扫描（50 Prompts × 3 模型 = 150 请求）应在 **5 分钟内**完成
- Dashboard API 响应时间 P95 ≤ **500ms**（D1 查询已命中索引）
- CF Pages 首屏加载 ≤ **2s**（全球 CDN 节点）

### 7.2 可靠性

- AI 接口请求成功率目标 ≥ **95%**（含重试机制）
- D1 写入成功率目标 ≥ **99.9%**（Cloudflare 保障）
- Cron 任务漏触发自动补偿：检测当日是否存在记录，若无则在 UTC 06:00 补跑

### 7.3 安全性

- AI API Keys 仅存储于 CF Workers Secrets，不出现在代码仓库与环境变量配置文件中
- Dashboard 需 Bearer Token 鉴权，MVP 阶段可使用 CF Access 单点登录
- D1 数据库不对公网直接暴露，仅通过 Workers 访问

### 7.4 成本估算（MVP 阶段）

| 服务 | 计费模式 | 说明 |
|------|----------|------|
| Cloudflare Workers | 免费套餐 | 10 万次请求/天，Cron 任务不计入配额 |
| Cloudflare D1 | 免费套餐 | 500 万行读/天，10 万行写/天（MVP 远低于上限） |
| Cloudflare AI Gateway | 免费套餐 | 缓存层零成本，仅 Token 消耗向 AI 厂商付费 |
| OpenAI GPT-4o-mini | 按量付费 | 约 $0.0001/1K tokens，50 Prompts/天约 $0.05~0.20/天 |
| Gemini 1.5 Flash | 免费套餐 | 每日 1500 次请求免费（Google AI Studio） |
| DeepSeek V3 | 按量付费 | 约 ¥0.001/1K tokens，成本极低 |

---

## 8. 附录

### 8.1 核心术语

| 术语 | 英文全称 | 说明 |
|------|----------|------|
| SOV | Share of Voice | 品牌在特定 Prompt 集合中被 AI 提及的比率 |
| GEO | Generative Engine Optimization | 专为提升品牌在 AI 生成结果中曝光率的优化策略 |
| Citation | 引用源 | AI 回答中引用的第三方链接，代表 AI "信任" 的内容来源 |
| Mention Rank | 提及顺位 | 品牌在 AI 推荐列表中的位次，1 为首推 |
| Cron Trigger | 定时触发器 | Cloudflare Workers 原生支持的 cron 表达式调度能力 |
| AI Gateway | AI 流量代理 | Cloudflare 提供的统一 AI API 代理层，支持缓存与监控 |

### 8.2 Prompt 设计规范

MVP 阶段建议每个项目配置 3 类 Prompt，覆盖不同购买决策场景：

1. **直接品类询问型**：`"What are the best USB-C chargers in 2024?"`
2. **场景需求型**：`"I need a portable charger for travel, what do you recommend?"`
3. **竞品比较型**：`"Compare Anker vs Baseus charging products"`

Prompt 应使用目标市场的自然语言（英文市场用英文），长度建议 10~30 词，避免过于具体的型号词。

---

*AI-SOV Monitor PRD · v1.0.0 · Zhen Xu · 2025*
