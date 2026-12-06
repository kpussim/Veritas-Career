import React, { useState } from 'react';
import { WebhookLog } from '../types/job';
import { Bell, Send, CheckCircle2, AlertCircle, RefreshCw, Terminal } from 'lucide-react';

interface WebhookTesterProps {
  logs: WebhookLog[];
  onAddLog: (log: WebhookLog) => void;
}

export const WebhookTester: React.FC<WebhookTesterProps> = ({ logs, onAddLog }) => {
  const [platform, setPlatform] = useState<'discord' | 'slack'>('discord');
  const [webhookUrl, setWebhookUrl] = useState('https://discord.com/api/webhooks/123456789/mock-token');
  const [testTitle, setTestTitle] = useState('Senior AI Systems Engineer @ Anthropic');
  const [testCompany, setTestCompany] = useState('Anthropic');
  const [testSalary, setTestSalary] = useState('$280k - $400k');
  const [isSending, setIsSending] = useState(false);

  const samplePayload =
    platform === 'discord'
      ? {
          content: '🚨 **New Job Posting Discovered by AuraJob**',
          embeds: [
            {
              title: testTitle,
              description: `Company: **${testCompany}**\nSalary: ${testSalary}\nStatus: Pending Triage`,
              color: 3066993,
              timestamp: new Date().toISOString(),
            },
          ],
        }
      : {
          text: `🚨 *New Job Posting Discovered by AuraJob*\n*Company*: ${testCompany}\n*Role*: ${testTitle}\n*Salary*: ${testSalary}`,
        };

  const handleTestWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    setTimeout(() => {
      const newLog: WebhookLog = {
        id: `wh-${Date.now()}`,
        timestamp: new Date().toISOString(),
        platform,
        webhookUrl,
        payload: samplePayload,
        status: 'success',
        statusCode: 204,
        responseMessage: 'OK (Webhook Dispatched Successfully)',
      };
      onAddLog(newLog);
      setIsSending(false);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Discord & Slack Webhook Alarm Simulator
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure real-time alerts for newly discovered job postings dispatched minutes after going live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Webhook Config Form */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-500" />
            Send Test Notification
          </h3>

          <form onSubmit={handleTestWebhook} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Platform Integration
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPlatform('discord');
                    setWebhookUrl('https://discord.com/api/webhooks/123456789/mock-token');
                  }}
                  className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors ${
                    platform === 'discord'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Discord Webhook
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlatform('slack');
                    setWebhookUrl('https://hooks.slack.com/services/T00/B00/X00');
                  }}
                  className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors ${
                    platform === 'slack'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Slack Incoming Webhook
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Webhook URL
              </label>
              <input
                type="url"
                required
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={testCompany}
                  onChange={(e) => setTestCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  value={testSalary}
                  onChange={(e) => setTestSalary(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              {isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Dispatching Webhook...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Test Webhook Alarm
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Payload Preview & Logs */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-slate-500" />
            JSON Payload Preview & Delivery History
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto">
            <pre>{JSON.stringify(samplePayload, null, 2)}</pre>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-60 pt-2">
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Recent Webhook Logs ({logs.length})
            </h4>
            {logs.length === 0 ? (
              <p className="text-xs text-slate-500">No webhook logs recorded yet.</p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white uppercase">
                      {log.platform} · Status {log.statusCode}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono">{log.responseMessage}</div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
