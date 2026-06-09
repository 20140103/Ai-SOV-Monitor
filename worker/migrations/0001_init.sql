-- ① 监控项目表
CREATE TABLE IF NOT EXISTS campaigns (
    id            TEXT    PRIMARY KEY,
    brand_name    TEXT    NOT NULL,
    competitors   TEXT,                          -- JSON: ["Baseus","UGREEN"]
    cron_schedule TEXT    NOT NULL DEFAULT '0 2 * * *',
    models        TEXT    NOT NULL DEFAULT '["openai","gemini","deepseek"]',
    is_active     INTEGER NOT NULL DEFAULT 1,
    deleted_at    TEXT,
    created_at    TEXT    DEFAULT (datetime('now')),
    updated_at    TEXT    DEFAULT (datetime('now'))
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
    citations    TEXT,
    sentiment    TEXT    CHECK(sentiment IN ('Positive','Neutral','Negative')),
    run_status   TEXT    DEFAULT 'done',
    raw_response TEXT,
    run_id       TEXT,
    FOREIGN KEY(campaign_id) REFERENCES campaigns(id)
);

-- ④ 扫描任务状态表
CREATE TABLE IF NOT EXISTS campaign_runs (
    id           TEXT    PRIMARY KEY,
    campaign_id  TEXT    NOT NULL,
    status       TEXT    NOT NULL DEFAULT 'pending',
    started_at   TEXT,
    finished_at  TEXT,
    error_message TEXT,
    FOREIGN KEY(campaign_id) REFERENCES campaigns(id)
);

-- ⑤ 索引优化
CREATE INDEX IF NOT EXISTS idx_sov_query
    ON sov_results(campaign_id, timestamp, model_name);

CREATE INDEX IF NOT EXISTS idx_sov_mention
    ON sov_results(campaign_id, is_mentioned, timestamp);

CREATE INDEX IF NOT EXISTS idx_prompts_campaign
    ON monitor_prompts(campaign_id, is_active);

CREATE INDEX IF NOT EXISTS idx_runs_campaign
    ON campaign_runs(campaign_id, started_at DESC);
