import React, { useEffect, useState } from 'react';
import { Bell, Mail, Save, Send, Slack, Webhook } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadingState } from '../../components/ui/LoadingState';
import { useApp } from '../../context/AppContext';
import type { NotificationSettings } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';

export const NotificationsPage: React.FC = () => {
  const {
    notificationSettings,
    notificationLogs,
    saveNotificationSettings,
    sendTestAlert,
    pushToast,
  } = useApp();

  const [form, setForm] = useState<NotificationSettings | null>(notificationSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(notificationSettings);
  }, [notificationSettings]);

  if (!form) {
    return <LoadingState message="Loading notification channels..." />;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.emailEnabled && !form.primaryEmail.includes('@')) {
      pushToast({
        type: 'error',
        title: 'Invalid email',
        description: 'Enter a valid primary notification email address.',
      });
      return;
    }
    if (form.webhookEnabled && !form.webhookUrl.startsWith('http')) {
      pushToast({
        type: 'error',
        title: 'Invalid webhook URL',
        description: 'Webhook URL must begin with http:// or https://.',
      });
      return;
    }
    setSaving(true);
    try {
      await saveNotificationSettings(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Email Notifications */}
          <Card className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Email Notifications
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Send formatted incident summaries to your inbox
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.emailEnabled}
                onChange={(e) => setForm({ ...form, emailEnabled: e.target.checked })}
                aria-label="Enable email notifications"
                className="h-4 w-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Primary Alert Email
              </label>
              <input
                type="email"
                value={form.primaryEmail}
                onChange={(e) => setForm({ ...form, primaryEmail: e.target.value })}
                disabled={!form.emailEnabled}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!form.emailEnabled}
                onClick={() => sendTestAlert('email')}
              >
                <Send className="w-3.5 h-3.5" />
                Send Test Email
              </Button>
            </div>
          </Card>

          {/* Webhook Notifications */}
          <Card className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Webhook className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Webhook Notifications
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    POST signed JSON event payloads to custom endpoints
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.webhookEnabled}
                onChange={(e) => setForm({ ...form, webhookEnabled: e.target.checked })}
                aria-label="Enable webhook notifications"
                className="h-4 w-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Webhook Endpoint URL
              </label>
              <input
                type="url"
                value={form.webhookUrl}
                onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })}
                disabled={!form.webhookEnabled}
                className="w-full h-10 px-3 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-500 truncate">
                Signing secret: {form.webhookSecret}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!form.webhookEnabled}
                onClick={() => sendTestAlert('webhook')}
              >
                <Send className="w-3.5 h-3.5" />
                Test Webhook
              </Button>
            </div>
          </Card>
        </div>

        {/* Slack + Alert Rules */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <Slack className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Slack Integration
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Route outage alerts to your engineering ops channel
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.slackWebhookEnabled}
                onChange={(e) =>
                  setForm({ ...form, slackWebhookEnabled: e.target.checked })
                }
                aria-label="Enable Slack notifications"
                className="h-4 w-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Incoming Slack Webhook URL
              </label>
              <input
                type="url"
                value={form.slackWebhookUrl}
                onChange={(e) => setForm({ ...form, slackWebhookUrl: e.target.value })}
                disabled={!form.slackWebhookEnabled}
                className="w-full h-10 px-3 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!form.slackWebhookEnabled}
                onClick={() => sendTestAlert('slack')}
              >
                <Send className="w-3.5 h-3.5" />
                Send Test Slack Message
              </Button>
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Alert Trigger Rules
              </h3>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: 'notifyOnIncidentOpened' as const,
                  title: 'Incident Opened Alerts',
                  desc: 'Trigger alert when a monitor hits consecutive failure threshold.',
                },
                {
                  key: 'notifyOnIncidentResolved' as const,
                  title: 'Incident Resolved Alerts',
                  desc: 'Send recovery confirmation with downtime duration when healthy again.',
                },
                {
                  key: 'notifyOnDegraded' as const,
                  title: 'Degraded Latency Warnings',
                  desc: 'Alert when endpoint response times stay above warning thresholds.',
                },
                {
                  key: 'notifyOnSslExpiry' as const,
                  title: 'SSL Certificate Expiry',
                  desc: 'Notify 14 days prior to TLS certificate expiration.',
                },
              ].map((rule) => (
                <label
                  key={rule.key}
                  className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 dark:bg-[#201A15] border border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {rule.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {rule.desc}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form[rule.key]}
                    onChange={(e) => setForm({ ...form, [rule.key]: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Threshold:</span>
                <select
                  value={form.minFailureThreshold}
                  onChange={(e) =>
                    setForm({ ...form, minFailureThreshold: Number(e.target.value) })
                  }
                  className="h-8 px-2 rounded bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value={2}>2 consecutive failures</option>
                  <option value={3}>3 consecutive failures</option>
                  <option value={5}>5 consecutive failures</option>
                </select>
              </div>
              <Button type="submit" isLoading={saving}>
                <Save className="w-3.5 h-3.5" />
                Save Configuration
              </Button>
            </div>
          </Card>
        </div>
      </form>

      {/* Delivery Logs */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recent Notification Deliveries
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Channel</th>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Incident</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Sent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {notificationLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-5 font-mono uppercase text-slate-700 dark:text-slate-200">
                    {log.channel}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500">{log.event}</td>
                  <td className="py-3 px-4 font-mono text-slate-500 truncate max-w-[200px]">
                    {log.target}
                  </td>
                  <td className="py-3 px-4 text-slate-800 dark:text-slate-200">
                    {log.incidentTitle}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={log.status === 'delivered' ? 'emerald' : 'red'}>
                      {log.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-5 text-right font-mono text-slate-500">
                    {formatRelativeTime(log.sentAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
