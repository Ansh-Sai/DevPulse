import React from 'react';
import type { HeartbeatTick } from '../../types';
import { formatTimestamp } from '../../utils/formatters';

interface UptimeTicksProps {
  ticks: HeartbeatTick[];
  heightClass?: string;
  compact?: boolean;
}

const COLOR_MAP: Record<HeartbeatTick['status'], string> = {
  up: 'bg-emerald-500 hover:bg-emerald-400',
  degraded: 'bg-amber-400 hover:bg-amber-300',
  down: 'bg-red-500 hover:bg-red-400',
  paused: 'bg-slate-600 hover:bg-slate-500',
};

export const UptimeTicks: React.FC<UptimeTicksProps> = ({
  ticks,
  heightClass = 'h-6',
  compact = false,
}) => {
  return (
    <div
      className={`flex items-center ${compact ? 'gap-[2px]' : 'gap-[3px]'}`}
      aria-label="Recent check heartbeat history"
    >
      {ticks.map((tick) => {
        const title = `${formatTimestamp(tick.timestamp)} · ${tick.status.toUpperCase()} · HTTP ${
          tick.statusCode
        } · ${tick.responseTimeMs}ms`;
        return (
          <div
            key={tick.id}
            title={title}
            className={`${
              compact ? 'w-1' : 'w-1.5'
            } ${heightClass} rounded-[2px] transition-transform duration-150 hover:scale-y-110 cursor-default ${
              COLOR_MAP[tick.status]
            }`}
          />
        );
      })}
    </div>
  );
};
