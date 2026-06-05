import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Plus, ArrowRight, ChevronLeft, BookOpen } from 'lucide-react';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

export default function CourseListMobile() {
  const { communityId } = useParams();
  const { t } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: courses = [] } = useSWR(['courses', communityId], () => api.courses(communityId));

  return (
    <div className="px-4 py-5" data-testid="course-list-mobile">
      <Link to={`/academy/content/${communityId}`} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-3"><ChevronLeft size={14}/> {community?.name}</Link>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-lg font-bold">{t('courses.title')}</h1>
          <p className="text-xs text-[var(--ink-muted)]">{t('courses.subtitleIn', { name: community?.name || '' })}</p>
        </div>
        <button className="btn-primary !p-2 !rounded-full"><Plus size={16}/></button>
      </div>
      <div className="space-y-3">
        {courses.map((c, i) => {
          const cc = colorFor(c.color);
          return (
            <FadeIn key={c.id} delay={i*0.04}>
              <Link to={`/academy/content/${communityId}/courses/${c.id}`} className="card-soft overflow-hidden block">
                <div className="h-20 relative" style={{ background: cc.soft + '90' }}>
                  <div className="absolute top-2 left-2 bg-white px-2 py-0.5 rounded-md text-[11px] font-bold" style={{ color: cc.accent }}>{String(i+1).padStart(2,'0')}</div>
                </div>
                <div className="p-3">
                  <h4 className="font-bold text-sm mb-1">{c.name}</h4>
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] text-[var(--ink-muted)]">{c.chapters_count} ch · {c.lessons_count} lessons</div>
                    <StatusPill status={c.status} className="!text-[10px]"/>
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
