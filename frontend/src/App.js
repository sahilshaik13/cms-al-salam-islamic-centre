import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import '@/App.css';
import '@/i18n';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { AdaptiveShell } from '@/components/shared/AdaptiveShell';
import { SettingsBootstrap } from '@/components/shared/SettingsBootstrap';
import { AuthTransitionLayout } from '@/components/shared/PageTransition';
import LoginPage from '@/pages/Login';
import AppSelector from '@/pages/AppSelector';

import {
  OverviewPage,
  CommunitiesPage,
  CommunityDetailPage,
  CommunityBuilderPage,
  CommunityEditorPage,
  CourseListPage,
  CourseDetailPage,
  CourseBuilderPage,
  CourseEditorPage,
  ChapterDetailPage,
  ChapterBuilderPage,
  ChapterEditorPage,
  LessonEditorPage,
  LessonBuilderPage,
  MediaPickerRoutePage,
} from '@/pages/academy/AcademyScreens';
import PeopleStudentsPage from '@/pages/academy/PeopleStudents';
import PeopleTeachersPage from '@/pages/academy/PeopleTeachers';
import StudentDetailPage from '@/pages/academy/StudentDetail';
import TeacherDetailPage from '@/pages/academy/TeacherDetail';
import { StudentInvitesPage, TeacherInvitesPage } from '@/pages/academy/Invites';
import LiveClassesPage from '@/pages/academy/LiveClasses';
import LiveClassDetailPage from '@/pages/academy/LiveClassDetail';
import TestsListPage from '@/pages/academy/TestsList';
import TestBuilderPage from '@/pages/academy/TestBuilder';
import PendingGradingPage from '@/pages/academy/PendingGrading';
import GradeSubmissionPage from '@/pages/academy/GradeSubmission';
import SettingsPage from '@/pages/academy/Settings';

function LegacyContentRedirect() {
  const location = useLocation();
  const next = location.pathname.replace('/academy/content', '/academy/communities');
  return <Navigate to={`${next}${location.search}${location.hash}`} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsBootstrap />
      <Routes>
        <Route element={<AuthTransitionLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/app-selector"
            element={
              <ProtectedRoute>
                <AppSelector />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route
          path="/academy"
          element={
            <ProtectedRoute>
              <AdaptiveShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="communities" element={<CommunitiesPage />} />
          <Route path="communities/media" element={<MediaPickerRoutePage />} />
          <Route path="communities/lesson/new" element={<LessonBuilderPage />} />
          <Route path="communities/lesson/:lessonId" element={<LessonEditorPage />} />
          <Route path="communities/:communityId/edit" element={<CommunityEditorPage />} />
          <Route path="communities/:communityId/builder" element={<CommunityBuilderPage />} />
          <Route path="communities/:communityId" element={<CommunityDetailPage />} />
          <Route path="communities/:communityId/courses" element={<CourseListPage />} />
          <Route
            path="communities/:communityId/courses/:courseId/edit"
            element={<CourseEditorPage />}
          />
          <Route
            path="communities/:communityId/courses/:courseId/builder"
            element={<CourseBuilderPage />}
          />
          <Route path="communities/:communityId/courses/:courseId" element={<CourseDetailPage />} />
          <Route
            path="communities/:communityId/courses/:courseId/chapters/:chapterId/edit"
            element={<ChapterEditorPage />}
          />
          <Route
            path="communities/:communityId/courses/:courseId/chapters/:chapterId/builder"
            element={<ChapterBuilderPage />}
          />
          <Route
            path="communities/:communityId/courses/:courseId/chapters/:chapterId"
            element={<ChapterDetailPage />}
          />
          <Route path="content/*" element={<LegacyContentRedirect />} />
          <Route path="people" element={<PeopleStudentsPage />} />
          <Route path="people/teachers" element={<PeopleTeachersPage />} />
          <Route path="people/students/:studentId" element={<StudentDetailPage />} />
          <Route path="people/teachers/:teacherId" element={<TeacherDetailPage />} />
          <Route path="people/student-invites" element={<StudentInvitesPage />} />
          <Route path="people/teacher-invites" element={<TeacherInvitesPage />} />
          <Route path="live" element={<LiveClassesPage />} />
          <Route path="live/:classId" element={<LiveClassDetailPage />} />
          <Route path="tests" element={<TestsListPage />} />
          <Route path="tests/pending" element={<PendingGradingPage />} />
          <Route path="tests/pending/:submissionId" element={<GradeSubmissionPage />} />
          <Route path="tests/builder/:testId" element={<TestBuilderPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toaster position="top-center" richColors />
    </BrowserRouter>
  );
}
