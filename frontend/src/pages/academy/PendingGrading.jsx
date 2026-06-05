import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { Search, ClipboardList } from 'lucide-react';
import { api } from '@/lib/api';
import { Avatar, StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { localizedName, matchesLocalizedSearch } from '@/lib/content';

export default function PendingGradingPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: submissions = [] } = useSWR('grading-pending', api.gradingPending);
  const [search, setSearch] = useState('');

  const filtered = submissions.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.student?.name?.toLowerCase().includes(q) ||
      (s.test && matchesLocalizedSearch(s.test, search, i18n.language)) ||
      s.attached_text?.toLowerCase().includes(q)
    );
  });

  return (
    <div className={isMobile ? 'px-4 py-5' : 'p-8'} data-testid="pending-grading">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className={isMobile ? 'text-lg font-bold' : 'text-3xl font-bold mb-1'}>{t('grading.title')}</h1>
          <p className="text-[var(--ink-muted)] text-sm">{t('grading.forManual')}</p>
        </div>
      </div>

      <div className="flex border-b border-[var(--outline)]/40 mb-5">
        <Link
          to="/academy/tests"
          className="px-5 py-3 text-sm font-semibold border-b-2 border-transparent text-[var(--ink-muted)]"
        >
          {t('tests.tab')}
        </Link>
        <Link
          to="/academy/tests/pending"
          className="px-5 py-3 text-sm font-semibold border-b-2 border-[var(--brand-pink)] text-[var(--brand-pink)]"
        >
          {t('tests.pendingTab')}
        </Link>
      </div>

      <div className="relative max-w-md mb-5">
        <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('grading.search')}
          className="input-field ltr:pl-9 rtl:pr-9 text-sm w-full"
        />
      </div>

      <FadeIn>
        {!isMobile ? (
          <div className="card-soft overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[var(--surface-container-low)] text-[var(--ink-muted)] text-xs uppercase">
                <tr>
                  <th className="text-start px-6 py-3">{t('grading.studentCol')}</th>
                  <th className="text-start px-4 py-3">{t('grading.testCol')}</th>
                  <th className="text-start px-4 py-3">{t('grading.attachedCol')}</th>
                  <th className="text-start px-4 py-3">{t('grading.submittedCol')}</th>
                  <th className="text-start px-4 py-3">{t('grading.statusCol')}</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => (
                  <tr key={sub.id} className="border-t border-[var(--outline)]/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar initials={sub.student?.initials} color={sub.student?.avatar_color} />
                        <span className="font-semibold">{sub.student?.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">{localizedName(sub.test, i18n.language)}</td>
                    <td className="px-4 py-4 text-[var(--ink-muted)]">{sub.attached_text}</td>
                    <td className="px-4 py-4 text-[var(--ink-muted)]">{sub.submitted}</td>
                    <td className="px-4 py-4">
                      <StatusPill status={sub.status} />
                    </td>
                    <td className="px-6 py-4 text-end">
                      <Link
                        to={`/academy/tests/pending/${sub.id}`}
                        className="btn-primary !py-1.5 !px-3 !text-xs"
                      >
                        {t('grading.gradeSubmission')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((sub) => (
              <Link
                key={sub.id}
                to={`/academy/tests/pending/${sub.id}`}
                className="card-soft p-4 flex items-center gap-3"
              >
                <Avatar initials={sub.student?.initials} color={sub.student?.avatar_color} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm truncate">{sub.student?.name}</div>
                  <div className="text-xs text-[var(--ink-muted)] truncate">{localizedName(sub.test, i18n.language)}</div>
                  <div className="text-[11px] text-[var(--ink-soft)]">{sub.ago}</div>
                </div>
                <StatusPill status={sub.status} className="!text-[10px]" />
              </Link>
            ))}
          </div>
        )}
      </FadeIn>
    </div>
  );
}
