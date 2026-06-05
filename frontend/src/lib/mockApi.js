import seedData from '@/data/seed.json';
import {
  getLessonDraft,
  getTestDraft,
  lessonStorageKey,
  mergeDraft,
  setLessonDraft,
  setTestDraft,
} from '@/lib/editorSession';

const delay = (ms = 80) => new Promise((r) => setTimeout(r, ms));

const store = {
  communities: [...seedData.COMMUNITIES_SEED],
  courses: [...seedData.COURSES_SEED],
  chapters: [...seedData.CHAPTERS_SEED],
  lessons: [...seedData.LESSONS_SEED],
  students: [...seedData.STUDENTS_SEED],
  teachers: [...seedData.TEACHERS_SEED],
  invites: [...seedData.INVITES_SEED],
  live_classes: [...seedData.LIVE_CLASSES_SEED],
  tests: [...seedData.TESTS_SEED],
  submissions: [...seedData.SUBMISSIONS_SEED],
  media: [...seedData.MEDIA_SEED],
  overview: { ...seedData.OVERVIEW_STATS },
  settings: { ...seedData.SETTINGS_SEED },
  test_questions: { ...seedData.TEST_QUESTIONS },
};

const byId = (list, id) => list.find((item) => item.id === id);

function mergeLessonRecord(lesson) {
  if (!lesson) return lesson;
  return mergeDraft(lesson, getLessonDraft(lesson.id));
}

function mergeTestRecord(test, questions) {
  const base = { ...test, questions: questions || store.test_questions[test.id] || [] };
  const draft = getTestDraft(test.id);
  if (!draft?.data) return base;
  const merged = mergeDraft(base, draft);
  if (draft.data.questions) merged.questions = draft.data.questions;
  return merged;
}

function chapterForTest(testId) {
  return store.chapters.find((ch) => ch.test_id === testId) || null;
}

function enrichCourses(courses) {
  return courses.map((c) => {
    const next = { ...c };
    if (c.teacher_id) next.teacher = byId(store.teachers, c.teacher_id);
    return next;
  });
}

