import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, ArrowRight, Users, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

export default function CommunitiesMobile() {
  const { t } = useTranslation();
  const { data: communities = [] } = useSWR('communities', api.communities);
  const [search, setSearch] = useState('');
  const filtered = communities.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="px-4 py-5" data-testid="communities-mobile">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="font-display text-lg tracking-[0.14em] uppercase">{t('communities.title')}</h1>
          <p className="text-xs text-[var(--ink-muted)]">{t('communities.subtitle')}</p>
        </div>
        <button className="btn-primary !p-2 !rounded-full" data-testid="m-add-community"><Plus size={16}/></button>
      </div>

      <div className="relative mb-5">
        <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('communities.searchPlaceholder')} className="input-field ltr:pl-9 rtl:pr-9 text-sm"/>
      </div>

      <div className="space-y-4">
        {filtered.map((c, i) => {
          const cc = colorFor(c.color);
          return (
            <FadeIn key={c.id} delay={i*0.04}>
              <Link to={`/academy/content/${c.id}`} className="block card-soft overflow-hidden">
                <div className="h-24 relative" style={{ background: cc.soft + '99' }}>
                  <div className="absolute top-3 left-3 w-10 h-10 rounded-full bg-white flex items-center justify-center" style={{ color: cc.accent }}>
                    <Users size={18}/>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold mb-2">{c.name}</h3>
                  <div className="flex gap-2 mb-3">
                    <CategoryPill label={c.language} color={c.color}/>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span className="flex items-center gap-1"><Users size={12}/> {c.teachers_count}</span>
                    <span className="flex items-center gap-1"><BookOpen size={12}/> {c.courses_count}</span>
                    <ArrowRight size={14} className="text-[var(--brand-pink)]"/>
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
