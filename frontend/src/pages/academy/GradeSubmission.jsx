import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { Avatar, StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { localizedName } from '@/lib/content';

export default function GradeSubmissionPage() {
  const { submissionId } = useParams();
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const { data: sub } = useSWR(['submission', submissionId], () => api.submission(submissionId));
  const [comment, setComment] = useState('');

  if (!sub) return <div className="p-4">{t('common.loading')}</div>;

  const answers = sub.answers || [];
  const passed = (sub.percentage ?? 0) >= (sub.test?.pass_mark ?? 70);

  return (
    <div className={isMobile ? 'px-4 py-5 pb-24' : 'p-8'} data-testid="grade-submission">
      <Link
        to="/academy/tests/pending"
        className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-4"
      >
        <ChevronLeft size={14} /> {t('grading.backToQueue')}
      </Link>

      <FadeIn>
        <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          <div className={isMobile ? '' : 'col-span-2 space-y-4'}>
            <div className="card-soft p-5">
              <div className="flex items-center gap-3 mb-4">
                <Avatar initials={sub.student?.initials} color={sub.student?.avatar_color} size={48} />
                <div>
                  <h1 className="font-bold text-lg">{sub.student?.name}</h1>
                  <p className="text-sm text-[var(--ink-muted)]">{localizedName(sub.test, i18n.language)}</p>
                  <p className="text-xs text-[var(--ink-soft)]">{sub.attached_text}</p>
                </div>
                <StatusPill status={sub.status} className="ms-auto" />
              </div>
              <h2 className="font-semibold mb-3">{t('grading.studentAnswers')}</h2>
              <div className="space-y-4">
                {answers.length ? (
                  answers.map((a, idx) => (
                    <div key={a.question_id || idx} className="rounded-xl border border-[var(--outline)]/40 p-4">
                      <p className="text-xs font-bold uppercase text-[var(--ink-soft)] mb-2">
                        {t('grading.studentAnswer')}
                      </p>
                      <p className="text-sm mb-2">{a.student_answer}</p>
                      <div className="flex justify-between text-xs text-[var(--ink-muted)]">
                        <span>
                          {t('grading.awardMarks', { n: a.max })}: {a.awarded}/{a.max}
                        </span>
                        <span>{a.result}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[var(--ink-muted)]">{t('grading.pendingManual')}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="card-soft p-5">
              <h3 className="font-bold mb-3">{t('grading.summary')}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>{t('grading.totalMarks')}</span>
                  <span className="font-semibold">
                    {sub.total ?? '—'}/{sub.max_total ?? '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t('grading.percentage')}</span>
                  <span className="font-semibold">{sub.percentage != null ? `${sub.percentage}%` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('grading.passFail')}</span>
                  <span className={`font-semibold ${passed ? 'text-[var(--brand-sage)]' : 'text-[var(--brand-pink)]'}`}>
                    {passed ? t('grading.pass') : t('grading.fail')}
                  </span>
                </div>
              </div>
            </div>

            <div className="card-soft p-5">
              <label className="block text-sm font-semibold mb-2">{t('grading.teacherComment')}</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input-field min-h-[100px] text-sm"
                placeholder={t('grading.visibleToStudent')}
              />
              {sub.retakes_remaining != null && (
                <p className="text-xs text-[var(--ink-muted)] mt-2">
                  {t('grading.retakesRemaining', { n: sub.retakes_remaining })}
                </p>
              )}
              <button type="button" className="btn-primary w-full mt-4">
                <Save size={14} /> {t('grading.saveGrade')}
              </button>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
