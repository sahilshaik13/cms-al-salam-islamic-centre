import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';

const defaultSettings = {
  grading_type: 'Auto-graded',
  pass_mark: 70,
  retakes: 2,
  teacher_comments: true,
  status: 'Draft',
};

export function useTestBuilder(testId) {
  const initialized = useRef(false);
  const navigate = useNavigate();
  const swrKey = useMemo(() => ['testContext', testId], [testId]);

  const { data: context, isLoading, error } = useSWR(
    testId && testId !== 'new' ? swrKey : null,
    () => api.testContext(testId)
  );

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [questions, setQuestions] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    initialized.current = false;
    setTitle('');
    setDesc('');
    setQuestions([]);
    setSettings(defaultSettings);
    setFeedback(null);
  }, [testId]);

  useEffect(() => {
    if (!context?.test || initialized.current) return;
    initialized.current = true;
    const test = context.test;
    setTitle(test.name || '');
    setDesc(test.description || '');
    setQuestions(test.questions?.length ? test.questions : []);
    setSettings({
      grading_type: test.grading_type || defaultSettings.grading_type,
      pass_mark: test.pass_mark ?? defaultSettings.pass_mark,
      retakes: test.retakes ?? defaultSettings.retakes,
      teacher_comments: test.teacher_comments ?? defaultSettings.teacher_comments,
      status: test.status || defaultSettings.status,
    });
  }, [context]);

  const patchSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const buildPayload = useCallback(
    () => ({
      name: title,
      description: desc,
      questions,
      grading_type: settings.grading_type,
      pass_mark: settings.pass_mark,
      retakes: settings.retakes,
      teacher_comments: settings.teacher_comments,
      status: settings.status,
    }),
    [desc, questions, settings, title]
  );

  const save = useCallback(
    async (action) => {
      if (!title.trim()) return;
      setSaving(true);
      setFeedback(null);
      try {
        const payload = buildPayload();
        await api.saveTest(testId, payload, action);
        if (action === 'publish') {
          setSettings((prev) => ({ ...prev, status: 'Published' }));
        } else if (action === 'draft') {
          setSettings((prev) => ({ ...prev, status: 'Draft' }));
        }
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [buildPayload, navigate, swrKey, testId, title]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);

  const updateQ = useCallback(
    (id, patch) => setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q))),
    []
  );

  const addQ = useCallback(
    () =>
      setQuestions((qs) => [
        ...qs,
        {
          id: `q${Date.now()}`,
          type: 'Multiple Choice',
          text: '',
          points: 1,
          required: true,
          options: [
            { id: 'a', text: '' },
            { id: 'b', text: '' },
          ],
        },
      ]),
    []
  );

  const delQ = useCallback((id) => setQuestions((qs) => qs.filter((q) => q.id !== id)), []);

  return {
    context,
    title,
    setTitle,
    desc,
    setDesc,
    questions,
    setQuestions,
    settings,
    patchSettings,
    updateQ,
    addQ,
    delQ,
    saveDraft,
    publish,
    saving,
    feedback,
    isLoading,
    error,
  };
}
