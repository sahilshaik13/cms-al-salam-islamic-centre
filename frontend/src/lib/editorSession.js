const STORAGE_KEY = 'cms_editor_session_v1';

function readStore() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { lessons: {}, tests: {} };
  } catch {
    return { lessons: {}, tests: {} };
  }
}

function writeStore(next) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function lessonStorageKey(lessonId, chapterId) {
  return lessonId === 'new' ? `new:${chapterId || 'unknown'}` : lessonId;
}

export function getLessonDraft(key) {
  return readStore().lessons[key] || null;
}

export function setLessonDraft(key, draft) {
  const store = readStore();
  store.lessons[key] = draft;
  writeStore(store);
}

export function getTestDraft(testId) {
  return readStore().tests[testId] || null;
}

export function setTestDraft(testId, draft) {
  const store = readStore();
  store.tests[testId] = draft;
  writeStore(store);
}

export function mergeDraft(base, draft) {
  if (!draft?.data) return base;
  return { ...base, ...draft.data };
}
