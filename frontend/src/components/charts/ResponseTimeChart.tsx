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
import type { ResponseTimePoint } from '../../types';

interface ResponseTimeChartProps {
  data: ResponseTimePoint[];
  height?: number;
  showP95?: boolean;
}

export const ResponseTimeChart: React.FC<ResponseTimeChartProps> = ({
  data,
  height = 240,
  showP95 = true,
}) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="latencyAvgGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="latencyP95Gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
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
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}ms`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#282019',
              borderColor: '#1E293B',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#F1F5F9',
            }}
            formatter={(value: number, name: string) => [
              `${value} ms`,
              name === 'avgMs' ? 'Avg Latency' : 'P95 Latency',
            ]}
          />
          {showP95 && (
            <Area
              type="monotone"
              dataKey="p95Ms"
              stroke="#F59E0B"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#latencyP95Gradient)"
            />
          )}
          <Area
            type="monotone"
            dataKey="avgMs"
            stroke="#38BDF8"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#latencyAvgGradient)"
            activeDot={{ r: 4, fill: '#38BDF8', stroke: '#17130F', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
