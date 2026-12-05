import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { UptimeTrendPoint } from '../../types';

interface UptimeOverviewChartProps {
  data: UptimeTrendPoint[];
  height?: number;
}

export const UptimeOverviewChart: React.FC<UptimeOverviewChartProps> = ({
  data,
  height = 240,
}) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="uptimeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[99.0, 100]}
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v.toFixed(1)}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#282019',
              borderColor: '#1E293B',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#F1F5F9',
            }}
            formatter={(value: number) => [`${value.toFixed(2)}%`, 'Uptime']}
          />
          <Area
            type="monotone"
            dataKey="uptime"
            stroke="#10B981"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#uptimeGradient)"
            activeDot={{ r: 4, fill: '#10B981', stroke: '#17130F', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
