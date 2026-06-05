import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Plus, Link2, GripVertical, Edit, ArrowRight, Settings as SettingsIcon, BookOpen, Eye, Globe, ClipboardList, Play, FileText, Headphones, File } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

const TYPE_STYLE = {
  Video:    { pill: 'pill-pink',   Icon: Play, bg: 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]' },
  Text:     { pill: 'pill-info',   Icon: FileText, bg: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]' },
  Audio:    { pill: 'pill-teal',   Icon: Headphones, bg: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]' },
  PDF:      { pill: 'pill-orange', Icon: File, bg: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]' },
  Document: { pill: 'pill-neutral',Icon: FileText, bg: 'bg-[var(--surface-container)] text-[var(--ink-muted)]' },
};

export default function ChapterDetailDesktop() {
  const { communityId, courseId, chapterId } = useParams();
  const { t } = useTranslation();
  const { data: course } = useSWR(['course', courseId], () => api.course(courseId));
  const { data: chapter } = useSWR(['chapter', chapterId], () => api.chapter(chapterId));
  if (!chapter || !course) return <div className="p-8">{t('common.loading')}</div>;
  const cc = colorFor(chapter.color);

  return (
    <div className="p-8" data-testid="chapter-detail-desktop">
      <div className="flex justify-between items-center mb-10">
        <Breadcrumb items={[
          { label: t('nav.content'), to: '/academy/content' },
          { label: course?.community_id || 'Community', to: `/academy/content/${communityId}` },
          { label: course?.name, to: `/academy/content/${communityId}/courses/${courseId}` },
          { label: chapter.name },
        ]}/>
        <div className="flex gap-3">
          <Link to={`/academy/content/lesson/new?chapter=${chapterId}`} className="btn-primary !rounded-xl"><Plus size={16}/> {t('chapter.addLesson')}</Link>
          <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] hover:bg-[var(--accent-teal-soft)]"><Link2 size={16}/> {t('chapter.attachTest')}</button>
        </div>
      </div>

      <FadeIn delay={0.05}>
        <div className="flex items-start gap-6 mb-10">
          <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: cc.soft + '70', color: cc.accent }}>
            <BookOpen size={36}/>
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-2">Chapter: {chapter.name}</h2>
            <p className="text-[var(--ink-muted)] text-lg mb-4">{chapter.description}</p>
            <div className="flex items-center gap-6 text-sm">
              <span className="flex items-center gap-2 text-[var(--ink-muted)] font-medium"><BookOpen size={16} className="text-[var(--brand-sage)]"/> {chapter.lessons.length} {t('chapter.lessons')}</span>
              <span className="flex items-center gap-2 text-[var(--ink-muted)] font-medium"><ClipboardList size={16} className="text-[var(--brand-sage)]"/> {chapter.test ? '1 Test Attached' : 'No Test'}</span>
              <StatusPill status={chapter.status} dot/>
            </div>
          </div>
        </div>
      </FadeIn>

      <div className="flex gap-8">
        <FadeIn delay={0.12} className="flex-1">
          <div className="card-soft overflow-hidden">
            <div className="p-5 border-b border-[var(--outline)]/40">
              <h3 className="font-bold">{t('chapter.lessons')} ({chapter.lessons.length})</h3>
            </div>
            <div className="divide-y divide-[var(--outline)]/30 p-2">
              {chapter.lessons.map((l, idx) => {
                const ts = TYPE_STYLE[l.type] || TYPE_STYLE.Document;
                return (
                  <div key={l.id} className="flex items-center gap-4 p-3 hover:bg-[var(--surface-container-low)]/60 rounded-xl group">
                    <button className="text-[var(--outline-strong)] cursor-grab opacity-50 group-hover:opacity-100"><GripVertical size={16}/></button>
                    <div className="w-12 h-12 bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] font-bold rounded-xl flex items-center justify-center text-lg">{String(idx+1).padStart(2,'0')}</div>
                    <div className={`w-10 h-10 rounded-full ${ts.bg} flex items-center justify-center shrink-0`}>
                      <ts.Icon size={16}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold truncate">{l.name}</h4>
                      <span className={`inline-block mt-0.5 px-2 py-0.5 ${ts.bg} text-xs font-semibold rounded-md`}>{l.type}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)] w-20 shrink-0">
                      {l.duration || '—'}
                    </div>
                    <StatusPill status={l.status} className="w-20 shrink-0 !justify-center"/>
                    <div className="flex items-center gap-2 shrink-0">
                      <button className="btn-outline-soft !py-1.5 !px-3 !text-xs"><Edit size={11}/> {t('common.edit')}</button>
                      <Link to={`/academy/content/lesson/${l.id}`} className="btn-primary !py-1.5 !px-3 !text-xs">{t('common.open')} <ArrowRight size={12}/></Link>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t border-[var(--outline)]/40 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2">
              {t('chapter.reorderHint')}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.18} className="w-80 shrink-0 space-y-6">
          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold">{t('chapter.settings')}</h3>
              <SettingsIcon size={16} className="text-[var(--ink-soft)]"/>
            </div>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0"><Eye size={16}/></div>
                <div>
                  <h4 className="font-bold text-sm mb-1">Unlock Rule</h4>
                  <p className="text-xs text-[var(--ink-muted)] mb-2">Students must complete the previous chapter to unlock this one.</p>
                  <span className="pill pill-success">{t('course.sequentialUnlock')}</span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 py-4 border-y border-[var(--outline)]/30">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] flex items-center justify-center shrink-0"><Globe size={16}/></div>
                  <div>
                    <h4 className="font-bold text-sm">{t('chapter.publishStatus')}</h4>
                    <StatusPill status={chapter.status} className="mt-1"/>
                  </div>
                </div>
                <button className="btn-outline-soft !px-2 !py-1 !text-xs">{t('chapter.change')}</button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[var(--surface-container)] text-[var(--ink-soft)] flex items-center justify-center shrink-0"><Avatar initials="MA" color="green" size={28}/></div>
                  <div>
                    <h4 className="font-bold text-sm">{t('chapter.assignedTeacher')}</h4>
                    <div className="text-xs text-[var(--ink-muted)]">Markaz Admin</div>
                  </div>
                </div>
                <button className="btn-outline-soft !px-2 !py-1 !text-xs">{t('chapter.change')}</button>
              </div>
            </div>
          </div>

          {chapter.test && (
            <div className="card-soft p-6">
              <h3 className="font-bold mb-4">{t('chapter.attachedTest')}</h3>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] rounded-full flex items-center justify-center"><ClipboardList size={16}/></div>
                  <h4 className="font-bold">{chapter.test.name}</h4>
                </div>
                <StatusPill status={chapter.test.status}/>
              </div>
              <div className="flex gap-6 mb-6 text-sm">
                <div>
                  <p className="text-[var(--ink-muted)] text-xs mb-1">{t('chapter.passMark')}</p>
                  <p className="font-bold text-[var(--brand-pink)]">{chapter.test.pass_mark}%</p>
                </div>
                <div>
                  <p className="text-[var(--ink-muted)] text-xs mb-1">{t('chapter.gradingType')}</p>
                  <p className="font-bold">{chapter.test.grading_type === 'Manual' ? t('chapter.manual') : t('chapter.auto')}</p>
                </div>
              </div>
              <Link to={`/academy/tests/builder/${chapter.test.id}`} className="btn-outline-soft w-full !rounded-xl"><Eye size={13}/> {t('chapter.viewEditTest')}</Link>
            </div>
          )}
        </FadeIn>
      </div>
    </div>
  );
}
