import CourseBrowser from '@/components/ui/CourseBrowser';

interface Module {
  id: number;
  name: string;
  semesterLevel: number;
  section: string;
  academicSemester: string;
  department: string;
  course: {
    code: string;
    name: string;
  } | null;
}

interface TeacherDashboardClientProps {
  modules: Module[];
}

export default function TeacherDashboardClient({ modules }: TeacherDashboardClientProps) {
  return (
    <CourseBrowser faculty courses={modules.map(module => ({
      id: module.id,
      name: module.course?.name || module.name,
      courseId: module.course?.code || `MOD-${module.id}`,
      department: module.department,
      semester: module.academicSemester,
      semesterLevel: module.semesterLevel,
      section: module.section,
    }))} />
  );
}
