import React from 'react';
import { ResponsiveContainer } from 'recharts';

/** Recharts needs a container with explicit dimensions; flex-only parents often report -1. */
export function ChartContainer({ height = 250, className = '', children }) {
  return (
    <div className={`w-full min-w-0 ${className}`.trim()} style={{ height, minHeight: height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}
