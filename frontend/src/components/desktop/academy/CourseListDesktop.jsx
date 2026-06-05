import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Search, Plus, Edit, ArrowRight, Grid3x3, List, BookOpen, User } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

const CourseCard = ({ c, idx, communityId }) => {
  const cc = colorFor(c.color);
  return (
    <FadeIn delay={idx*0.04}>
      <Link to={`/academy/content/${communityId}/courses/${c.id}`} className="card-soft overflow-hidden flex flex-col hover:border-[var(--brand-pink)]/30 transition-colors group block">
        <div className="h-40 relative overflow-hidden flex items-end justify-center" style={{ background: cc.soft + '90' }}>
          <svg viewBox="0 0 320 160" className="w-full opacity-60">
            <ellipse cx="160" cy="160" rx="120" ry="48" fill={cc.accent} opacity="0.25"/>
            <rect x="130" y="60" width="60" height="80" rx="6" fill={cc.accent} opacity="0.35"/>
            <circle cx="100" cy="120" r="22" fill={cc.accent} opacity="0.3"/>
            <circle cx="225" cy="100" r="18" fill={cc.accent} opacity="0.3"/>
          </svg>
          <div className="absolute top-3 left-3 bg-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm" style={{ color: cc.accent }}>{String(idx+1).padStart(2,'0')}</div>
        </div>
        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-bold leading-tight line-clamp-2 flex-1">{c.name}</h3>
            <button className="text-xs border border-[var(--outline)] rounded-md px-2 py-1 hover:bg-[var(--surface-container-low)] flex items-center gap-1"><Edit size={10}/> {useTranslation().t('common.edit')}</button>
          </div>
          {c.teacher && <div className="flex items-center gap-2 text-[var(--ink-muted)] text-sm mb-3"><User size={13}/> {c.teacher.name}</div>}
          <div className="flex items-center gap-4 text-xs text-[var(--ink-muted)] mb-4">
            <span>{c.chapters_count} chapters</span>
            <span>{c.lessons_count} lessons</span>
          </div>
          <div className="flex items-center justify-between mt-auto">
            <StatusPill status={c.status}/>
            <button className="btn-primary !py-1.5 !px-3 !text-xs">{useTranslation().t('common.open')} <ArrowRight size={12}/></button>
          </div>
        </div>
      </Link>
    </FadeIn>
  );
};

export default function CourseListDesktop() {
  const { communityId } = useParams();
  const { t } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: courses = [] } = useSWR(['courses', communityId], () => api.courses(communityId));
  const [search, setSearch] = useState('');

  const filtered = courses.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-8" data-testid="course-list-desktop">
      <Breadcrumb items={[
        { label: t('nav.content'), to: '/academy/content' },
        { label: community?.name || '...', to: `/academy/content/${communityId}` },
        { label: t('courses.title') },
      ]}/>
      <div className="flex justify-between items-end mt-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('courses.title')}</h1>
          <p className="text-[var(--ink-muted)]">{t('courses.subtitleIn', { name: community?.name || '' })}</p>
        </div>
        <button className="btn-primary !rounded-xl" data-testid="add-course-btn"><Plus size={16}/> {t('courses.add')}</button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('courses.searchPlaceholder')} className="input-field ltr:pl-10 rtl:pr-10"/>
        </div>
        <select className="input-field !w-auto"><option>{t('courses.allStatuses')}</option></select>
        <div className="flex items-center border border-[var(--outline)] rounded-xl bg-white overflow-hidden">
          <button className="p-2.5 bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]"><Grid3x3 size={16}/></button>
          <div className="w-px h-5 bg-[var(--outline)]"/>
          <button className="p-2.5 text-[var(--ink-soft)] hover:bg-[var(--surface-container-low)]"><List size={16}/></button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 mb-8">
        {filtered.map((c, i) => <CourseCard key={c.id} c={c} idx={i} communityId={communityId}/>)}
      </div>
    </div>
  );
}
