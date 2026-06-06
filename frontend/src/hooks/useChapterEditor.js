import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function chapterToForm(chapter) {
  return {
    name: chapter.name || '',
    description: chapter.description || '',
    status: chapter.status || 'Draft',
    test_id: chapter.test_id ?? null,
    lesson_order: (chapter.lessons || []).map((l) => l.id),
  };
}

export function useChapterEditor(chapterId) {
  const { courseId, communityId } = useParams();
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['chapterContext', chapterId, courseId],
    [chapterId, courseId]
  );

  const { data: context, isLoading, error } = useSWR(
    chapterId && chapterId !== 'new' ? swrKey : null,
    () => api.chapterContext(chapterId, courseId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    test_id: null,
    lesson_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(() => isFormDirty(form, savedForm), [form, savedForm]);

  const attachedTest = useMemo(() => {
    if (!form.test_id) return null;
    return (
      context?.availableTests?.find((t) => t.id === form.test_id) ||
      (context?.test?.id === form.test_id ? context.test : null)
    );
  }, [context?.availableTests, context?.test, form.test_id]);

  useEffect(() => {
    if (chapterId === 'new' && communityId && courseId) {
      navigate(
        `/academy/communities/${communityId}/courses/${courseId}/chapters/new/builder`,
        { replace: true }
      );
    }
  }, [chapterId, communityId, courseId, navigate]);

  useEffect(() => {
    snapshotReady.current = false;
    setForm({
      name: '',
      description: '',
      status: 'Draft',
      test_id: null,
      lesson_order: [],
    });
    setSavedForm(null);
    setFeedback(null);
  }, [chapterId, courseId]);

  useEffect(() => {
    if (!context?.chapter || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = chapterToForm(context.chapter);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action) => {
      if (!form.name.trim() || !chapterId || chapterId === 'new' || !isFormDirty(form, savedForm)) {
        return;
      }
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveChapter(chapterId, courseId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        setForm(nextForm);
        setSavedForm(nextForm);
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        await mutate(['chapter', chapterId]);
        if (context?.course?.id || courseId) {
          await mutate(['course', context?.course?.id || courseId]);
        }
        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [chapterId, context?.course?.id, courseId, form, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);

  return {
    context,
    form,
    patchForm,
    attachedTest,
    saveDraft,
    publish,
    saving,
    feedback,
    isLoading,
    error: chapterId === 'new' ? null : error,
    isDirty,
    statusOptions: STATUS_OPTIONS,
    chapterId,
    courseId,
  };
}
