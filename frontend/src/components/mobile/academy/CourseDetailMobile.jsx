import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, ChevronLeft, BookOpen, ClipboardList, ArrowRight, Plus, Lock, Users } from 'lucide-react';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

export default function CourseDetailMobile() {
  const { communityId, courseId } = useParams();
  const { t } = useTranslation();
  const { data: course } = useSWR(['course', courseId], () => api.course(courseId));
  if (!course) return <div className="p-4">{t('common.loading')}</div>;
  const cc = colorFor(course.color);

  return (
    <div className="pb-6" data-testid="course-detail-mobile">
      <div className="h-44 relative flex items-end justify-center" style={{ background: cc.soft + '90' }}>
        <Link to={`/academy/content/${communityId}/courses`} className="absolute top-3 left-3 w-9 h-9 bg-white rounded-full flex items-center justify-center"><ChevronLeft size={18}/></Link>
        <button className="absolute top-3 right-3 px-3 py-1.5 bg-white rounded-full text-xs font-semibold"><Edit size={11} className="inline mr-1"/> {t('common.edit')}</button>
        <BookOpen size={80} style={{ color: cc.accent }} className="opacity-40 mb-6"/>
      </div>

      <div className="px-4 mt-4">
        <h1 className="text-xl font-bold tracking-wide uppercase">{course.name}</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">{course.description}</p>
        <div className="flex items-center gap-3 mt-3 text-xs">
          <StatusPill status={course.status} dot/>
          <span className="text-[var(--ink-muted)]">{course.chapters_count} ch</span>
          <span className="text-[var(--ink-muted)]">{course.lessons_count} lessons</span>
        </div>
        {course.teacher && (
          <div className="flex items-center gap-2 mt-3">
            <Avatar initials={course.teacher.initials} color={course.teacher.avatar_color} size={28}/>
            <span className="text-sm">{course.teacher.name}</span>
          </div>
        )}
      </div>

      <FadeIn delay={0.1} className="px-4 mt-5 space-y-3">
        <div className="card-soft p-3 flex items-start gap-3 bg-[var(--surface-container-low)]/40">
          <div className="w-9 h-9 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0"><Lock size={14}/></div>
          <div className="flex-1">
            <h4 className="font-semibold text-xs">{t('course.unlockRule')}</h4>
            <span className="pill pill-success !text-[10px]">{t('course.sequentialUnlock')}</span>
          </div>
        </div>
        <div className="card-soft p-3 flex items-start gap-3 bg-[var(--surface-container-low)]/40">
          <div className="w-9 h-9 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center shrink-0"><Users size={14}/></div>
          <div className="flex-1">
            <h4 className="font-semibold text-xs">{t('course.courseAccess')}</h4>
            <span className="pill pill-info !text-[10px]">{t('course.openEnrollment')}</span>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.18} className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold">{t('course.chaptersIn')} ({course.chapters.length})</h3>
          <button className="btn-primary !p-2 !rounded-full"><Plus size={14}/></button>
        </div>
        <div className="space-y-3">
          {course.chapters.map((ch, idx) => {
            const cc2 = colorFor(ch.color);
            return (
              <Link key={ch.id} to={`/academy/content/${communityId}/courses/${courseId}/chapters/${ch.id}`} className="card-soft p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg shrink-0" style={{ background: cc2.soft + '70', color: cc2.accent }}>{String(idx+1).padStart(2,'0')}</div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-semibold uppercase block" style={{ color: cc2.accent }}>Chapter {idx+1}</span>
                  <h4 className="font-bold text-sm truncate">{ch.name}</h4>
                  <div className="text-[11px] text-[var(--ink-muted)]">{ch.lessons_count} lessons</div>
                </div>
                <ArrowRight size={14} className="text-[var(--brand-pink)]"/>
              </Link>
            );
          })}
        </div>
      </FadeIn>
    </div>
  );
}
