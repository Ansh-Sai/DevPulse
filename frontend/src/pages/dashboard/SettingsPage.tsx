import React, { useState } from 'react';
import { KeyRound, Moon, Save, Shield, Sun, User } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';

export const SettingsPage: React.FC = () => {
  const { user, theme, setTheme, updateUserProfile, pushToast } = useApp();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [organization, setOrganization] = useState(user.organization);
  const [role, setRole] = useState(user.role);
  const [timezone, setTimezone] = useState(user.timezone);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@')) {
      pushToast({
        type: 'error',
        title: 'Invalid profile details',
        description: 'Name and a valid email address are required.',
      });
      return;
    }
    setSavingProfile(true);
    try {
      const initials = name
        .trim()
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      await updateUserProfile({
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        role: role.trim(),
        timezone,
        avatarInitials: initials || 'DP',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 8) {
      pushToast({
        type: 'error',
        title: 'Invalid password',
        description: 'Enter your current password and a new password (min 8 characters).',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      pushToast({
        type: 'error',
        title: 'Passwords do not match',
        description: 'Confirm password must match the new password.',
      });
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      pushToast({
        type: 'success',
        title: 'Password updated',
        description: 'Your account password has been updated.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* User Profile & Account Settings */}
      <form onSubmit={handleProfileSave}>
        <Card className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-semibold text-sm">
                {user.avatarInitials}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-400" />
                  Profile &amp; Account Settings
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage your developer profile and workspace metadata
                </p>
              </div>
            </div>
            <Badge variant="emerald">{user.plan}</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Organization / Team
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Display Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="UTC+05:30 (Asia/Kolkata)">UTC+05:30 (Asia/Kolkata)</option>
                <option value="UTC+00:00 (UTC)">UTC+00:00 (UTC)</option>
                <option value="UTC-05:00 (America/New_York)">UTC-05:00 (America/New_York)</option>
                <option value="UTC+01:00 (Europe/Berlin)">UTC+01:00 (Europe/Berlin)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" isLoading={savingProfile}>
              <Save className="w-3.5 h-3.5" />
              Save Profile
            </Button>
          </div>
        </Card>
      </form>

      {/* Theme Preferences */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Theme Preferences
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dark mode is the primary developer experience
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
              theme === 'dark'
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-slate-50 dark:bg-[#17130F] border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Midnight Navy (Dark)
                </p>
                <p className="text-xs text-slate-500">Recommended for ops dashboards</p>
              </div>
            </div>
            {theme === 'dark' && <Badge variant="emerald">Active</Badge>}
          </button>

          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
              theme === 'light'
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-slate-50 dark:bg-[#17130F] border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sun className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Daylight Slate (Light)
                </p>
                <p className="text-xs text-slate-500">High-contrast daylight mode</p>
              </div>
            </div>
            {theme === 'light' && <Badge variant="emerald">Active</Badge>}
          </button>
        </div>
      </Card>

      {/* Password Management */}
      <form onSubmit={handlePasswordSave}>
        <Card className="space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Password Management
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your authentication credentials
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                placeholder="Min 8 characters"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                placeholder="Repeat new password"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="secondary" isLoading={savingPassword}>
              Update Password
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};
