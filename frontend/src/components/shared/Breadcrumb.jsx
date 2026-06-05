import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useLang } from '@/contexts/LangContext';

export const Breadcrumb = ({ items = [] }) => {
  const { dir } = useLang();
  const Chevron = dir === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <nav data-testid="breadcrumb" className="flex items-center flex-wrap gap-2 text-sm font-medium">
      {items.map((it, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            {it.to && !isLast ? (
              <Link to={it.to} className="text-[var(--brand-pink)] hover:underline">{it.label}</Link>
            ) : (
              <span className={isLast ? 'text-[var(--ink)] font-semibold' : 'text-[var(--ink-muted)]'}>{it.label}</span>
            )}
            {!isLast && <Chevron size={14} className="text-[var(--ink-soft)]" />}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
