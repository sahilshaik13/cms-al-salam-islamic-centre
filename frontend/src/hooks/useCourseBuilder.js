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

export function useCourseBuilder(courseIdProp) {
  const { communityId, courseId: courseIdParam } = useParams();
  const courseId = courseIdProp ?? courseIdParam;
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const isNew = courseId === 'new';
  const swrKey = useMemo(
    () => ['courseContext', courseId, communityId],
    [courseId, communityId]
  );

  const { data: context, isLoading, error } = useSWR(
    courseId && (isNew ? communityId : true) ? swrKey : null,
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

  const chaptersById = useMemo(() => {
    const map = new Map();
    (context?.chapters || []).forEach((ch) => map.set(ch.id, ch));
    return map;
  }, [context?.chapters]);

  const orderedChapters = useMemo(
    () => form.chapter_order.map((id) => chaptersById.get(id)).filter(Boolean),
    [form.chapter_order, chaptersById]
  );

  const communityPath = useMemo(
    () =>
      communityId
        ? `/academy/communities/${communityId}`
        : context?.community?.id
          ? `/academy/communities/${context.community.id}`
          : null,
    [communityId, context?.community?.id]
  );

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

  useEffect(() => {
    if (!context?.chapters?.length || !savedForm || isNew) return;
    setForm((prev) => {
      const known = new Set(prev.chapter_order);
      const added = context.chapters.map((ch) => ch.id).filter((id) => !known.has(id));
      if (!added.length) return prev;
      return { ...prev, chapter_order: [...prev.chapter_order, ...added] };
    });
  }, [context?.chapters, isNew, savedForm]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const moveChapter = useCallback((chapterId, direction) => {
    setForm((prev) => {
      const order = [...prev.chapter_order];
      const idx = order.indexOf(chapterId);
      if (idx < 0) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= order.length) return prev;
      [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
      return { ...prev, chapter_order: order };
    });
  }, []);

  const save = useCallback(
    async (action, options = {}) => {
      const { force = false, returnAfterSave = false } = options;
      if (!form.name.trim() || !courseId) return null;
      if (!force && !isNew && !isFormDirty(form, savedForm)) return courseId;
      if (isNew && !communityId) return null;

      setSaving(true);
      setFeedback(null);
      try {
        const result = await api.saveCourse(courseId, communityId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        setForm(nextForm);
        setSavedForm(nextForm);
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        if (!isNew) {
          await mutate(['course', courseId]);
        }
        if (communityId) {
          await mutate(['courses', communityId]);
          await mutate(['community-info', communityId]);
        }

        const savedId = isNew && result?.id ? result.id : courseId;

        if (returnAfterSave) {
          scheduleReturnAfterSave(navigate);
        }

        return savedId;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [communityId, courseId, form, isNew, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft', { returnAfterSave: true }), [save]);
  const publish = useCallback(() => save('publish', { returnAfterSave: true }), [save]);

  const ensureCourseSaved = useCallback(async () => {
    if (!form.name.trim()) {
      setFeedback({ action: 'error', message: 'name_required' });
      return null;
    }
    if (isNew || isDirty) {
      return save('draft', { force: isNew });
    }
    return courseId;
  }, [courseId, form.name, isDirty, isNew, save]);

  const addChapter = useCallback(async () => {
    const id = await ensureCourseSaved();
    if (!id || !communityId) return;
    navigate(
      `/academy/communities/${communityId}/courses/${id}/chapters/new/builder`,
      { replace: isNew }
    );
  }, [communityId, ensureCourseSaved, isNew, navigate]);

  const missingCourse = !courseId;
  const missingCommunity = isNew && !communityId;

  return {
    context,
    form,
    patchForm,
    moveChapter,
    orderedChapters,
    saveDraft,
    publish,
    addChapter,
    saving,
    feedback,
    isLoading,
    error: missingCourse
      ? new Error('Course is required')
      : missingCommunity
        ? new Error('Community is required')
        : error,
    isDirty,
    isNew,
    statusOptions: STATUS_OPTIONS,
    colorOptions: COLOR_OPTIONS,
    courseId,
    communityId,
    communityPath,
  };
}
