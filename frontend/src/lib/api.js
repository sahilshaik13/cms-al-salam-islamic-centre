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
  communityContext: (id) => http.get(`/communities/${id}/context`).then((r) => r.data),
  saveCommunity: (id, payload, action) =>
    http.post(`/communities/${id}/save`, { payload, action }).then((r) => r.data),
  courses: (communityId) =>
    http.get('/courses', { params: { community_id: communityId } }).then((r) => r.data),
  course: (id) => http.get(`/courses/${id}`).then((r) => r.data),
  courseContext: (id, communityId) =>
    http
      .get(`/courses/${id}/context`, { params: { community_id: communityId } })
      .then((r) => r.data),
  saveCourse: (id, communityId, payload, action) =>
    http
      .post(`/courses/${id}/save`, { community_id: communityId, payload, action })
      .then((r) => r.data),
  chapters: (courseId) =>
    http.get('/chapters', { params: { course_id: courseId } }).then((r) => r.data),
  chapter: (id) => http.get(`/chapters/${id}`).then((r) => r.data),
  chapterContext: (id, courseId) =>
    http
      .get(`/chapters/${id}/context`, { params: { course_id: courseId } })
      .then((r) => r.data),
  saveChapter: (id, courseId, payload, action) =>
    http
      .post(`/chapters/${id}/save`, { course_id: courseId, payload, action })
      .then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  students: () => http.get('/students').then((r) => r.data),
  student: (id) => http.get(`/students/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () => http.get('/live-classes').then((r) => r.data),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => r.data),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => r.data),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => r.data),
  tests: () => http.get('/tests').then((r) => r.data),
  test: (id) => http.get(`/tests/${id}`).then((r) => r.data),
  testContext: (id) => http.get(`/tests/${id}/context`).then((r) => r.data),
  gradingPending: () => http.get('/grading/pending').then((r) => r.data),
  gradingStats: () => http.get('/grading/stats').then((r) => r.data),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data),
};

const resilientHttpApi = Object.fromEntries(
  Object.entries(httpApi).map(([key, fn]) => [key, withFallback(fn, mockApi[key], key)])
);

// Grading reads/writes use mock store (session-persisted); backend has no grade-save endpoint yet.
const gradingApi = {
  gradingPending: mockApi.gradingPending,
  gradingStats: mockApi.gradingStats,
  submission: mockApi.submission,
  saveSubmissionGrade: mockApi.saveSubmissionGrade,
};

const settingsApi = {
  settings: mockApi.settings,
  saveSettings: mockApi.saveSettings,
};

// HTTP endpoints override mock; mock fills in editor/save helpers not on the backend yet.
export const api = USE_MOCK
  ? mockApi
  : { ...mockApi, ...resilientHttpApi, ...gradingApi, ...settingsApi };
export const isMockApi = USE_MOCK;
