import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { StatusCodeDistribution } from '../../types';

interface StatusCodeChartProps {
  data: StatusCodeDistribution[];
  height?: number;
}

export const StatusCodeChart: React.FC<StatusCodeChartProps> = ({
  data,
  height = 220,
}) => {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="w-44 shrink-0" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="code"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.code} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#282019',
                borderColor: '#1E293B',
                borderRadius: '10px',
                fontSize: '12px',
                color: '#F1F5F9',
              }}
              formatter={(value: number) => [`${value.toLocaleString()} checks`, 'Volume']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {data.map((item) => {
          const pct = total > 0 ? ((item.count / total) * 100).toFixed(1) : '0.0';
          return (
            <div
              key={item.code}
              className="flex items-center justify-between text-xs py-1.5 border-b border-slate-200/70 dark:border-slate-800/70 last:border-0"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-mono text-slate-700 dark:text-slate-200">{item.code}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-500 dark:text-slate-400">
                  {item.count.toLocaleString()}
                </span>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200 w-12 text-right">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
