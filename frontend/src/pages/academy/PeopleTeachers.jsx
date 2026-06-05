import React, { useState } from 'react';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { Search, Plus, MoreHorizontal, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

const PERMISSION_PILL = {
  'Teacher': 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)] border-[var(--accent-orange-soft)]',
  'Lead Teacher': 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] border-[var(--accent-teal-soft)]',
};

export default function PeopleTeachersPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: teachers = [] } = useSWR('teachers', api.teachers);
  const [search, setSearch] = useState('');
  const filtered = teachers.filter(tc => tc.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div data-testid="people-teachers">
      <PeopleTabs
        titleKey="people.teachers"
        subtitleKey="people.teachersSubtitle"
        mobile={isMobile}
        action={<button className="btn-primary !rounded-xl"><Plus size={14}/> {!isMobile && t('people.addTeacher')}</button>}
      />

      <div className={isMobile ? 'px-4' : 'px-8'}>
        <div className="flex gap-3 items-center my-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('people.searchTeachers')} className="input-field ltr:pl-9 rtl:pr-9 text-sm"/>
          </div>
          {!isMobile && (
            <div className="flex gap-2 flex-wrap">
              <select className="input-field !w-auto text-sm"><option>{t('people.allCommunities')}</option></select>
              <select className="input-field !w-auto text-sm"><option>{t('people.allPermissions')}</option></select>
              <select className="input-field !w-auto text-sm"><option>{t('people.allStatuses')}</option></select>
              <button className="btn-outline-soft !text-xs !rounded-xl">{t('people.clearFilters')}</button>
            </div>
          )}
        </div>

        {!isMobile && (
          <FadeIn delay={0.05} className="card-soft overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[var(--surface-container-low)] border-b border-[var(--outline)]/40 text-xs text-[var(--ink-soft)] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4 w-[30%]">{t('people.table.teacher')}</th>
                  <th className="px-6 py-4 w-[35%]">{t('people.table.assigned')}</th>
                  <th className="px-6 py-4 w-[15%]">{t('people.table.permissionLevel')}</th>
                  <th className="px-6 py-4 w-[10%]">{t('people.table.status')}</th>
                  <th className="px-6 py-4 w-[10%] text-right">{t('people.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--outline)]/30 text-sm">
                {filtered.map(tc => (
                  <tr key={tc.id} className="hover:bg-[var(--surface-container-low)]/40 group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[var(--surface-container)] flex items-center justify-center font-bold border border-[var(--outline)]">{tc.initials}</div>
                        <div>
                          <div className="font-semibold">{tc.name}</div>
                          <div className="text-[var(--accent-blue)] hover:underline cursor-pointer text-sm">{tc.email}</div>
                          <div className="text-[var(--ink-soft)] text-xs">{tc.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-md bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] text-xs font-medium">
                          {tc.communities.map(cid => cid.replace('c-','').replace('-',' ').replace(/\b\w/g, l => l.toUpperCase())).join(', ')}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="px-2.5 py-1 rounded-md bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] text-xs font-medium">
                            {tc.courses?.slice(0,2).map(co => co.replace('co-','').replace('-',' ').replace(/\b\w/g, l=>l.toUpperCase())).join(', ')}
                          </div>
                          {tc.courses?.length > 2 && <span className="px-2 py-1 rounded-md border border-[var(--outline)] text-[var(--ink-soft)] text-xs">+{tc.courses.length - 2}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium border ${PERMISSION_PILL[tc.permission] || PERMISSION_PILL['Teacher']}`}>{tc.permission}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={tc.status}/>
                      <div className="text-[10px] text-[var(--ink-soft)] mt-1">Since {tc.since}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-end gap-1">
                        <Link to={`/academy/people/teachers/${tc.id}`} className="text-xs px-3 py-1 border border-[var(--outline)] rounded-lg hover:bg-[var(--surface-container-low)]">{t('people.table.view')}</Link>
                        <button className="text-xs px-3 py-1 text-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)] rounded-lg">{t('teacherDetail.deactivate')}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </FadeIn>
        )}

        {isMobile && (
          <div className="space-y-3 mt-2 pb-4">
            {filtered.map(tc => (
              <Link key={tc.id} to={`/academy/people/teachers/${tc.id}`} className="card-soft p-3 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[var(--surface-container)] flex items-center justify-center font-bold text-sm">{tc.initials}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm">{tc.name}</div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">{tc.email}</div>
                  <span className={`mt-1 inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${PERMISSION_PILL[tc.permission] || PERMISSION_PILL['Teacher']}`}>{tc.permission}</span>
                </div>
                <StatusPill status={tc.status} className="!text-[10px]"/>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
