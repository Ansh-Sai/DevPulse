import React from 'react';

type BadgeVariant = 'emerald' | 'red' | 'amber' | 'slate' | 'cyan';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  dot?: boolean;
  pulse?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  emerald:
    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  red: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
  cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/25',
  slate: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  red: 'bg-red-500 dark:bg-red-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  cyan: 'bg-cyan-500 dark:bg-cyan-400',
  slate: 'bg-slate-400',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'slate',
  children,
  dot = false,
  pulse = false,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {dot && (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-70 ${DOT_CLASSES[variant]}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${DOT_CLASSES[variant]}`} />
        </span>
      )}
      {children}
    </span>
  );
};
