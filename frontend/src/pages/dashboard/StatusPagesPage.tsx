import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Globe, Plus, Save } from 'lucide-react';
import { MonitorStatusBadge } from '../../components/monitors/MonitorStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useApp } from '../../context/AppContext';
import type { PublicStatusPageConfig } from '../../types';

export const StatusPagesPage: React.FC = () => {
  const { statusPages, monitors, saveStatusPage, pushToast } = useApp();
  const [selectedId, setSelectedId] = useState<string>(statusPages[0]?.id || '');
  const [draft, setDraft] = useState<PublicStatusPageConfig | null>(statusPages[0] || null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // A new page is a local draft until Save Changes is pressed.
    // Preserve it while it does not yet have a matching server record.
    if (selectedId) {
      const found = statusPages.find((sp) => sp.id === selectedId);
      if (found) setDraft(found);
      return;
    }

    if (statusPages.length > 0) {
      setSelectedId(statusPages[0].id);
      setDraft(statusPages[0]);
    } else {
      setDraft(null);
    }
  }, [statusPages, selectedId]);

  const handleToggleMonitor = (monitorId: string) => {
    if (!draft) return;
    const exists = draft.monitorIds.includes(monitorId);
    setDraft({
      ...draft,
      monitorIds: exists
        ? draft.monitorIds.filter((id) => id !== monitorId)
        : [...draft.monitorIds, monitorId],
    });
  };

  const handleCreateNew = () => {
    // Create a local draft. Persist only when the user presses Save Changes.
    const id = `draft-${Date.now()}`;
    const newPage: PublicStatusPageConfig = {
      id,
      slug: `status-${Date.now().toString(36)}`,
      title: 'New Status Page',
      description: 'Public operational status and recent incident notices.',
      isPublic: true,
      showLatency: true,
      showIncidentHistory: true,
      monitorIds: monitors.slice(0, 3).map((m) => m.id),
      updatedAt: new Date().toISOString(),
    };

    setSelectedId(id);
    setDraft(newPage);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.title.trim() || !draft.slug.trim()) {
      pushToast({
        type: 'error',
        title: 'Validation error',
        description: 'Status page title and URL slug are required.',
      });
      return;
    }
    const normalizedSlug = draft.slug.trim().toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    if (!normalizedSlug) {
      pushToast({
        type: 'error',
        title: 'Invalid URL slug',
        description: 'Use at least one letter or number in the public URL slug.',
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await saveStatusPage({ ...draft, slug: normalizedSlug });
      // The API returns the permanent database UUID for newly created pages.
      setSelectedId(saved.id);
      setDraft(saved);
    } catch (error) {
      pushToast({
        type: 'error',
        title: 'Could not save status page',
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = () => {
    if (!draft) return;
    const url = `${window.location.origin}/status/${draft.slug}`;
    void navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!draft) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">No status pages yet</div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Create a public status page and choose which monitors visitors can see.</p>
        <Button onClick={handleCreateNew}>
          <Plus className="w-4 h-4" />
          Create your first status page
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Public Status Pages
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Expose only the services you select for external users and stakeholders
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={handleCreateNew}>
            <Plus className="w-4 h-4" />
            New Status Page
          </Button>
          <Link
            to={`/status/${draft.slug}`}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
          >
            Open Live Page
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Status Page Selector Pills */}
      {statusPages.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {statusPages.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => setSelectedId(sp.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                draft.id === sp.id
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-[#282019] text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {sp.title}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-5">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Page Configuration
              </h3>
              <Badge variant={draft.isPublic ? 'emerald' : 'slate'} dot>
                {draft.isPublic ? 'Published' : 'Private Draft'}
              </Badge>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Page Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full p-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Public URL Slug
                </label>
                <div className="flex items-center">
                  <span className="h-10 px-3 flex items-center rounded-l-lg bg-slate-100 dark:bg-slate-800/80 border border-r-0 border-slate-200 dark:border-slate-700/80 text-xs font-mono text-slate-500">
                    /status/
                  </span>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                    className="w-full h-10 px-3 rounded-r-lg font-mono text-xs bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Custom Domain (optional)
                </label>
                <input
                  type="text"
                  value={draft.customDomain || ''}
                  onChange={(e) => setDraft({ ...draft, customDomain: e.target.value })}
                  placeholder="status.yourdomain.com"
                  className="w-full h-10 px-3 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[
                { key: 'isPublic' as const, label: 'Publicly accessible' },
                { key: 'showLatency' as const, label: 'Show latency metrics' },
                { key: 'showIncidentHistory' as const, label: 'Show incident history' },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-[#201A15] border border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={draft[toggle.key]}
                    onChange={(e) =>
                      setDraft({ ...draft, [toggle.key]: e.target.checked })
                    }
                    className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {toggle.label}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-emerald-400"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied share link
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy public URL
                  </>
                )}
              </button>

              <Button type="submit" isLoading={saving}>
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </Button>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Included Monitors ({draft.monitorIds.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Choose which services appear on this public status page
            </p>
            <div className="space-y-2">
              {monitors.map((monitor) => {
                const checked = draft.monitorIds.includes(monitor.id);
                return (
                  <label
                    key={monitor.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-emerald-500/5 border-emerald-500/30'
                        : 'bg-slate-50 dark:bg-[#201A15] border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleMonitor(monitor.id)}
                        className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {monitor.name}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 truncate">
                          {monitor.url}
                        </p>
                      </div>
                    </div>
                    <MonitorStatusBadge status={monitor.status} />
                  </label>
                );
              })}
            </div>
          </Card>
        </form>

        {/* Live Mini Preview */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Public Preview
              </span>
              <Globe className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#17130F] border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {draft.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {draft.description}
                </p>
              </div>

              <div className="space-y-2">
                {monitors
                  .filter((m) => draft.monitorIds.includes(m.id))
                  .map((m) => (
                    <div
                      key={m.id}
                      className="p-2.5 rounded-lg bg-white dark:bg-[#282019] border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                        {m.name}
                      </span>
                      <MonitorStatusBadge status={m.status} />
                    </div>
                  ))}
              </div>

              <Link
                to={`/status/${draft.slug}`}
                className="block text-center py-2 rounded-lg text-xs font-medium bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-slate-700 transition-colors"
              >
                Preview Full Public Page →
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
