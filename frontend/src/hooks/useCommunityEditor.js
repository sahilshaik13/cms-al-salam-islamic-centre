import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';

const LANGUAGE_OPTIONS = ['English', 'Hindi / Urdu', 'Arabic'];
const GENDER_OPTIONS = ['Mixed', 'Women Only', 'Men Only'];
const COLOR_OPTIONS = ['green', 'pink', 'blue', 'orange'];

function communityToForm(community) {
  return {
    name: community.name || '',
    description: community.description || '',
    language: community.language || 'English',
    gender: community.gender || 'Mixed',
    color: community.color || 'green',
    approval_required: !!community.approval_required,
    invite_link: community.invite_link || '',
    course_order: (community.courses || []).map((c) => c.id),
  };
}

export function useCommunityEditor(communityId) {
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const swrKey = useMemo(() => ['communityContext', communityId], [communityId]);

  const { data: context, isLoading, error } = useSWR(
    communityId && communityId !== 'new' ? swrKey : null,
    () => api.communityContext(communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    language: 'English',
    gender: 'Mixed',
    color: 'green',
    approval_required: false,
    invite_link: '',
    course_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(() => isFormDirty(form, savedForm), [form, savedForm]);

  useEffect(() => {
    if (communityId === 'new') {
      navigate('/academy/communities/new/builder', { replace: true });
    }
  }, [communityId, navigate]);

  useEffect(() => {
    snapshotReady.current = false;
    setForm({
      name: '',
      description: '',
      language: 'English',
      gender: 'Mixed',
      color: 'green',
      approval_required: false,
      invite_link: '',
      course_order: [],
    });
    setSavedForm(null);
    setFeedback(null);
  }, [communityId]);

  useEffect(() => {
    if (!context?.community || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = communityToForm(context.community);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action) => {
      if (!form.name.trim() || !communityId || communityId === 'new' || !isFormDirty(form, savedForm)) {
        return;
      }
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveCommunity(communityId, form, action);
        setForm(form);
        setSavedForm(form);
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        await mutate(['community', communityId]);
        await mutate(['community-info', communityId]);
        await mutate('communities');
        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [communityId, form, navigate, savedForm, swrKey]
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
    error: communityId === 'new' ? null : error,
    isDirty,
    languageOptions: LANGUAGE_OPTIONS,
    genderOptions: GENDER_OPTIONS,
    colorOptions: COLOR_OPTIONS,
    communityId,
  };
}
