import React from 'react';

/**
 * StatCard
 * A single metric tile in the top stat row (e.g. Total Vehicles, Cars,
 * Today's Detections). Numbers use the monospace face to read like
 * telemetry rather than marketing copy.
 *
 * Props:
 *  - label (string): the metric name
 *  - value (number|string): the metric value
 *  - accent (string, optional): CSS color var for the left border/value tint
 */
function StatCard({ label, value, accent = 'var(--accent-amber)' }) {
  return (
    <div
      className="panel"
      style={{
        padding: '16px 18px',
        borderLeft: `2px solid ${accent}`,
      }}
    >
      <div
        style={{
          fontSize: 11,
          letterSpacing: '0.08em',
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        className="mono"
        style={{ fontSize: 28, fontWeight: 600, color: 'var(--text-primary)' }}
      >
        {value}
      </div>
    </div>
  );
}

export default StatCard;