export const mockApi = {
  communities: async () => {
    await delay();
    return store.communities;
  },
  community: async (id) => {
    await delay();
    const doc = byId(store.communities, id);
    if (!doc) throw new Error('Community not found');
    const courses = enrichCourses(store.courses.filter((c) => c.community_id === id));
    const teacherIds = [...new Set(courses.map((c) => c.teacher_id).filter(Boolean))];
    const teachers = store.teachers.filter((t) => teacherIds.includes(t.id));
    return { ...doc, courses, teachers };
  },
  courses: async (communityId) => {
    await delay();
    const list = communityId
      ? store.courses.filter((c) => c.community_id === communityId)
      : store.courses;
    return enrichCourses(list);
  },
  course: async (id) => {
    await delay();
    const doc = byId(store.courses, id);
    if (!doc) throw new Error('Course not found');
    const chapters = store.chapters
      .filter((ch) => ch.course_id === id)
      .sort((a, b) => a.order - b.order);
    const next = { ...doc };
    if (doc.teacher_id) next.teacher = byId(store.teachers, doc.teacher_id);
    return { ...next, chapters };
  },
  chapters: async (courseId) => {
    await delay();
    const list = courseId
      ? store.chapters.filter((ch) => ch.course_id === courseId)
      : store.chapters;
    return list.sort((a, b) => a.order - b.order);
  },
  chapter: async (id) => {
    await delay();
    const doc = byId(store.chapters, id);
    if (!doc) throw new Error('Chapter not found');
    const lessons = store.lessons
      .filter((l) => l.chapter_id === id)
      .sort((a, b) => a.order - b.order);
    const test = doc.test_id ? byId(store.tests, doc.test_id) : null;
    return { ...doc, lessons, test };
  },
  lessons: async (chapterId) => {
    await delay();
    const list = chapterId
      ? store.lessons.filter((l) => l.chapter_id === chapterId)
      : store.lessons;
    return list.sort((a, b) => a.order - b.order);
  },
  lesson: async (id) => {
    await delay();
    const doc = byId(store.lessons, id);
    if (!doc) throw new Error('Lesson not found');
    return mergeLessonRecord(doc);
  },
  lessonContext: async (id, chapterId) => {
    await delay();
    let lesson;
    let chapter;
    let course;

    if (id === 'new') {
      if (!chapterId) throw new Error('Chapter is required for a new lesson');
      chapter = byId(store.chapters, chapterId);
      if (!chapter) throw new Error('Chapter not found');
      course = byId(store.courses, chapter.course_id);
      const key = lessonStorageKey('new', chapterId);
      const draft = getLessonDraft(key);
      lesson = draft?.data || {
        id: 'new',
        chapter_id: chapterId,
        name: '',
        type: 'Video',
        status: 'Draft',
        youtube: '',
        description: '',
        test_id: chapter.test_id || null,
      };
    } else {
      const base = byId(store.lessons, id);
      if (!base) throw new Error('Lesson not found');
      lesson = mergeLessonRecord(base);
      chapter = byId(store.chapters, lesson.chapter_id);
      course = chapter ? byId(store.courses, chapter.course_id) : null;
    }

    const testId = lesson.test_id || chapter?.test_id;
    const test = testId ? byId(store.tests, testId) : null;
    return { lesson, chapter, course, test };
  },
  saveLesson: async (id, chapterId, payload, action) => {
    await delay();
    const key = lessonStorageKey(id, chapterId);
    const status = action === 'publish' ? 'Published' : 'Draft';
    const data = {
      ...payload,
      name: payload.name?.trim(),
      status,
      updated_at: new Date().toISOString(),
    };

    setLessonDraft(key, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });

    if (id !== 'new') {
      const idx = store.lessons.findIndex((l) => l.id === id);
      if (idx >= 0) {
        store.lessons[idx] = { ...store.lessons[idx], ...data };
      }
      return { id, lesson: mergeLessonRecord(store.lessons[idx]) };
    }

    const resolvedChapterId = chapterId || payload.chapter_id;
    const chapterLessons = store.lessons.filter((l) => l.chapter_id === resolvedChapterId);
    const newId = `l-${Date.now()}`;
    const newLesson = {
      id: newId,
      chapter_id: resolvedChapterId,
      order: chapterLessons.length + 1,
      duration: null,
      ...data,
    };
    store.lessons.push(newLesson);
    setLessonDraft(newId, {
      savedAt: new Date().toISOString(),
      action,
      data: newLesson,
    });
    return { id: newId, lesson: newLesson };
  },
  students: async () => {
    await delay();
    return store.students.map((s) => {
      const next = { ...s };
      if (s.community_id) next.community = byId(store.communities, s.community_id);
      if (s.course_id) next.course = byId(store.courses, s.course_id);
      return next;
    });
  },
  student: async (id) => {
    await delay();
    const doc = byId(store.students, id);
    if (!doc) throw new Error('Student not found');
    return doc;
  },
  teachers: async () => {
    await delay();
    return store.teachers;
  },
  teacher: async (id) => {
    await delay();
    const doc = byId(store.teachers, id);
    if (!doc) throw new Error('Teacher not found');
    return doc;
  },
  studentInvites: async () => {
    await delay();
    return store.invites
      .filter((i) => i.type === 'student')
      .map((inv) => {
        const next = { ...inv };
        if (inv.community_id) next.community = byId(store.communities, inv.community_id);
        if (inv.course_id) next.course = byId(store.courses, inv.course_id);
        return next;
      });
  },
  teacherInvites: async () => {
    await delay();
    return store.invites
      .filter((i) => i.type === 'teacher')
      .map((inv) => {
        const next = { ...inv };
        if (inv.community_id) next.community = byId(store.communities, inv.community_id);
        if (inv.course_id) next.course = byId(store.courses, inv.course_id);
        return next;
      });
  },
  liveClasses: async () => {
    await delay();
    return store.live_classes.map((lc) => {
      const next = { ...lc };
      if (lc.teacher_id) next.teacher = byId(store.teachers, lc.teacher_id);
      if (lc.community_id) next.community = byId(store.communities, lc.community_id);
      if (lc.course_id) next.course = byId(store.courses, lc.course_id);
      if (lc.chapter_id) next.chapter = byId(store.chapters, lc.chapter_id);
      return next;
    });
  },
  liveClass: async (id) => {
    await delay();
    const doc = byId(store.live_classes, id);
    if (!doc) throw new Error('Class not found');
    const next = { ...doc };
    if (doc.teacher_id) next.teacher = byId(store.teachers, doc.teacher_id);
    if (doc.community_id) next.community = byId(store.communities, doc.community_id);
    if (doc.course_id) next.course = byId(store.courses, doc.course_id);
    if (doc.chapter_id) next.chapter = byId(store.chapters, doc.chapter_id);
    return next;
  },
  tests: async () => {
    await delay();
    return store.tests;
  },
  test: async (id) => {
    await delay();
    const doc = byId(store.tests, id);
    if (!doc) throw new Error('Test not found');
    return mergeTestRecord(doc);
  },
  testContext: async (id) => {
    await delay();
    const doc = byId(store.tests, id);
    if (!doc) throw new Error('Test not found');
    const test = mergeTestRecord(doc);
    const chapter = chapterForTest(id);
    const course = chapter ? byId(store.courses, chapter.course_id) : null;
    return { test, chapter, course };
  },
  saveTest: async (id, payload, action) => {
    await delay();
    const status = action === 'publish' ? 'Published' : 'Draft';
    const data = {
      ...payload,
      name: payload.name?.trim(),
      status,
      questions_count: payload.questions?.length ?? 0,
      updated_at: new Date().toISOString(),
    };

    setTestDraft(id, {
      savedAt: new Date().toISOString(),
      action,
      data,
    });

    const idx = store.tests.findIndex((t) => t.id === id);
    if (idx >= 0) {
      store.tests[idx] = {
        ...store.tests[idx],
        name: data.name,
        description: data.description,
        grading_type: data.grading_type,
        pass_mark: data.pass_mark,
        retakes: data.retakes,
        teacher_comments: data.teacher_comments,
        status: data.status,
        questions_count: data.questions_count,
      };
    }
    if (data.questions) {
      store.test_questions[id] = data.questions;
    }

    const doc = byId(store.tests, id);
    return { id, test: mergeTestRecord(doc) };
  },
  gradingPending: async () => {
    await delay();
    return store.submissions.map((sub) => {
      const next = { ...sub };
      if (sub.student_id) next.student = byId(store.students, sub.student_id);
      if (sub.test_id) next.test = byId(store.tests, sub.test_id);
      return next;
    });
  },
  submission: async (id) => {
    await delay();
    const doc = byId(store.submissions, id);
    if (!doc) throw new Error('Submission not found');
    const next = { ...doc };
    if (doc.student_id) next.student = byId(store.students, doc.student_id);
    if (doc.test_id) {
      const test = byId(store.tests, doc.test_id);
      const questions = store.test_questions[doc.test_id] || [];
      next.test = test ? { ...test, questions } : null;
    }
    return next;
  },
  overviewStats: async () => {
    await delay();
    return store.overview;
  },
  settings: async () => {
    await delay();
    return store.settings;
  },
  media: async () => {
    await delay();
    return store.media;
  },
};
