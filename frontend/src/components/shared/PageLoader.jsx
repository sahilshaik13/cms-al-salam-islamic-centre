import React from 'react';

export function PageLoader() {
  return (
    <div className="academy-page-fluid animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 max-w-[60%] rounded-lg bg-[var(--surface-container)] mb-6" />
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-[var(--surface-container)]" />
        <div className="h-24 rounded-2xl bg-[var(--surface-container)]" />
      </div>
    </div>
  );
}
