import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, LogOut, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { API_CONFIG } from '../../services/apiClient';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenAddMonitor: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/monitors': 'Monitors',
  '/incidents': 'Incidents',
  '/analytics': 'Analytics & Uptime Reports',
  '/status-pages': 'Public Status Pages',
  '/notifications': 'Notification Channels',
  '/settings': 'Workspace Settings',
};

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileMenu,
  onOpenAddMonitor,
}) => {
  const { pathname } = useLocation();
  const { dashboardStats, theme, setTheme, logout } = useApp();

  const pageTitle =
    ROUTE_TITLES[pathname] ||
    (pathname.startsWith('/monitors/')
      ? 'Monitor Details'
      : pathname.startsWith('/incidents/')
      ? 'Incident Timeline'
      : 'DevPulse');

  return (
    <header className="h-16 shrink-0 bg-white/80 dark:bg-[#201A15]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
            {pageTitle}
          </h1>
        </div>
        <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/70">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {API_CONFIG.useMockData ? 'Demo Data Mode' : 'Live API Mode'}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/incidents"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors relative"
          title="View incidents & alerts"
        >
          <Bell className="w-4 h-4" />
          {dashboardStats.activeIncidentsCount > 0 && (
            <span className="h-2 w-2 rounded-full bg-red-500" />
          )}
        </Link>

        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
          aria-label="Toggle color theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <Button size="sm" onClick={onOpenAddMonitor}>
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Monitor</span>
        </Button>

        <Link
          to="/login"
          onClick={logout}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
};
