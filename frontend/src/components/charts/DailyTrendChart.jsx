import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { EmptyState } from './VehicleDistributionChart';

/**
 * DailyTrendChart
 * Area chart showing detection volume over the current day (or
 * recent sessions). Kept visually quiet — amber fill at low opacity —
 * since this panel sits below the distribution chart.
 *
 * Props:
 *  - data (array): [{ time: '09:00', count: 12 }, ...]
 */
function DailyTrendChart({ data }) {
  const hasData = data && data.length > 0;

  return (
    <div className="panel" style={{ padding: 20 }}>
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.03em', marginBottom: 12 }}>
        DETECTION TREND — TODAY
      </div>

      {!hasData ? (
        <EmptyState message="No detection history yet for today" />
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-amber)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--accent-amber)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              axisLine={{ stroke: 'var(--border-hairline)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-panel-raised)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 6,
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="var(--accent-amber)"
              strokeWidth={2}
              fill="url(#trendFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default DailyTrendChart;