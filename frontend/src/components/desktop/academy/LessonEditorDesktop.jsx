import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import LessonFormDesktop from '@/components/shared/academy/LessonFormDesktop';
import { localizedCourseName } from '@/lib/course';
import { localizedName } from '@/lib/content';
import { useLessonEditor } from '@/hooks/useLessonEditor';

export default function LessonEditorDesktop() {
  const { lessonId } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    saveDraft,
    publish,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
  } = useLessonEditor(lessonId);

  const course = context?.course;
  const chapter = context?.chapter;

  const courseName = localizedCourseName(course, i18n.language);
  const chapterName = localizedName(chapter, i18n.language);
  const chapterLink = chapter
    ? `/academy/communities/${course?.community_id}/courses/${course?.id}/chapters/${chapter.id}`
    : '#';
  const courseLink = course
    ? `/academy/communities/${course.community_id}/courses/${course.id}`
    : '#';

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
      <div className="p-8 max-w-7xl mx-auto">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto" data-testid="lesson-editor-desktop">
      <div className="flex items-start justify-between mb-8">
        <div>
          <Breadcrumb
            items={[
              { label: t('nav.communities'), to: '/academy/communities' },
              { label: courseName || t('common.loading'), to: courseLink },
              { label: chapterName || t('common.loading'), to: chapterLink },
              { label: localizedName(context?.lesson, i18n.language) || t('lesson.breadcrumbLesson') },
            ]}
          />
          <h2 className="text-3xl font-bold mt-4 mb-1">{t('lesson.editTitle')}</h2>
          <p className="text-[var(--ink-muted)]">{t('lesson.editSubtitle')}</p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn-outline-soft !px-6 !py-2.5"
            disabled={saving || isLoading || !form.name.trim() || !isDirty}
            onClick={saveDraft}
          >
            <Save size={14} /> {t('common.saveDraft')}
          </button>
          <button
            type="button"
            className="btn-wine !px-6 !py-2.5"
            disabled={saving || isLoading || !form.name.trim() || !isDirty}
            onClick={publish}
          >
            <Send size={14} /> {t('common.publish')}
          </button>
        </div>
      </div>

      <LessonFormDesktop
        t={t}
        i18n={i18n}
        form={form}
        patchForm={patchForm}
        isLoading={isLoading}
        context={context}
        courseName={courseName}
        chapterName={chapterName}
        courseLink={courseLink}
        chapterLink={chapterLink}
      />
    </div>
  );
}
