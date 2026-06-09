/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
  Loader2,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { api, AlertItem } from '../api/client';

interface AlertsViewProps {
  brandName: string;
  campaignId: string | null;
}

const SEVERITY_STYLES: Record<AlertItem['severity'], string> = {
  critical: 'border-error/40 bg-error/10 text-error',
  warning: 'border-secondary/40 bg-secondary/10 text-secondary',
  info: 'border-primary/30 bg-primary/5 text-on-surface',
};

export default function AlertsView({ brandName, campaignId }: AlertsViewProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [testingSlack, setTestingSlack] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [slackConfigured, setSlackConfigured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slackMessage, setSlackMessage] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    if (!campaignId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await api.getAlerts(campaignId);
      setAlerts(response.alerts);
      setSlackConfigured(response.slack_configured);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  const handleTestSlack = async () => {
    if (!campaignId) return;

    setTestingSlack(true);
    setSlackMessage(null);

    try {
      const result = await api.testSlackWebhook(campaignId);
      setSlackMessage(result.message);
    } catch (err) {
      setSlackMessage(err instanceof Error ? err.message : 'Slack test failed');
    } finally {
      setTestingSlack(false);
    }
  };

  if (!campaignId) {
    return (
      <div className="glass-card p-8 rounded-xl max-w-3xl mx-auto text-center py-16 space-y-3">
        <AlertTriangle className="w-10 h-10 text-secondary mx-auto" />
        <h3 className="font-headline text-xl font-bold text-on-surface">{t('alerts.title')}</h3>
        <p className="text-xs text-on-surface-variant">Select or create a campaign to view alerts.</p>
      </div>
    );
  }

  const criticalCount = alerts.filter((item) => item.severity === 'critical').length;
  const warningCount = alerts.filter((item) => item.severity === 'warning').length;

  return (
    <div id="alerts-tab-view" className="space-y-6 py-4 w-full">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Bell className="w-4 h-4 text-secondary" />
            <span className="font-mono text-[10px] text-primary uppercase font-bold tracking-widest">
              {brandName}
            </span>
          </div>
          <h2 className="font-headline text-2xl font-extrabold text-on-surface">{t('alerts.title')}</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            {t('alerts.desc_start')}
            <span className="font-semibold text-primary">{brandName}</span>
            {t('alerts.desc_end')}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => void loadAlerts()}
            disabled={loading}
            className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-surface-container-high disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => void handleTestSlack()}
            disabled={testingSlack || !slackConfigured}
            className="px-3 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
            title={slackConfigured ? 'Send test Slack message' : 'Configure SLACK_WEBHOOK_URL secret first'}
          >
            <Send className="w-3.5 h-3.5" />
            {testingSlack ? 'Sending...' : t('alerts.btn_slack')}
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4 rounded-xl">
          <p className="font-mono text-[9px] text-outline uppercase mb-1">Critical</p>
          <p className="font-headline text-2xl font-bold text-error">{criticalCount}</p>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <p className="font-mono text-[9px] text-outline uppercase mb-1">Warnings</p>
          <p className="font-headline text-2xl font-bold text-secondary">{warningCount}</p>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <p className="font-mono text-[9px] text-outline uppercase mb-1">Slack</p>
          <p className="text-sm font-semibold flex items-center gap-1.5 mt-1">
            {slackConfigured ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                <span className="text-secondary">Configured</span>
              </>
            ) : (
              <>
                <Info className="w-4 h-4 text-outline" />
                <span className="text-on-surface-variant">Not configured</span>
              </>
            )}
          </p>
        </div>
      </section>

      {error && (
        <div className="text-xs text-error bg-error/10 border border-error/30 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {slackMessage && (
        <div className="text-xs text-on-surface bg-surface-container-high border border-outline-variant rounded-lg px-3 py-2">
          {slackMessage}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 gap-2 text-on-surface-variant text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading alerts...</span>
        </div>
      ) : alerts.length === 0 ? (
        <div className="glass-card p-8 rounded-xl text-center py-12 space-y-2">
          <CheckCircle2 className="w-10 h-10 text-secondary mx-auto" />
          <h3 className="font-headline text-lg font-bold text-on-surface">All Clear</h3>
          <p className="text-xs text-on-surface-variant">
            No anomalies detected for {brandName}. SOV remains within expected range.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`glass-card p-4 rounded-xl border ${SEVERITY_STYLES[alert.severity]}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-wider opacity-80 mb-1">
                    {alert.type.replace(/_/g, ' ')}
                  </p>
                  <h4 className="font-headline text-sm font-bold">{alert.title}</h4>
                  <p className="text-xs mt-1 leading-relaxed opacity-90">{alert.message}</p>
                </div>
                <span className="font-mono text-[10px] shrink-0 opacity-70">
                  {alert.timestamp.slice(0, 16).replace('T', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
