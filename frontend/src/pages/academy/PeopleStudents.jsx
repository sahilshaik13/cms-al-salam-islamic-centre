import React, { useState } from 'react';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Search, Download, Link2, SlidersHorizontal, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { Avatar, CategoryPill, StatusPill, ProgressBar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

import { localizedCourseName } from '@/lib/course';

export default function PeopleStudentsPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: students = [] } = useSWR('students', api.students);
  const [search, setSearch] = useState('');

  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div data-testid="people-students">
      <PeopleTabs
        titleKey="people.students"
        subtitleKey="people.studentsSubtitle"
        mobile={isMobile}
        action={
          <div className="flex gap-2">
            {!isMobile && <button className="btn-outline-soft"><Download size={14}/> {t('common.export')}</button>}
            <button className="btn-primary"><Link2 size={14}/> {!isMobile && t('people.inviteStudent')}</button>
          </div>
        }
      />

      <div className={isMobile ? 'px-4' : 'px-8'}>
        <div className="flex gap-3 items-center my-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('people.searchStudents')} className="input-field ltr:pl-9 rtl:pr-9 text-sm"/>
          </div>
          {!isMobile && (
            <div className="flex gap-2 flex-wrap">
              <select className="input-field !w-auto text-sm"><option>{t('people.allCommunities')}</option></select>
              <select className="input-field !w-auto text-sm"><option>{t('people.allCourses')}</option></select>
              <select className="input-field !w-auto text-sm"><option>{t('people.allStatuses')}</option></select>
              <button className="btn-outline-soft !text-xs"><SlidersHorizontal size={12}/> {t('people.moreFilters')}</button>
            </div>
          )}
        </div>

        {/* Desktop table */}
        {!isMobile && (
          <FadeIn delay={0.05} className="card-soft overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-[var(--outline)]/40 bg-white text-[var(--ink-soft)] font-semibold text-xs tracking-wider uppercase">
              <div className="col-span-3">{t('people.table.student')}</div>
              <div className="col-span-2">{t('people.table.community')}</div>
              <div className="col-span-2">{t('people.table.courseProgress')}</div>
              <div className="col-span-1">{t('people.table.status')}</div>
              <div className="col-span-2">{t('people.table.lastActive')}</div>
              <div className="col-span-1">{t('people.table.accessCode')}</div>
              <div className="col-span-1 text-right">{t('people.table.actions')}</div>
            </div>
            <div className="divide-y divide-[var(--outline)]/30">
              {filtered.map(s => (
                <div key={s.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-[var(--surface-container-low)]/40">
                  <div className="col-span-3 flex items-center gap-3">
                    <Avatar initials={s.initials} color={s.avatar_color}/>
                    <div>
                      <div className="font-bold">{s.name}</div>
                      <div className="text-[var(--ink-muted)] text-xs">{s.email}</div>
                    </div>
                  </div>
                  <div className="col-span-2">{s.community && <CategoryPill label={s.community.name} color={s.community.color}/>}</div>
                  <div className="col-span-2">
                    <div className="text-sm mb-1">{s.course?.name || '—'}</div>
                    <div className="flex items-center gap-2">
                      <ProgressBar value={s.progress} color={s.community?.color || 'green'}/>
                      <span className="text-xs text-[var(--ink-muted)] font-medium">{s.progress}%</span>
                    </div>
                  </div>
                  <div className="col-span-1"><StatusPill status={s.status} dot/></div>
                  <div className="col-span-2 text-[var(--ink-muted)] text-sm">{s.last_active}</div>
                  <div className="col-span-1">
                    {s.access_code ? (
                      <>
                        <div className="text-[var(--accent-blue)] font-medium text-xs mb-0.5">{s.access_code}</div>
                        <button className="text-[var(--brand-pink)] text-xs hover:underline">{t('people.table.resend')}</button>
                      </>
                    ) : <span className="text-[var(--ink-soft)]">—</span>}
                  </div>
                  <div className="col-span-1 text-right">
                    <Link to={`/academy/people/students/${s.id}`} className="px-4 py-1.5 border border-[var(--brand-pink)] text-[var(--brand-pink)] rounded-lg text-xs font-semibold hover:bg-[var(--brand-pink-tint)]">{t('people.table.view')}</Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[var(--outline)]/40 p-4 flex items-center justify-between text-sm text-[var(--ink-muted)]">
              <div>Showing 1 to {filtered.length} of {filtered.length}</div>
              <div className="flex items-center gap-1">
                <button className="w-8 h-8 rounded-lg border border-[var(--outline)] flex items-center justify-center"><ChevronLeft size={12}/></button>
                <button className="w-8 h-8 rounded-lg bg-[var(--brand-pink)] text-white font-bold flex items-center justify-center">1</button>
                <button className="w-8 h-8 rounded-lg border border-[var(--outline)] flex items-center justify-center"><ChevronRight size={12}/></button>
              </div>
              <div className="flex items-center gap-3"><span>{t('common.rowsPerPage')}</span><select className="border border-[var(--outline)] rounded-lg py-1 px-2"><option>10</option></select></div>
            </div>
          </FadeIn>
        )}

        {/* Mobile list */}
        {isMobile && (
          <div className="space-y-3 mt-2 pb-4">
            {filtered.map(s => (
              <Link key={s.id} to={`/academy/people/students/${s.id}`} className="card-soft p-3 flex items-center gap-3">
                <Avatar initials={s.initials} color={s.avatar_color} size={44}/>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-sm truncate">{s.name}</div>
                    <StatusPill status={s.status} className="!text-[10px]"/>
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">{s.email}</div>
                  {s.course && (
                    <div className="mt-2">
                      <div className="text-[11px] text-[var(--ink-muted)] mb-1">{localizedCourseName(s.course, i18n.language)} · {s.progress}%</div>
                      <ProgressBar value={s.progress} color={s.community?.color || 'green'}/>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
