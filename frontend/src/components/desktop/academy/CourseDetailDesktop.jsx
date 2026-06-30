import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, Eye, Lock, Users, BookOpen, ClipboardList, GripVertical, Trash2, ArrowRight, Plus } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCommunityName } from '@/lib/community';
import { colorFor } from '@/lib/colors';
import { localizedCourseName, courseIllustrationSrc } from '@/lib/course';
import { localizedName } from '@/lib/content';

export default function CourseDetailDesktop() {
  const { communityId, courseId } = useParams();
  const { t, i18n } = useTranslation();
  const { data: community } = useSWR(['community-info', communityId], () => api.community(communityId));
  const { data: course, error: courseError } = useSWR(['course', courseId], () => api.course(courseId));
  if (courseError) {
    return (
      <div className="academy-page-fluid">
        <p className="text-[var(--brand-pink)]">{courseError.message || t('common.noResults')}</p>
      </div>
    );
  }
  if (!course) return <div className="academy-page-fluid">{t('common.loading')}</div>;
  const cc = colorFor(community?.color || course.color);
  const courseName = localizedCourseName(course, i18n.language);
  const communityLabel = community ? localizedCommunityName(community, i18n.language) : '...';
  const illustrationSrc = courseIllustrationSrc(course);

  return (
    <div className="academy-page" data-testid="course-detail-desktop">
      <Breadcrumb items={[
        { label: t('nav.communities'), to: '/academy/communities' },
        { label: communityLabel, to: `/academy/communities/${communityId}` },
        { label: t('courses.title'), to: `/academy/communities/${communityId}/courses` },
        { label: courseName },
      ]}/>

      {/* Hero */}
      <FadeIn delay={0.05}>
        <section className="card-cream p-6 mt-6 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] shell-lg:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-4 shell-lg:gap-6 items-start">
            <div
              className="relative w-full aspect-[4/3] max-h-52 shell-lg:max-h-64 rounded-xl overflow-hidden"
              style={{ backgroundColor: illustrationSrc ? undefined : cc.soft }}
            >
              {illustrationSrc ? (
                <img
                  src={illustrationSrc}
                  alt=""
                  className="course-card-artwork__illustration"
                  decoding="async"
                />
              ) : (
                <div className="flex h-full items-end justify-center">
                  <BookOpen size={120} style={{ color: cc.accent }} className="opacity-40 mb-6" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-2">
                <h2 className={`min-w-0 text-xl shell-lg:text-2xl font-bold break-words ${i18n.language === 'ar' ? '' : 'tracking-[0.12em] shell-lg:tracking-[0.15em] uppercase'}`}>{courseName}</h2>
                <div className="flex gap-2 shrink-0 flex-wrap">
                  <Link
                    to={`/academy/communities/${communityId}/courses/${courseId}/builder`}
                    className="btn-primary !py-2 !px-4 !text-xs"
                  >
                    <Edit size={11} /> {t('common.manage')}
                  </Link>
                  <button type="button" className="btn-outline-soft !py-2 !px-4 !text-xs">
                    <Eye size={11} /> {t('course.previewCard')}
                  </button>
                </div>
              </div>
              <p className="text-[var(--ink-muted)] text-sm mb-4 shell-lg:mb-6">{course.description}</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-4 shell-lg:mb-6 text-sm">
                <StatusPill status={course.status} dot/>
                <span className="flex items-center text-[var(--ink-muted)]"><BookOpen size={14} className="mr-2 text-[var(--brand-sage)]"/> {course.chapters.length} {t('courses.chapters')}</span>
                <span className="flex items-center text-[var(--ink-muted)]"><ClipboardList size={14} className="mr-2 text-[var(--brand-sage)]"/> {course.lessons_count} {t('courses.lessons')}</span>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">{t('course.assignedTeachers')}</h3>
                <div className="flex items-center gap-2">
                  {course.teacher && <Avatar initials={course.teacher.initials} color={course.teacher.avatar_color}/>}
                  <button type="button" className="w-10 h-10 rounded-lg border border-dashed border-[var(--outline)] flex items-center justify-center text-[var(--ink-soft)] hover:border-[var(--brand-pink)] hover:text-[var(--brand-pink)]"><Plus size={14}/></button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 shell-lg:mt-6 pt-5 shell-lg:pt-6 border-t border-[var(--outline)]/40">
            <div className="border border-[var(--outline)] rounded-xl p-4 flex items-start gap-3 bg-[var(--surface-container-low)]/40 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0"><Lock size={16}/></div>
              <div className="min-w-0">
                <h4 className="font-semibold text-sm mb-1">{t('course.unlockRule')}</h4>
                <p className="text-xs text-[var(--ink-muted)] mb-2 leading-relaxed">{t('course.unlockRuleDesc')}</p>
                <span className="pill pill-success">{t('course.sequentialUnlock')}</span>
              </div>
            </div>
            <div className="border border-[var(--outline)] rounded-xl p-4 flex items-start gap-3 bg-[var(--surface-container-low)]/40 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center shrink-0"><Users size={16}/></div>
              <div className="min-w-0">
                <h4 className="font-semibold text-sm mb-1">{t('course.courseAccess')}</h4>
                <p className="text-xs text-[var(--ink-muted)] mb-2 leading-relaxed">{t('course.courseAccessDesc')}</p>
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
          <Link
            to={`/academy/communities/${communityId}/courses/${courseId}/chapters/new/builder`}
            className="btn-primary"
          >
            <Plus size={14} /> {t('course.addChapter')}
          </Link>
        </div>
        <div className="space-y-4">
          {course.chapters.map((ch, idx) => {
            const cc2 = colorFor(ch.color);
            return (
              <article key={ch.id} className="card-cream p-4 flex items-center gap-4">
                <GripVertical size={16} className="text-[var(--outline-strong)] cursor-grab"/>
                <div className="w-16 h-20 rounded-lg flex items-center justify-center text-2xl font-bold shrink-0" style={{ background: cc2.soft + '70', color: cc2.accent }}>{String(idx+1).padStart(2,'0')}</div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold block mb-1" style={{ color: cc2.accent }}>
                    {t('chapter.label', { number: idx + 1 })}
                  </span>
                  <h4 className="font-bold text-base mb-1">{localizedName(ch, i18n.language)}</h4>
                  <p className="text-xs text-[var(--ink-muted)] line-clamp-2">{ch.description}</p>
                </div>
                <div className="flex items-center gap-6 text-sm text-[var(--ink-muted)] mr-6 shrink-0">
                  <span className="flex items-center"><BookOpen size={13} className="mr-1.5 text-[var(--brand-sage)]"/> {ch.lessons_count} {t('chapter.lessons')}</span>
                  <span className="flex items-center"><ClipboardList size={13} className="mr-1.5 text-[var(--brand-sage)]"/> {ch.test_attached ? `1 ${t('chapter.test')}` : t('chapter.noTest')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}/builder`}
                    className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                  >
                    <Edit size={11} /> {t('common.edit')}
                  </Link>
                  <Link to={`/academy/communities/${communityId}/courses/${courseId}/chapters/${ch.id}`} className="btn-primary !py-1.5 !px-3 !text-xs">{t('common.open')} <ArrowRight size={12}/></Link>
                  <button className="w-9 h-9 border border-[var(--outline)] rounded-lg text-[var(--ink-soft)] hover:text-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)] flex items-center justify-center"><Trash2 size={13}/></button>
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
