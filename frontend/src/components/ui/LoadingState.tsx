import React from 'react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading monitoring telemetry...',
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-xl bg-white dark:bg-[#282019] border border-slate-200 dark:border-slate-800/80 p-4 animate-pulse"
          >
            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded mb-3" />
            <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        ))}
      </div>
      <div className="h-72 rounded-xl bg-white dark:bg-[#282019] border border-slate-200 dark:border-slate-800/80 p-6 flex flex-col items-center justify-center gap-3">
        <div className="h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
      </div>
    </div>
  );
};
