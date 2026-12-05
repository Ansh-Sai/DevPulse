import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  BarChart3,
  Bell,
  ExternalLink,
  Globe,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { dashboardStats, user, statusPages } = useApp();
  const primaryStatusSlug = statusPages[0]?.slug || 'devpulse-core';

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/monitors', label: 'Monitors', icon: Activity },
    {
      to: '/incidents',
      label: 'Incidents',
      icon: AlertOctagon,
      badge: dashboardStats.activeIncidentsCount,
    },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/status-pages', label: 'Status Pages', icon: Globe },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const renderLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Monitoring
      </p>
      {navItems.slice(0, 4).map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C77B52]/12 text-[#A85D3B] dark:text-[#E09A70] border border-[#C77B52]/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
              }`
            }
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-red-500/15 text-red-500 dark:text-red-400 border border-red-500/30">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}

      <p className="px-3 pt-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Platform
      </p>
      {navItems.slice(4).map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C77B52]/12 text-[#A85D3B] dark:text-[#E09A70] border border-[#C77B52]/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
              }`
            }
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </span>
          </NavLink>
        );
      })}

      <div className="pt-4">
        <Link
          to={`/status/${primaryStatusSlug}`}
          onClick={onCloseMobile}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#E09A70] hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
        >
          <span>View Public Status Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </nav>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#201A15] border-r border-slate-200 dark:border-slate-800/80 w-64">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
        <BrandLogo to="/dashboard" showTagline />
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {renderLinks()}

      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80">
        <Link
          to="/settings"
          onClick={onCloseMobile}
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
        >
          <div className="h-8 w-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-xs font-semibold shrink-0">
            {user.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {user.organization}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
