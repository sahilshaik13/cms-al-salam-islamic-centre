import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';

const emptyForm = {
  name: '',
  type: 'Video',
  youtube: '',
  description: '',
  status: 'Draft',
  test_id: null,
};

function lessonToForm(lesson, context) {
  return {
    name: lesson.name || '',
    type: lesson.type || 'Video',
    youtube: lesson.youtube || '',
    description: lesson.description || '',
    status: lesson.status || 'Draft',
    test_id: lesson.test_id ?? context?.test?.id ?? null,
  };
}

export function useLessonEditor(lessonId) {
  const [searchParams] = useSearchParams();
  const chapterId = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['lessonContext', lessonId, chapterId],
    [lessonId, chapterId]
  );
  const { data: context, isLoading, error } = useSWR(
    lessonId && lessonId !== 'new' ? swrKey : null,
    () => api.lessonContext(lessonId, chapterId)
  );

  const [form, setForm] = useState(emptyForm);
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(
    () => isFormDirty(form, savedForm),
    [form, savedForm]
  );

  useEffect(() => {
    snapshotReady.current = false;
    setForm(emptyForm);
    setSavedForm(null);
    setFeedback(null);
  }, [lessonId, chapterId]);

  useEffect(() => {
    if (!context?.lesson || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = lessonToForm(context.lesson, context);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action) => {
      if (!form.name.trim() || !isFormDirty(form, savedForm)) return;
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveLesson(lessonId, chapterId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        setForm(nextForm);
        setSavedForm(nextForm);
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [chapterId, form, lessonId, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);

  return {
    context,
    form,
    patchForm,
    setForm,
    saveDraft,
    publish,
    saving,
    feedback,
    isLoading,
    error,
    chapterId,
    isDirty,
  };
}
