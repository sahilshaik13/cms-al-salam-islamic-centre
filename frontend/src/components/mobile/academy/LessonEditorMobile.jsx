import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send, Play, Link as LinkIcon, UploadCloud, ChevronLeft } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedName } from '@/lib/content';
import { useLessonEditor } from '@/hooks/useLessonEditor';

export default function LessonEditorMobile() {
  const { lessonId } = useParams();
  const { t, i18n } = useTranslation();
  const { context, form, patchForm, saveDraft, publish, saving, feedback, isLoading, error, isDirty } =
    useLessonEditor(lessonId);

  const course = context?.course;
  const chapter = context?.chapter;
  const chapterLink = chapter
    ? `/academy/communities/${course?.community_id}/courses/${course?.id}/chapters/${chapter.id}`
    : '/academy/communities';

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  if (error) {
    return (
      <div className="px-4 py-6">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  return (
    <div className="pb-6" data-testid="lesson-editor-mobile">
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link
          to={chapterLink}
          className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2"
        >
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{t('lesson.editTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {context?.lesson
            ? localizedName(context.lesson, i18n.language)
            : t('lesson.editSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.1} className="px-4 mt-4 space-y-4">
        <div className="card-soft p-4">
          <div className="aspect-video rounded-xl swatch-pink flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-[var(--brand-pink)] rounded-full flex items-center justify-center text-white">
              <Play size={18} className="ml-1" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.title')}</label>
          <input
            value={form.name}
            onChange={(e) => patchForm({ name: e.target.value })}
            className="input-field text-sm"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.youtube')}</label>
          <div className="relative">
            <LinkIcon
              size={14}
              className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"
            />
            <input
              value={form.youtube}
              onChange={(e) => patchForm({ youtube: e.target.value })}
              className="input-field ltr:pl-9 rtl:pr-9 text-sm"
              disabled={isLoading}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.shortDesc')}</label>
          <textarea
            value={form.description}
            onChange={(e) => patchForm({ description: e.target.value.slice(0, 200) })}
            className="input-field resize-none h-24 text-sm"
            disabled={isLoading}
          />
        </div>
        <div className="border-2 border-dashed border-[var(--outline)] rounded-xl p-4 flex items-center gap-3 bg-[var(--surface-container-low)]/40">
          <UploadCloud size={20} className="text-[var(--brand-pink)]" />
          <div className="text-xs">{t('lesson.dragDrop')}</div>
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button
          type="button"
          className="btn-outline-soft flex-1 !py-3"
          disabled={saving || isLoading || !form.name.trim() || !isDirty}
          onClick={saveDraft}
        >
          <Save size={14} /> {t('common.saveDraft')}
        </button>
        <button
          type="button"
          className="btn-wine flex-1 !py-3"
          disabled={saving || isLoading || !form.name.trim() || !isDirty}
          onClick={publish}
        >
          <Send size={14} /> {t('common.publish')}
        </button>
      </div>
    </div>
  );
}
