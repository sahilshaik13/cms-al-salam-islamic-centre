import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, Edit, ArrowRight, Users, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

const CommunityArtwork = ({ color }) => {
  const c = colorFor(color);
  return (
    <div className="relative h-40 overflow-hidden flex items-end justify-center" style={{ background: c.soft + '99' }}>
      <svg viewBox="0 0 320 140" className="absolute bottom-0 w-full opacity-70">
        <ellipse cx="60" cy="140" rx="38" ry="42" fill={c.accent} opacity="0.25"/>
        <path d="M150 30 q-50 0 -50 70 v40 h100 v-40 q0 -70 -50 -70z" fill={c.accent} opacity="0.35"/>
        <rect x="145" y="12" width="10" height="22" fill={c.accent} opacity="0.55"/>
        <circle cx="150" cy="10" r="6" fill={c.accent} opacity="0.7"/>
        <ellipse cx="270" cy="140" rx="40" ry="36" fill={c.accent} opacity="0.22"/>
      </svg>
      <div className="absolute top-5 left-5 w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm" style={{ color: c.accent }}>
        <Users size={22}/>
      </div>
    </div>
  );
};

export default function CommunitiesDesktop() {
  const { t } = useTranslation();
  const { data: communities = [] } = useSWR('communities', api.communities);
  const [search, setSearch] = useState('');

  const filtered = communities.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-8 lg:p-10" data-testid="communities-desktop">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="font-display text-2xl tracking-[0.18em] uppercase mb-2">{t('communities.title')}</h1>
          <p className="text-[var(--ink-muted)]">{t('communities.subtitle')}</p>
        </div>
        <button className="btn-primary !rounded-xl" data-testid="add-community-btn"><Plus size={16}/> {t('communities.add')}</button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('communities.searchPlaceholder')}
            className="input-field ltr:pl-10 rtl:pr-10"
            data-testid="communities-search"
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <select className="input-field !w-auto"><option>{t('communities.allLanguages')}</option></select>
          <select className="input-field !w-auto"><option>{t('communities.allGenders')}</option></select>
          <select className="input-field !w-auto"><option>{t('communities.sortName')}</option></select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filtered.map((c, i) => (
          <FadeIn key={c.id} delay={i*0.04}>
            <div className="card-soft overflow-hidden flex flex-col">
              <CommunityArtwork color={c.color}/>
              <div className="p-6 flex-1 flex flex-col">
                <h2 className="text-xl font-bold mb-3" data-testid={`community-card-${c.id}`}>{c.name}</h2>
                <div className="flex gap-2 mb-6">
                  <CategoryPill label={c.language} color={c.color}/>
                  <CategoryPill label={c.gender} color="neutral" className="!bg-[var(--surface-container)] !text-[var(--ink-muted)]"/>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-[var(--ink-muted)] font-medium">
                    <span className="flex items-center gap-1.5"><Users size={14} style={{ color: colorFor(c.color).accent }}/> {c.teachers_count} {t('communities.teachers')}</span>
                    <span className="flex items-center gap-1.5"><BookOpen size={14} style={{ color: colorFor(c.color).accent }}/> {c.courses_count} {t('communities.courses')}</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-outline-soft !py-2 !px-3 !text-xs"><Edit size={12}/> {t('common.edit')}</button>
                    <Link to={`/academy/content/${c.id}`} className="btn-primary !py-2 !px-4 !text-xs" data-testid={`open-${c.id}`}>
                      {t('common.open')} <ArrowRight size={14}/>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}
