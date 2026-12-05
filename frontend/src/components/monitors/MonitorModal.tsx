import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { HttpMethod, Monitor, MonitorFormInput, MonitorInterval } from '../../types';
import { isValidHttpUrl } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface MonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMonitor?: Monitor | null;
}

const DEFAULT_FORM: MonitorFormInput = {
  name: '',
  url: 'https://',
  method: 'GET',
  intervalSeconds: 60,
  timeoutSeconds: 5,
  expectedStatusCode: 200,
  consecutiveFailuresThreshold: 3,
};

export const MonitorModal: React.FC<MonitorModalProps> = ({
  isOpen,
  onClose,
  editingMonitor = null,
}) => {
  const { addMonitor, updateMonitor } = useApp();
  const [form, setForm] = useState<MonitorFormInput>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingMonitor) {
      setForm({
        name: editingMonitor.name,
        url: editingMonitor.url,
        method: editingMonitor.method,
        intervalSeconds: editingMonitor.intervalSeconds,
        timeoutSeconds: editingMonitor.timeoutSeconds,
        expectedStatusCode: editingMonitor.expectedStatusCode,
        consecutiveFailuresThreshold: editingMonitor.consecutiveFailuresThreshold,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setErrors({});
  }, [editingMonitor, isOpen]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Enter a descriptive monitor name (at least 2 characters).';
    }
    if (!isValidHttpUrl(form.url.trim())) {
      nextErrors.url = 'Enter a valid HTTP or HTTPS URL (e.g. https://api.example.com/health).';
    }
    if (form.timeoutSeconds < 1 || form.timeoutSeconds > 60) {
      nextErrors.timeoutSeconds = 'Timeout must be between 1 and 60 seconds.';
    }
    if (form.expectedStatusCode < 100 || form.expectedStatusCode > 599) {
      nextErrors.expectedStatusCode = 'Expected HTTP status code must be between 100 and 599.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload: MonitorFormInput = {
        ...form,
        name: form.name.trim(),
        url: form.url.trim(),
      };
      if (editingMonitor) {
        await updateMonitor(editingMonitor.id, payload);
      } else {
        await addMonitor(payload);
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingMonitor ? 'Edit Monitor' : 'Add Monitor'}
      subtitle={
        editingMonitor
          ? 'Update endpoint check configuration and incident rules.'
          : 'Configure an HTTP/HTTPS endpoint for automated health checks.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Monitor Name
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Production Auth API"
            className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
          />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Website / API URL
          </label>
          <input
            type="url"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://api.example.com/health"
            className="w-full h-10 px-3 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
          />
          {errors.url && <p className="text-xs text-red-400 mt-1">{errors.url}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              HTTP Method
            </label>
            <select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value as HttpMethod })}
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Monitoring Interval
            </label>
            <select
              value={form.intervalSeconds}
              onChange={(e) =>
                setForm({
                  ...form,
                  intervalSeconds: Number(e.target.value) as MonitorInterval,
                })
              }
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value={30}>Every 30 sec</option>
              <option value={60}>Every 60 sec</option>
              <option value={300}>Every 5 min</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Timeout (seconds)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={form.timeoutSeconds}
              onChange={(e) =>
                setForm({ ...form, timeoutSeconds: Number(e.target.value) })
              }
              className="w-full h-10 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            {errors.timeoutSeconds && (
              <p className="text-xs text-red-400 mt-1">{errors.timeoutSeconds}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Expected HTTP Status Code
            </label>
            <input
              type="number"
              min={100}
              max={599}
              value={form.expectedStatusCode}
              onChange={(e) =>
                setForm({ ...form, expectedStatusCode: Number(e.target.value) })
              }
              className="w-full h-10 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            {errors.expectedStatusCode && (
              <p className="text-xs text-red-400 mt-1">{errors.expectedStatusCode}</p>
            )}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          Incident rule: Opens an incident automatically after{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {form.consecutiveFailuresThreshold ?? 3} consecutive failed checks
          </span>{' '}
          to filter transient network blips.
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting}>
            Save Monitor
          </Button>
        </div>
      </form>
    </Modal>
  );
};
