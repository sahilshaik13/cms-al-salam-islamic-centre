import axios from 'axios';
import { mockApi } from '@/lib/mockApi';

// Production (Vercel): calls FastAPI at /_/backend/api — no database, seed data only.
// Local dev: mock by default; set REACT_APP_BACKEND_URL=http://localhost:8000 to use backend.
const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL ||
  (process.env.NODE_ENV === 'production' ? '/_/backend' : '');
const USE_MOCK = !BACKEND_URL;

export const API = BACKEND_URL ? `${BACKEND_URL}/api` : '/api';

export const http = axios.create({
  baseURL: API,
  timeout: 15000,
});

function withFallback(httpFn, mockFn, label) {
  return async (...args) => {
    try {
      return await httpFn(...args);
    } catch (err) {
      console.warn(`[api] ${label} failed, using mock data:`, err?.message || err);
      return mockFn(...args);
    }
  };
}

const httpApi = {
  communities: () => http.get('/communities').then((r) => r.data),
  community: (id) => http.get(`/communities/${id}`).then((r) => r.data),
  courses: (communityId) =>
    http.get('/courses', { params: { community_id: communityId } }).then((r) => r.data),
  course: (id) => http.get(`/courses/${id}`).then((r) => r.data),
  chapters: (courseId) =>
    http.get('/chapters', { params: { course_id: courseId } }).then((r) => r.data),
  chapter: (id) => http.get(`/chapters/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  students: () => http.get('/students').then((r) => r.data),
  student: (id) => http.get(`/students/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data),
  liveClasses: () => http.get('/live-classes').then((r) => r.data),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => r.data),
  tests: () => http.get('/tests').then((r) => r.data),
  test: (id) => http.get(`/tests/${id}`).then((r) => r.data),
  gradingPending: () => http.get('/grading/pending').then((r) => r.data),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data),
};

const resilientHttpApi = Object.fromEntries(
  Object.entries(httpApi).map(([key, fn]) => [key, withFallback(fn, mockApi[key], key)])
);

export const api = USE_MOCK ? mockApi : resilientHttpApi;
export const isMockApi = USE_MOCK;
