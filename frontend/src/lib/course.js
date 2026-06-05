const publicUrl = process.env.PUBLIC_URL;

const COURSE_ILLUSTRATIONS = {
  'co-seerah': 'Seerah of the Prophet.svg',
  'co-aqeedah': 'Aqeedah Fundamentals.svg',
  'co-duas': 'Daily Duas.svg',
  'co-fiqh': 'Fiqh of Worship.svg',
};

export function localizedCourseName(course, language = 'en') {
  if (language === 'ar' && course?.name_ar) return course.name_ar;
  return course?.name || '';
}

export function matchesCourseSearch(course, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    (course.name || '').toLowerCase().includes(q) ||
    (course.name_ar || '').includes(query.trim())
  );
}

export function courseIllustrationSrc(course) {
  const file = course?.illustration || (course?.id && COURSE_ILLUSTRATIONS[course.id]);
  if (!file) return null;
  return `${publicUrl}/${encodeURIComponent(file)}`;
}
