import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];
const COLOR_OPTIONS = ['green', 'pink', 'blue', 'orange'];

function courseToForm(course) {
  return {
    name: course.name || '',
    description: course.description || '',
    status: course.status || 'Draft',
    teacher_id: course.teacher_id ?? null,
    pass_mark: course.pass_mark ?? 70,
    color: course.color || 'green',
    chapter_order: (course.chapters || []).map((ch) => ch.id),
  };
}

export function useCourseEditor(courseId) {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['courseContext', courseId, communityId],
    [courseId, communityId]
  );

  const { data: context, isLoading, error } = useSWR(
    courseId && courseId !== 'new' ? swrKey : null,
    () => api.courseContext(courseId, communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    teacher_id: null,
    pass_mark: 70,
    color: 'green',
    chapter_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(() => isFormDirty(form, savedForm), [form, savedForm]);

  useEffect(() => {
    if (courseId === 'new' && communityId) {
      navigate(`/academy/communities/${communityId}/courses/new/builder`, { replace: true });
    }
  }, [courseId, communityId, navigate]);

  useEffect(() => {
    snapshotReady.current = false;
    setForm({
      name: '',
      description: '',
      status: 'Draft',
      teacher_id: null,
      pass_mark: 70,
      color: 'green',
      chapter_order: [],
    });
    setSavedForm(null);
    setFeedback(null);
  }, [courseId, communityId]);

  useEffect(() => {
    if (!context?.course || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = courseToForm(context.course);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action) => {
      if (!form.name.trim() || !courseId || courseId === 'new' || !isFormDirty(form, savedForm)) {
        return;
      }
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveCourse(courseId, communityId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        setForm(nextForm);
        setSavedForm(nextForm);
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        await mutate(['course', courseId]);
        if (communityId) {
          await mutate(['courses', communityId]);
        }
        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [communityId, courseId, form, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);

  return {
    context,
    form,
    patchForm,
    saveDraft,
    publish,
    saving,
    feedback,
    isLoading,
    error: courseId === 'new' ? null : error,
    isDirty,
    statusOptions: STATUS_OPTIONS,
    colorOptions: COLOR_OPTIONS,
    courseId,
    communityId,
  };
}
