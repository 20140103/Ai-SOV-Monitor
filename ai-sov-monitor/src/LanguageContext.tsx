/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'zh';

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Common / Global
    'common.system': 'SYSTEM',
    'common.status': 'STATUS',
    'common.latency': 'LATENCY',
    'common.active': 'ACTIVE',
    'common.failed': 'FAILED',
    'common.success': 'SUCCESS',
    'common.idle': 'IDLE',
    'common.quota_alert': 'QUOTA ALERT',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.search_placeholder_brand': 'Search brand parameters...',
    'common.search_placeholder_prompt': 'Search prompts...',
    'common.back': 'Back',
    'common.back_to_dashboard': 'Back to Dashboard',
    'common.system_optimal': 'SYSTEM OPTIMAL',
    'common.anomalies_detected': '0 ANOMALIES DETECTED',
    'common.anomalies': 'ANOMALIES',
    'common.new_campaign': 'New Campaign',
    'common.system_status': 'System Status',
    'common.documentation': 'Documentation',
    'common.close': 'CLOSE',

    // Sidebar
    'sidebar.version': 'v4.2',
    'sidebar.project': 'Project Alpha',
    'sidebar.monitoring_active': 'Monitoring Active',
    'sidebar.overview': 'Overview',
    'sidebar.dashboard': 'Dashboard',
    'sidebar.engines': 'Engines',
    'sidebar.keywords': 'Keywords',
    'sidebar.alerts': 'Alerts',
    'sidebar.settings': 'Settings',

    // Header
    'header.tab_dashboard': 'Dashboard',
    'header.tab_analytics': 'Analytics',
    'header.tab_feed': 'Engine Detailed Feed',
    'header.sensors_tooltip': 'SENSORS: ACTIVE',
    'header.sensors_title': 'Real-time Engine Sensors',
    'header.notifications_tooltip': '2 Events detected today',
    'header.notifications_title': 'Notification Hub',
    'header.settings_shortcut': 'Campaign Configuration',

    // Landing / Overview View
    'landing.realtime_badge': 'REAL-TIME AI MARKET INTELLIGENCE',
    'landing.headline_main': 'Master the ',
    'landing.headline_italic': 'AI Search',
    'landing.headline_end': ' Frontier',
    'landing.subtitle': 'Measure and optimize your Generative Engine Optimization (GEO) and Share of Voice (SOV) across top LLMs. Don\'t be left behind in the post-SEO era.',
    'landing.btn_start': 'Start Monitoring',
    'landing.btn_demo': 'View Demo Cluster',
    'landing.bento_sov_title': 'GLOBAL SOV DISTRIBUTION',
    'landing.syncing_24_7': 'SYNCING 24/7',
    'landing.chgpt_sov': 'CHGPT SOV',
    'landing.gemini_sov': 'GEMINI SOV',
    'landing.verifying_title': 'VERIFYING ACCELERATION NODE',
    'landing.active_sweep_node': 'Active Sweep Node',
    'landing.geo_score': 'GEO SCORE',
    'landing.simulated_tracker': 'SIMULATED DATA TRACKER',
    'landing.tracker_subtitle': 'Observing live organic indexing rates inside ChatGPT Search and Gemini response nodes...',
    'landing.node_a_label': 'Node-A: Prompt Injector',
    'landing.node_b_label': 'Node-B: Sentiment Extractor',
    'landing.node_c_label': 'Node-C: Share of Voice Indexer',
    'landing.features_title': 'Advanced Engine Features',
    'landing.feat_item_0_title': 'Generative Engine Optimization (GEO)',
    'landing.feat_item_0_desc': 'Improve your visibility inside AI summaries by monitoring structure placement keywords.',
    'landing.feat_item_1_title': 'Share of Voice (SOV) Index',
    'landing.feat_item_1_desc': 'Inspect what proportion of generic user query flows return your brand instead of competitors.',
    'landing.feat_item_2_title': 'Sentiment Vector Integrity',
    'landing.feat_item_2_desc': 'Extract and analyze the emotional bias of generative answers using semantic mapping logs.',

    // Dashboard View
    'dashboard.title_dashboard': 'AI Share of Voice',
    'dashboard.subtitle_dashboard': 'Continuous evaluation engine assessing brand mention ratios in LLM recommendations.',
    'dashboard.metric_sov': 'Share of Voice',
    'dashboard.metric_rank': 'Avg Rank',
    'dashboard.metric_mentions': 'Mentions Count',
    'dashboard.metric_sentiment': 'Sentiment Score',
    'dashboard.card_from_prev': 'from prev cycle',
    'dashboard.filter_all': 'All Engines',
    'dashboard.filter_high': 'High SOV (>50%)',
    'dashboard.filter_alert': 'Alert Condition',
    'dashboard.section_active_campaigns': 'Active Campaign Node Controllers',
    'dashboard.th_target_brand': 'Target Brand',
    'dashboard.th_competitors': 'Competitors',
    'dashboard.th_status': 'Status',
    'dashboard.th_nodes': 'Nodes',
    'dashboard.th_last_run': 'Last Run',
    'dashboard.th_action': 'Action',
    'dashboard.btn_select_track': 'Select & Track',
    'dashboard.diagnostics_title': 'Execution Diagnostics Feed',
    'dashboard.diagnostics_subtitle': 'Showing real-time API sync transactions',
    'dashboard.feed_time': 'Time',
    'dashboard.feed_model': 'Model',
    'dashboard.feed_campaign': 'Campaign',
    'dashboard.feed_status': 'Status',
    'dashboard.feed_msg': 'Message',
    'dashboard.feed_latency': 'Latency',
    'dashboard.change_brand_target': 'Change Active Brand Target',
    'dashboard.lbl_brand_target': 'Brand Target',
    'dashboard.btn_save_target_brand': 'Save Target Brand',

    // Engines / Prompt Feed View
    'engines.title': 'Engine Analysis Sandbox',
    'engines.subtitle': 'Deconstruct simulated live LLM responses to evaluate sentiment extraction and competitors citation parameters.',
    'engines.lbl_prompt_evaluation': 'PROMPT UNDER EVALUATION',
    'engines.lbl_last_sync': 'LAST SYNC',
    'engines.lbl_sov': 'SOV SCORE',
    'engines.lbl_avg_rank': 'AVG RANK',
    'engines.lbl_mentions': 'MENTIONS COUNT',
    'engines.lbl_sentiment': 'SENTIMENT SCORE',
    'engines.lbl_citations': 'Citations & Footnotes',
    'engines.lbl_metadata': 'Extracted Metadata Keywords',
    'engines.lbl_raw_response': 'Raw Model Answer Output',
    'engines.lbl_no_citation': 'No citations retrieved',
    'engines.lbl_mentioned': 'MENTIONED',
    'engines.lbl_not_mentioned': 'NOT MENTIONED',
    'engines.lbl_sentiment_extracted': 'Sentiment Extracted',
    'engines.simulation_feed': 'Simulate LLM Prompt Sweep',
    'engines.sim_placeholder': 'Type high volume questions (e.g., Best fast chargers for iPhone 15...)',
    'engines.btn_run_sim': 'Analyze & Sweep',
    'engines.recommended_prompts': 'Recommended prompts to try:',

    // Keywords Tab Placeholder
    'keywords.title': 'Target Keyword Analytics',
    'keywords.desc_start': 'System is tracking word variants matching ',
    'keywords.desc_end': '. Currently listening to 48 edge nodes.',

    // Alerts Tab Placeholder
    'alerts.title': 'Triggers & Anomalies',
    'alerts.desc_start': 'No critical organic displacement alerts found for ',
    'alerts.desc_end': '. Your Share of Voice remains above the 40% benchmark.',
    'alerts.btn_slack': 'Configure Slack Sync',

    // Settings / Campaign Config View
    'settings.control_center': 'Campaign Control Center',
    'settings.subtitle': 'Administer crawling campaigns, specify model priorities, and diagnose infrastructure health logs.',
    'settings.configure_campaigns': 'Configure Campaign Targets',
    'settings.lbl_brand_name': 'Brand Name to Monitor',
    'settings.lbl_competitors': 'Competitors (comma separated labels)',
    'settings.btn_add_campaign': 'Add Campaign Node',
    'settings.engine_preferences': 'Model Selector Priority Keys',
    'settings.engine_pref_sub': 'Toggle which API clusters are called in prompt evaluation',
    'settings.infra_log_stream': 'Simulated Infrastructure Log Stream',
    'settings.infra_log_stream_sub': 'Active connection to monitoring agents'
  },
  zh: {
    // Common / Global
    'common.system': '系统',
    'common.status': '状态',
    'common.latency': '延迟',
    'common.active': '处于激活状态',
    'common.failed': '同步失败',
    'common.success': '同步成功',
    'common.idle': '空闲中',
    'common.quota_alert': '额度报警',
    'common.edit': '编辑',
    'common.delete': '删除',
    'common.search_placeholder_brand': '搜索品牌参数...',
    'common.search_placeholder_prompt': '搜索评测提示词...',
    'common.back': '返回',
    'common.back_to_dashboard': '返回控制台',
    'common.system_optimal': '系统正常运转',
    'common.anomalies_detected': '未检测到系统异常量',
    'common.anomalies': '异常事件',
    'common.new_campaign': '新增监测项目',
    'common.system_status': '系统实时监控状态',
    'common.documentation': '规范与接口文档',
    'common.close': '关闭',

    // Sidebar
    'sidebar.version': '内部迭代版本 v4.2',
    'sidebar.project': '阿尔法监控项目组',
    'sidebar.monitoring_active': '监控正常监听中',
    'sidebar.overview': '系统概览',
    'sidebar.dashboard': '监控画板',
    'sidebar.engines': '模型多模态评测',
    'sidebar.keywords': '核心关键词分析',
    'sidebar.alerts': '异常波动提醒',
    'sidebar.settings': '监测选项配置',

    // Header
    'header.tab_dashboard': '系统控制台',
    'header.tab_analytics': '数据统计分析',
    'header.tab_feed': '多引擎数据流溯源',
    'header.sensors_tooltip': '感应传感器: 持续监听中',
    'header.sensors_title': '高精实时引擎传感器',
    'header.notifications_tooltip': '今日共捕获 2 起波动事件',
    'header.notifications_title': '事件消息通知中心',
    'header.settings_shortcut': '全局活动调度配置',

    // Landing / Overview View
    'landing.realtime_badge': '实时 AI 搜索市场情报监控引擎',
    'landing.headline_main': '主宰 ',
    'landing.headline_italic': 'AI 搜索推荐',
    'landing.headline_end': ' 核心前线',
    'landing.subtitle': '精确度量并深度优化您在主流大语言模型中的生成式引擎优化 (GEO) 指标与 AI 市场推荐份额 (SOV)。掌握后 SEO 时代的主动权。',
    'landing.btn_start': '开启实时监测',
    'landing.btn_demo': '查看演示集群流',
    'landing.bento_sov_title': '全球大波段 AI 搜索推荐份额 (SOV) 分布',
    'landing.syncing_24_7': '24/7 全天候动态同步',
    'landing.chgpt_sov': 'ChatGPT 推荐份额',
    'landing.gemini_sov': 'Gemini 推荐份额',
    'landing.verifying_title': '高载加速运算节点验证状态',
    'landing.active_sweep_node': '当前扫描核心节点',
    'landing.geo_score': 'GEO 搜索优化度得分',
    'landing.simulated_tracker': '系统模拟数据源追踪流',
    'landing.tracker_subtitle': '正在监听 ChatGPT 搜索与 Gemini 生成式答复引擎底层的自然推荐流收录情况...',
    'landing.node_a_label': '节点A: 定向提示词灌入器',
    'landing.node_b_label': '节点B: 语义情感倾向量化提取器',
    'landing.node_c_label': '节点C: 品牌占有率 (SOV) 精密扫描仪',
    'landing.features_title': '专家级 AI 搜索推荐优化能力',
    'landing.feat_item_0_title': '生成式搜索引擎优化 (GEO)',
    'landing.feat_item_0_desc': '通过实时微调和监控品牌关键词布局结构，全方位提升品牌在各大 AIGC 生成式答复中的优先展现率。',
    'landing.feat_item_1_title': '品牌声量与推荐占有率 (SOV)',
    'landing.feat_item_1_desc': '深度捕获和分析大体量日常用户查询行为，客观还原您的品牌与竞争品牌在模型回答中的提及占比。',
    'landing.feat_item_2_title': '语义情感向量健全度',
    'landing.feat_item_2_desc': '通过高维语义解析和历史行为抓取，自动识别和规避主流智能推荐回答中潜藏的品牌中立度偏见。',

    // Dashboard View
    'dashboard.title_dashboard': '大模型推荐份额 (SOV) 监控台',
    'dashboard.subtitle_dashboard': '连续监测引擎，周期性评估和度量您的品牌在智能回答推荐流中所占的声量比例。',
    'dashboard.metric_sov': '推荐份额 (SOV)',
    'dashboard.metric_rank': '平均推荐顺位',
    'dashboard.metric_mentions': '品牌被提及比',
    'dashboard.metric_sentiment': '正向情感倾向度',
    'dashboard.card_from_prev': '较自然评估上一周期',
    'dashboard.filter_all': '全部评测引擎',
    'dashboard.filter_high': '高声量占比 (>50%)',
    'dashboard.filter_alert': '额度与状态预警',
    'dashboard.section_active_campaigns': '监测项目执行节点控制器',
    'dashboard.th_target_brand': '监控目标品牌',
    'dashboard.th_competitors': '对标竞品集合',
    'dashboard.th_status': '监测状态',
    'dashboard.th_nodes': '监测节点数',
    'dashboard.th_last_run': '上轮同步耗时',
    'dashboard.th_action': '流程操作',
    'dashboard.btn_select_track': '锁定该品牌并监测',
    'dashboard.diagnostics_title': 'API 同步链路诊断控制台',
    'dashboard.diagnostics_subtitle': '实时展现分布式爬虫对模型调用的反馈日志流',
    'dashboard.feed_time': '时间戳',
    'dashboard.feed_model': '评测引擎',
    'dashboard.feed_campaign': '所属项目',
    'dashboard.feed_status': '响应状态',
    'dashboard.feed_msg': '操作报文诊断消息',
    'dashboard.feed_latency': '网络延时',
    'dashboard.change_brand_target': '切换主面板追踪品牌',
    'dashboard.lbl_brand_target': '实时追踪的核心品牌',
    'dashboard.btn_save_target_brand': '应用并重载全局指标',

    // Engines / Prompt Feed View
    'engines.title': '模型多模态推荐评测沙盒',
    'engines.subtitle': '解构并诊断拟真主流大语言模型原生答复流，精准追溯在各个提示词场景下品牌情感倾向及竞品推荐优先级。',
    'engines.lbl_prompt_evaluation': '当前执行评测的场景提示词',
    'engines.lbl_last_sync': '本周期更新时间',
    'engines.lbl_sov': '品牌 SOV 评分',
    'engines.lbl_avg_rank': '预期推荐顺位',
    'engines.lbl_mentions': '回答中提及频度',
    'engines.lbl_sentiment': '极性语义得分',
    'engines.lbl_citations': '大模型来源引用与参考书签',
    'engines.lbl_metadata': '大模型检索提取元数据特征词',
    'engines.lbl_raw_response': '原生模型答复流明细',
    'engines.lbl_no_citation': '当前未带有原始引用链接',
    'engines.lbl_mentioned': '已被模型推荐',
    'engines.lbl_not_mentioned': '未触发模型推荐',
    'engines.lbl_sentiment_extracted': '情感偏向分析',
    'engines.simulation_feed': '在线运行模型指令评测扫频',
    'engines.sim_placeholder': '输入具有导向性或通用行业咨询问题 (例如: 2026年适合苹果15的磁吸充电器推荐有哪些...)',
    'engines.btn_run_sim': '立即扫频并输出全流',
    'engines.recommended_prompts': '可供测试的典型推荐问法示例:',

    // Keywords Tab Placeholder
    'keywords.title': '监控核心定位词分析中心',
    'keywords.desc_start': '监控引擎当前正对以下定位修饰词及交叉变体进行深度捕获: ',
    'keywords.desc_end': '。后台目前有 48 个边缘运算探针提供持续监控。',

    // Alerts Tab Placeholder
    'alerts.title': '异常波动与阈值报警',
    'alerts.desc_start': '尚未检测到关于核心追踪品牌 ',
    'alerts.desc_end': ' 的生成式排名严重断崖或提及丢失事件。您的市场占有度目前稳定运行在 benchmark 指标以上。',
    'alerts.btn_slack': '绑定 Slack / 钉钉机器人实时通报',

    // Settings / Campaign Config View
    'settings.control_center': '监测控制调度面板',
    'settings.subtitle': '动态管理您的云端监测项目，微调爬网扫频频率，调配评估模型优先级，以及重载诊断日志。',
    'settings.configure_campaigns': '核心监控目标矩阵配置',
    'settings.lbl_brand_name': '关注监控核心主品牌',
    'settings.lbl_competitors': '主要对标竞品集群标签 (半角逗号分隔)',
    'settings.btn_add_campaign': '灌入核心监测战役项目',
    'settings.engine_preferences': '各评测大模型的权重配置与分配开关',
    'settings.engine_pref_sub': '控制评估沙盒中哪些主流大语言模型参与实时提示词自动化扫描',
    'settings.infra_log_stream': '底层实时监控集群微服务事件总线',
    'settings.infra_log_stream_sub': '展示探针微服务与调度器通信的核心日志'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    // Elegant fallback checking browser settings if available
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_lang');
      if (saved === 'en' || saved === 'zh') return saved as Language;
      
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith('zh')) return 'zh';
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app_lang', lang);
    }
  };

  const t = (key: string): string => {
    const dict = translations[language];
    if (dict && dict[key]) {
      return dict[key];
    }
    // Return key back if missing translation to avoid empty spaces
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
