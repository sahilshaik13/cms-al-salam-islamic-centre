import React from 'react';
import { Adaptive } from '@/components/shared/Adaptive';
import OverviewDesktop from '@/components/desktop/academy/OverviewDesktop';
import OverviewMobile from '@/components/mobile/academy/OverviewMobile';
import CommunitiesDesktop from '@/components/desktop/academy/CommunitiesDesktop';
import CommunitiesMobile from '@/components/mobile/academy/CommunitiesMobile';
import CommunityDetailDesktop from '@/components/desktop/academy/CommunityDetailDesktop';
import CommunityDetailMobile from '@/components/mobile/academy/CommunityDetailMobile';
import CourseListDesktop from '@/components/desktop/academy/CourseListDesktop';
import CourseListMobile from '@/components/mobile/academy/CourseListMobile';
import CourseDetailDesktop from '@/components/desktop/academy/CourseDetailDesktop';
import CourseDetailMobile from '@/components/mobile/academy/CourseDetailMobile';
import ChapterDetailDesktop from '@/components/desktop/academy/ChapterDetailDesktop';
import ChapterDetailMobile from '@/components/mobile/academy/ChapterDetailMobile';
import LessonEditorDesktop from '@/components/desktop/academy/LessonEditorDesktop';
import LessonEditorMobile from '@/components/mobile/academy/LessonEditorMobile';
import MediaPickerPage from '@/components/desktop/academy/MediaPickerPage';

export const OverviewPage = () => (
  <Adaptive desktop={<OverviewDesktop />} mobile={<OverviewMobile />} />
);

export const CommunitiesPage = () => (
  <Adaptive desktop={<CommunitiesDesktop />} mobile={<CommunitiesMobile />} />
);

export const CommunityDetailPage = () => (
  <Adaptive desktop={<CommunityDetailDesktop />} mobile={<CommunityDetailMobile />} />
);

export const CourseListPage = () => (
  <Adaptive desktop={<CourseListDesktop />} mobile={<CourseListMobile />} />
);

export const CourseDetailPage = () => (
  <Adaptive desktop={<CourseDetailDesktop />} mobile={<CourseDetailMobile />} />
);

export const ChapterDetailPage = () => (
  <Adaptive desktop={<ChapterDetailDesktop />} mobile={<ChapterDetailMobile />} />
);

export const LessonEditorPage = () => (
  <Adaptive desktop={<LessonEditorDesktop />} mobile={<LessonEditorMobile />} />
);

export const MediaPickerRoutePage = () => <MediaPickerPage />;
