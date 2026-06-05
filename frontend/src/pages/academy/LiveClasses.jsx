import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { Plus, Calendar, Clock, Video, Play, ArrowRight, ChevronLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';

export default function LiveClassesPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: classes = [] } = useSWR('live-classes', api.liveClasses);
  const [tab, setTab] = useState('Upcoming');

  const TABS = ['Upcoming', 'Live Now', 'Past'];
  const filtered = classes.filter(c => {
    if (tab === 'Upcoming') return c.status === 'Scheduled';
    if (tab === 'Live Now') return c.status === 'Live';
    return c.status === 'Completed';
  });

  return (
    <div className={isMobile ? 'px-4 py-5' : 'p-8'} data-testid="live-classes-page">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className={isMobile ? 'text-lg font-bold' : 'text-3xl font-bold mb-1'}>{t('live.title')}</h1>
          <p className={isMobile ? 'text-xs text-[var(--ink-muted)]' : 'text-[var(--ink-muted)]'}>{t('live.subtitle')}</p>
        </div>
        <button className="btn-primary !rounded-xl"><Plus size={14}/> {!isMobile && t('live.schedule')}</button>
      </div>

      <div className="flex border-b border-[var(--outline)]/40 mb-6 overflow-x-auto scrollbar-hide">
        {TABS.map(tb => (
          <button key={tb} onClick={() => setTab(tb)} className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 ${tab===tb ? 'text-[var(--brand-pink)] border-[var(--brand-pink)]' : 'text-[var(--ink-muted)] border-transparent'}`}>
            {tb}
          </button>
        ))}
      </div>

      <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'}`}>
        {filtered.map((c, i) => {
          const cc = colorFor(c.color);
          return (
            <FadeIn key={c.id} delay={i*0.05}>
              <Link to={`/academy/live/${c.id}`} className="card-soft overflow-hidden block hover:shadow-md transition-shadow">
                <div className="h-32 relative flex items-end justify-end p-4" style={{ background: cc.soft + '70' }}>
                  <Video size={36} style={{ color: cc.accent }} className="absolute top-4 left-4 opacity-60"/>
                  {c.status === 'Live' && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 pill bg-red-500 text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"/> LIVE
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-bold mb-2 line-clamp-2">{c.title}</h3>
                  <p className="text-xs text-[var(--ink-muted)] mb-3 line-clamp-1">{c.description}</p>
                  <div className="space-y-1.5 text-xs text-[var(--ink-muted)]">
                    <div className="flex items-center gap-2"><Calendar size={11}/> {c.date}</div>
                    <div className="flex items-center gap-2"><Clock size={11}/> {c.start} – {c.end} ({c.tz})</div>
                    {c.teacher && <div className="flex items-center gap-2"><Avatar initials={c.teacher.initials} color={c.teacher.avatar_color} size={20}/> <span>{c.teacher.name}</span></div>}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <StatusPill status={c.status}/>
                    <span className="text-xs font-semibold text-[var(--brand-pink)] inline-flex items-center gap-1">{t('common.open')} <ArrowRight size={12}/></span>
                  </div>
                </div>
              </Link>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
