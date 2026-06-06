import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Save,
  Send,
  Plus,
  GripVertical,
  Edit,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Lock,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { colorFor } from '@/lib/colors';
import { useCommunityBuilder } from '@/hooks/useCommunityBuilder';

export default function CommunityBuilderDesktop() {
  const { communityId: communityIdParam } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    moveCourse,
    orderedCourses,
    saveDraft,
    publish,
    addCourse,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
    isNew,
    languageOptions,
    genderOptions,
    colorOptions,
    communityId,
  } = useCommunityBuilder(communityIdParam);

  const communityDetailLink = isNew
    ? '/academy/communities'
    : `/academy/communities/${communityId}`;
  const communityLabel = isNew
    ? t('community.addCommunityBreadcrumb')
    : localizedCommunityName(context?.community, i18n.language) || form.name || t('common.loading');

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  const saveDisabled = saving || isLoading || !form.name.trim() || !isDirty;
  const addCourseDisabled = saving || isLoading || !form.name.trim();
  const nameRequiredFeedback = feedback?.message === 'name_required';
  const resolvedCommunityId = isNew ? communityId : communityId;

  if (error && !isLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !context && !form.name) {
    return <div className="p-8 max-w-6xl mx-auto">{t('common.loading')}</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto" data-testid="community-builder-desktop">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
        <div>
          <Breadcrumb
            items={[
              { label: t('nav.communities'), to: '/academy/communities' },
              ...(isNew
                ? [{ label: t('community.addCommunityBreadcrumb') }]
                : [
                    { label: communityLabel, to: communityDetailLink },
                    { label: t('community.builderBreadcrumb') },
                  ]),
            ]}
          />
          <h1 className="text-3xl font-bold mt-4 mb-1">
            {isNew ? t('community.addCommunityTitle') : t('community.builderTitle')}
          </h1>
          <p className="text-[var(--ink-muted)]">
            {isNew ? t('community.addCommunitySubtitle') : t('community.builderSubtitle')}
          </p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3 shrink-0 flex-wrap">
          <button type="button" className="btn-outline-soft !px-6 !py-2.5" disabled={saveDisabled} onClick={saveDraft}>
            <Save size={14} /> {t('common.saveDraft')}
          </button>
          <button type="button" className="btn-wine !px-6 !py-2.5" disabled={saveDisabled} onClick={publish}>
            <Send size={14} /> {isNew ? t('community.createCommunity') : t('common.publish')}
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--ink-muted)] mb-6 px-4 py-3 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline)]/30">
        {t('community.contentOptionalHint')}
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] gap-8 items-start">
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.05}>
            <div className="card-soft p-6 space-y-5">
              <h2 className="font-bold text-base">{t('community.details')}</h2>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t('community.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => patchForm({ name: e.target.value })}
                  className="input-field"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('community.descriptionLabel')}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })}
                  className="input-field resize-none h-24"
                  disabled={isLoading}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('community.languageLabel')}</label>
                  <select
                    value={form.language}
                    onChange={(e) => patchForm({ language: e.target.value })}
                    className="input-field text-sm"
                    disabled={isLoading}
                  >
                    {languageOptions.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('community.genderLabel')}</label>
                  <select
                    value={form.gender}
                    onChange={(e) => patchForm({ gender: e.target.value })}
                    className="input-field text-sm"
                    disabled={isLoading}
                  >
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.approval_required}
                  onChange={(e) => patchForm({ approval_required: e.target.checked })}
                  className="mt-0.5"
                  disabled={isLoading}
                />
                <span className="text-sm">{t('community.approval')}</span>
              </label>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="card-soft overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--outline)]/40 bg-white flex items-center justify-between gap-3">
                <h2 className="font-bold text-base">
                  {t('community.coursesIn')} ({orderedCourses.length})
                </h2>
                <button
                  type="button"
                  className="btn-primary !py-1.5 !px-3 !text-xs"
                  disabled={addCourseDisabled}
                  onClick={addCourse}
                >
                  <Plus size={14} /> {t('courses.add')}
                </button>
              </div>
              {nameRequiredFeedback && (
                <p className="px-5 py-3 text-xs text-[var(--brand-pink)] border-b border-[var(--outline)]/40 bg-[var(--brand-pink-tint)]/20">
                  {t('community.nameRequiredForCourse')}
                </p>
              )}
              <div className="divide-y divide-[var(--outline)]/30">
                {orderedCourses.map((c, idx) => {
                  const cc = colorFor(c.color);
                  return (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center gap-3 px-4 py-4 hover:bg-[var(--surface-container-low)]/50 transition-colors group lg:flex-nowrap lg:gap-4"
                    >
                      <GripVertical size={16} className="text-[var(--outline-strong)] opacity-40 shrink-0" />
                      <div
                        className="w-11 h-11 font-bold rounded-xl flex items-center justify-center text-sm shrink-0"
                        style={{ background: `${cc.soft}99`, color: cc.accent }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1 min-w-[10rem]">
                        <h3 className="font-bold text-sm leading-snug">{localizedCourseName(c, i18n.language)}</h3>
                        <p className="text-xs text-[var(--ink-muted)] mt-1 line-clamp-1">{c.description}</p>
                      </div>
                      <StatusPill status={c.status} className="shrink-0" />
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" className="btn-outline-soft !p-1.5 !text-xs" disabled={idx === 0} onClick={() => moveCourse(c.id, 'up')}>
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" className="btn-outline-soft !p-1.5 !text-xs" disabled={idx === orderedCourses.length - 1} onClick={() => moveCourse(c.id, 'down')}>
                          <ArrowDown size={12} />
                        </button>
                      </div>
                      {!isNew && (
                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto sm:ml-auto">
                          <Link
                            to={`/academy/communities/${resolvedCommunityId}/courses/${c.id}/edit`}
                            className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                          >
                            <Edit size={11} /> {t('common.edit')}
                          </Link>
                          <Link
                            to={`/academy/communities/${resolvedCommunityId}/courses/${c.id}`}
                            className="btn-primary !py-1.5 !px-3 !text-xs"
                          >
                            {t('common.open')} <ArrowRight size={12} />
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
                {!orderedCourses.length && (
                  <div className="px-5 py-10 text-center space-y-4">
                    <p className="text-sm text-[var(--ink-muted)]">{t('community.noCoursesYet')}</p>
                    <button type="button" className="btn-primary !py-2 !px-4 !text-xs" disabled={addCourseDisabled} onClick={addCourse}>
                      <Plus size={14} /> {t('courses.add')}
                    </button>
                  </div>
                )}
              </div>
              <div className="px-5 py-4 border-t border-[var(--outline)]/40 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2 bg-[var(--surface-container-low)]/30">
                <Lock size={13} />
                {t('community.reorderHint')}
              </div>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.15} className="min-w-0 space-y-5">
          <div className="card-soft p-5">
            <h3 className="font-bold text-base mb-4">{t('community.colorLabel')}</h3>
            <div className="flex flex-wrap gap-3">
              {colorOptions.map((color) => {
                const cc = colorFor(color);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => patchForm({ color })}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      form.color === color ? 'border-[var(--brand-pink)] scale-110' : 'border-transparent'
                    }`}
                    style={{ background: cc.soft, boxShadow: `inset 0 0 0 2px ${cc.accent}44` }}
                  />
                );
              })}
            </div>
          </div>
          <div className="card-soft p-5">
            <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
              <BookOpen size={14} className="text-[var(--brand-sage)]" />
              {orderedCourses.length} {t('communities.courses')}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
