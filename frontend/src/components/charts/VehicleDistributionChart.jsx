import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

/**
 * VehicleDistributionChart
 * Donut chart showing the proportion of detections by vehicle type
 * (car, motorcycle, truck, bus, etc). Colors are pulled from the
 * shared design tokens so this stays visually consistent with the
 * rest of the console.
 *
 * Props:
 *  - data (array): [{ name: 'Car', value: 42 }, ...]
 */
const COLOR_MAP = {
  Car: 'var(--vt-car)',
  Motorcycle: 'var(--vt-motorcycle)',
  Truck: 'var(--vt-truck)',
  Bus: 'var(--vt-bus)',
  Bicycle: 'var(--vt-bicycle)',
  Person: 'var(--vt-person)',
};

function VehicleDistributionChart({ data }) {
  const hasData = data && data.length > 0;

  return (
    <div className="panel" style={{ padding: 20 }}>
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.03em', marginBottom: 12 }}>
        VEHICLE DISTRIBUTION
      </div>

      {!hasData ? (
        <EmptyState message="No detections yet — start a session to populate this chart" />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={COLOR_MAP[entry.name] || 'var(--text-faint)'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'var(--bg-panel-raised)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 6,
                fontSize: 12,
              }}
            />
            <Legend
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

/** Shared empty-state block for charts with no data yet. */
function EmptyState({ message }) {
  return (
    <div
      style={{
        height: 220,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-faint)',
        fontSize: 12,
        textAlign: 'center',
        padding: '0 20px',
      }}
    >
      {message}
    </div>
  );
}

export default VehicleDistributionChart;
export { EmptyState };