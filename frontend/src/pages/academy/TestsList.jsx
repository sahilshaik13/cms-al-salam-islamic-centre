import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { Plus, Search, ClipboardList, Edit, Copy, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';
import { localizedName, localizedDescription, localizedAttachTarget, matchesLocalizedSearch } from '@/lib/content';

export default function TestsListPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: tests = [] } = useSWR('tests', api.tests);
  const [search, setSearch] = useState('');
  const filtered = tests.filter((tst) => matchesLocalizedSearch(tst, search, i18n.language));

  return (
    <div className={isMobile ? 'px-4 py-5' : 'p-8'} data-testid="tests-list">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className={isMobile ? 'text-lg font-bold' : 'text-3xl font-bold mb-1'}>{t('tests.title')}</h1>
        </div>
        <Link to="/academy/tests/builder/new" className="btn-primary"><Plus size={14}/> {!isMobile && t('tests.createTest')}</Link>
      </div>

      <div className="flex border-b border-[var(--outline)]/40 mb-5">
        <Link to="/academy/tests" className="px-5 py-3 text-sm font-semibold border-b-2 border-[var(--brand-pink)] text-[var(--brand-pink)]">{t('tests.tab')}</Link>
        <Link to="/academy/tests/pending" className="px-5 py-3 text-sm font-semibold border-b-2 border-transparent text-[var(--ink-muted)]">{t('tests.pendingTab')}</Link>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('tests.searchTitle')} className="input-field ltr:pl-9 rtl:pr-9 text-sm"/>
        </div>
        {!isMobile && (
          <>
            <select className="input-field !w-auto text-sm"><option>{t('tests.attachTarget')}: All</option></select>
            <select className="input-field !w-auto text-sm"><option>{t('tests.gradingType')}: All</option></select>
            <select className="input-field !w-auto text-sm"><option>{t('tests.status')}: All</option></select>
          </>
        )}
      </div>

      <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'}`}>
        {filtered.map((tst, i) => {
          const cc = colorFor(tst.color);
          const auto = tst.grading_type === 'Auto-graded';
          return (
            <FadeIn key={tst.id} delay={i*0.04}>
              <div className="card-soft p-5 flex flex-col">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: cc.soft + '70', color: cc.accent }}><ClipboardList size={16}/></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold leading-tight">{localizedName(tst, i18n.language)}</h3>
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-1">{localizedDescription(tst, i18n.language)}</p>
                  </div>
                  <StatusPill status={tst.status}/>
                </div>
                <div className="grid grid-cols-2 gap-y-2 text-xs mb-4 pt-3 border-t border-[var(--outline)]/30">
                  <div><span className="text-[var(--ink-muted)]">{t('tests.questions')}: </span><span className="font-bold">{tst.questions_count}</span></div>
                  <div><span className="text-[var(--ink-muted)]">{t('tests.passMark')}: </span><span className="font-bold">{tst.pass_mark}%</span></div>
                  <div className="col-span-2"><span className="text-[var(--ink-muted)]">{t('tests.attachedTo')}: </span><span className="font-bold">{localizedAttachTarget(tst, i18n.language)}</span></div>
                  <div className="col-span-2"><span className={`pill ${auto ? 'pill-success' : 'pill-pink'}`}>{auto ? t('tests.autoGraded') : t('tests.manualGraded')}</span></div>
                </div>
                <div className="flex items-center gap-2 mt-auto">
                  <button className="btn-outline-soft !py-1.5 !px-3 !text-xs flex-1"><Edit size={11}/> {t('common.edit')}</button>
                  <button className="btn-outline-soft !py-1.5 !px-3 !text-xs"><Copy size={11}/></button>
                  <Link to={`/academy/tests/builder/${tst.id}`} className="btn-primary !py-1.5 !px-3 !text-xs">{t('common.open')} <ArrowRight size={12}/></Link>
                </div>
              </div>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
