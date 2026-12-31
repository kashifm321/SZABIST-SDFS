import CourseBrowser, { type CourseItem } from '@/components/ui/CourseBrowser';

export default function StudentDashboardClient({ courses }: { courses: CourseItem[] }) {
  return <CourseBrowser courses={courses} />;
}
