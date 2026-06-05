import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { Mail, Phone, ChevronLeft, BookOpen, Users, Video, Award } from 'lucide-react';
import { api } from '@/lib/api';
import { StatusPill, CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

export default function TeacherDetailPage() {
  const { teacherId } = useParams();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: tc } = useSWR(['teacher', teacherId], () => api.teacher(teacherId));
  if (!tc) return <div className="p-4">{t('common.loading')}</div>;

  return (
    <div className={isMobile ? 'pb-6' : 'p-8 max-w-[1200px] mx-auto'} data-testid="teacher-detail">
      {isMobile && <div className="px-4 pt-4"><Link to="/academy/people/teachers" className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)]"><ChevronLeft size={14}/> {t('common.back')}</Link></div>}

      <FadeIn className={`card-soft p-6 ${isMobile ? 'mx-4 mt-2' : 'mt-2'} flex flex-col md:flex-row gap-6`}>
        <div className="w-24 h-24 rounded-full bg-[var(--surface-container)] flex items-center justify-center text-3xl font-bold border-2 border-[var(--outline)]/40 shrink-0">{tc.initials}</div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{tc.name}</h1>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-[var(--ink-muted)]">
            <span className="flex items-center gap-1.5"><Mail size={13}/> {tc.email}</span>
            <span className="flex items-center gap-1.5"><Phone size={13}/> {tc.phone}</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="pill pill-orange">{tc.permission}</span>
            <StatusPill status={tc.status} dot/>
            <span className="text-xs text-[var(--ink-muted)] self-center">Since {tc.since}</span>
          </div>
        </div>
        <div className="flex gap-2 md:items-start">
          <button className="btn-outline-soft !text-xs !text-[var(--brand-pink)]">{t('teacherDetail.deactivate')}</button>
        </div>
      </FadeIn>

      <div className={`grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6 ${isMobile ? 'px-4' : ''}`}>
        <FadeIn delay={0.1} className="xl:col-span-2 space-y-6">
          <div className="card-soft p-6">
            <h2 className="text-lg font-bold mb-4">{t('teacherDetail.assignedTitle')}</h2>
            <div className="space-y-3">
              {(tc.communities || []).map((cid, i) => (
                <div key={cid} className="flex items-center justify-between border-b border-[var(--outline)]/30 last:border-0 pb-3 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center"><Users size={14}/></div>
                    <div>
                      <div className="font-semibold text-sm">{cid.replace('c-','').replace('-',' ').replace(/\b\w/g,l=>l.toUpperCase())}</div>
                      <div className="text-xs text-[var(--ink-muted)]">Community</div>
                    </div>
                  </div>
                </div>
              ))}
              {(tc.courses || []).map((co) => (
                <div key={co} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center"><BookOpen size={14}/></div>
                    <div>
                      <div className="font-semibold text-sm">{co.replace('co-','').replace('-',' ').replace(/\b\w/g,l=>l.toUpperCase())}</div>
                      <div className="text-xs text-[var(--ink-muted)]">Course</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15} className="space-y-6">
          <div className="card-soft p-6">
            <h2 className="text-lg font-bold mb-4">{t('teacherDetail.permissions')}</h2>
            <p className="text-sm text-[var(--ink-muted)] mb-4">{t('teacherDetail.permissionsDesc')}</p>
            <div className="space-y-2 text-sm">
              {['Create lessons', 'Grade tests', 'Schedule live classes', 'View student progress'].map(p => (
                <div key={p} className="flex justify-between"><span>{p}</span><StatusPill status="Active"/></div>
              ))}
            </div>
          </div>
          <div className="card-soft p-6 space-y-3 text-sm">
            <h2 className="text-lg font-bold mb-3">Stats</h2>
            <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{t('teacherDetail.totalLessons')}</span><span className="font-bold">{tc.lessons_created}</span></div>
            <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{t('teacherDetail.totalStudents')}</span><span className="font-bold">{tc.students_taught}</span></div>
            <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{t('teacherDetail.totalLiveClasses')}</span><span className="font-bold">{tc.live_classes}</span></div>
            <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{t('teacherDetail.joinDate')}</span><span className="font-bold">{tc.since}</span></div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
