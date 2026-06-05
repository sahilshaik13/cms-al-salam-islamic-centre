import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, Eye, Lock, Users, BookOpen, ClipboardList, GripVertical, Trash2, ArrowRight, Plus, Image as ImageIcon } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

export default function CourseDetailDesktop() {
  const { communityId, courseId } = useParams();
  const { t } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: course } = useSWR(['course', courseId], () => api.course(courseId));
  if (!course) return <div className="p-8">{t('common.loading')}</div>;
  const cc = colorFor(course.color);

  return (
    <div className="p-8 max-w-6xl mx-auto" data-testid="course-detail-desktop">
      <Breadcrumb items={[
        { label: t('nav.content'), to: '/academy/content' },
        { label: community?.name || '...', to: `/academy/content/${communityId}` },
        { label: t('courses.title'), to: `/academy/content/${communityId}/courses` },
        { label: course.name },
      ]}/>

      {/* Hero */}
      <FadeIn delay={0.05}>
        <section className="card-cream p-6 flex gap-8 mt-6">
          <div className="relative w-72 h-64 rounded-xl overflow-hidden shrink-0 flex items-end justify-center" style={{ background: cc.soft }}>
            <BookOpen size={120} style={{ color: cc.accent }} className="opacity-40"/>
            <button className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 shadow"><Edit size={11}/> {t('course.editImage')}</button>
          </div>

          <div className="flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-2xl font-bold tracking-[0.15em] uppercase">{course.name}</h2>
              <div className="flex gap-2">
                <button className="btn-outline-soft !py-2 !px-4 !text-xs"><Edit size={11}/> {t('course.editCourse')}</button>
                <button className="btn-outline-soft !py-2 !px-4 !text-xs"><Eye size={11}/> {t('course.previewCard')}</button>
              </div>
            </div>
            <p className="text-[var(--ink-muted)] text-sm mb-6 max-w-xl">{course.description}</p>
            <div className="flex items-center gap-6 mb-6 text-sm">
              <StatusPill status={course.status} dot/>
              <span className="flex items-center text-[var(--ink-muted)]"><BookOpen size={14} className="mr-2 text-[var(--brand-sage)]"/> {course.chapters_count} chapters</span>
              <span className="flex items-center text-[var(--ink-muted)]"><ClipboardList size={14} className="mr-2 text-[var(--brand-sage)]"/> {course.lessons_count} lessons</span>
            </div>
            <div className="mt-auto">
              <h3 className="text-sm font-semibold mb-3">{t('course.assignedTeachers')}</h3>
              <div className="flex items-center gap-2">
                {course.teacher && <Avatar initials={course.teacher.initials} color={course.teacher.avatar_color}/>}
                <button className="w-10 h-10 rounded-full border border-dashed border-[var(--outline)] flex items-center justify-center text-[var(--ink-soft)] hover:border-[var(--brand-pink)] hover:text-[var(--brand-pink)]"><Plus size={14}/></button>
              </div>
            </div>
          </div>

          <div className="w-72 flex flex-col gap-4 shrink-0">
            <div className="border border-[var(--outline)] rounded-xl p-4 flex items-start gap-3 bg-[var(--surface-container-low)]/40">
              <div className="w-12 h-12 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0"><Lock size={18}/></div>
              <div>
                <h4 className="font-semibold text-sm mb-1">{t('course.unlockRule')}</h4>
                <p className="text-xs text-[var(--ink-muted)] mb-2">{t('course.unlockRuleDesc')}</p>
                <span className="pill pill-success">{t('course.sequentialUnlock')}</span>
              </div>
            </div>
            <div className="border border-[var(--outline)] rounded-xl p-4 flex items-start gap-3 bg-[var(--surface-container-low)]/40">
              <div className="w-12 h-12 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center shrink-0"><Users size={18}/></div>
              <div>
                <h4 className="font-semibold text-sm mb-1">{t('course.courseAccess')}</h4>
                <p className="text-xs text-[var(--ink-muted)] mb-2">{t('course.courseAccessDesc')}</p>
                <span className="pill pill-info">{t('course.openEnrollment')}</span>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* Chapters list */}
      <FadeIn delay={0.15} className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{t('course.chaptersIn')} ({course.chapters.length})</h3>
          <Link to={`/academy/content/${communityId}/courses/${courseId}/chapters`} className="btn-primary !rounded-lg"><Plus size={14}/> {t('course.addChapter')}</Link>
        </div>
        <div className="space-y-4">
          {course.chapters.map((ch, idx) => {
            const cc2 = colorFor(ch.color);
            return (
              <article key={ch.id} className="card-cream p-4 flex items-center gap-4">
                <GripVertical size={16} className="text-[var(--outline-strong)] cursor-grab"/>
                <div className="w-16 h-20 rounded-lg flex items-center justify-center text-2xl font-bold shrink-0" style={{ background: cc2.soft + '70', color: cc2.accent }}>{String(idx+1).padStart(2,'0')}</div>
                <div className="flex-1">
                  <span className="text-xs font-semibold block mb-1" style={{ color: cc2.accent }}>Chapter {idx+1}</span>
                  <h4 className="font-bold text-base mb-1">{ch.name}</h4>
                  <p className="text-xs text-[var(--ink-muted)]">{ch.description}</p>
                </div>
                <div className="flex items-center gap-6 text-sm text-[var(--ink-muted)] mr-6">
                  <span className="flex items-center"><BookOpen size={13} className="mr-1.5 text-[var(--brand-sage)]"/> {ch.lessons_count} {t('chapter.lessons')}</span>
                  <span className="flex items-center"><ClipboardList size={13} className="mr-1.5 text-[var(--brand-sage)]"/> {ch.test_attached ? '1 Test' : 'No Test'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-outline-soft !py-1.5 !px-3 !text-xs"><Edit size={11}/> {t('common.edit')}</button>
                  <Link to={`/academy/content/${communityId}/courses/${courseId}/chapters/${ch.id}`} className="btn-primary !py-1.5 !px-3 !text-xs">{t('common.open')} <ArrowRight size={12}/></Link>
                  <button className="w-9 h-9 border border-[var(--outline)] rounded-full text-[var(--ink-soft)] hover:text-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)] flex items-center justify-center"><Trash2 size={13}/></button>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-6 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2">
          <Lock size={13}/> {t('course.reorderHint')}
        </div>
      </FadeIn>
    </div>
  );
}
