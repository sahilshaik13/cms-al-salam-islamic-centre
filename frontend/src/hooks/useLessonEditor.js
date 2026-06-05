import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';

const emptyForm = {
  name: '',
  type: 'Video',
  youtube: '',
  description: '',
  status: 'Draft',
  test_id: null,
};

export function useLessonEditor(lessonId) {
  const [searchParams] = useSearchParams();
  const chapterId = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const initialized = useRef(false);

  const swrKey = useMemo(
    () => ['lessonContext', lessonId, chapterId],
    [lessonId, chapterId]
  );
  const { data: context, isLoading, error } = useSWR(swrKey, () =>
    api.lessonContext(lessonId, chapterId)
  );

  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    initialized.current = false;
    setForm(emptyForm);
    setFeedback(null);
  }, [lessonId, chapterId]);

  useEffect(() => {
    if (!context?.lesson || initialized.current) return;
    initialized.current = true;
    const lesson = context.lesson;
    setForm({
      name: lesson.name || '',
      type: lesson.type || 'Video',
      youtube: lesson.youtube || '',
      description: lesson.description || '',
      status: lesson.status || 'Draft',
      test_id: lesson.test_id ?? context.test?.id ?? null,
    });
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action) => {
      if (!form.name.trim()) return;
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveLesson(lessonId, chapterId, form, action);
        setFeedback({ action, at: Date.now() });
        patchForm({ status: action === 'publish' ? 'Published' : 'Draft' });
        await mutate(swrKey);
        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [chapterId, form, lessonId, navigate, patchForm, swrKey]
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
  };
}
