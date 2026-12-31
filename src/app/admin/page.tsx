import { Suspense } from 'react';
import { DataSkeleton, ValueSkeleton } from '@/components/ui/DataSkeleton';
import FacultyWorkload from './components/FacultyWorkload';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Users, BookOpen, GraduationCap, ArrowUpRight } from 'lucide-react';

export default function AdminPage() {
  // Fetch real counts from database
  const [totalFaculty, totalStudents, totalCourses] = [
    prisma.user.count({ where: { role: 'TEACHER' } }),
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.course.count(),
  ];

  const statCards = [
    { label: 'Faculty members', value: totalFaculty, icon: Users, href: '/admin/faculty', color: 'bg-blue-100 text-blue-900' },
    { label: 'Courses', value: totalCourses, icon: BookOpen, href: '/admin/courses/add', color: 'bg-indigo-50 text-indigo-900' },
    { label: 'Students', value: totalStudents, icon: GraduationCap, href: '/admin/students', color: 'bg-sky-50 text-sky-900' },
  ];

  // Fetch faculty workload for the chart
  const facultyWorkload = prisma.user.findMany({
    where: { role: 'TEACHER' },
    select: { id: true, name: true, _count: { select: { modules: true } } },
    orderBy: [{ modules: { _count: 'desc' } }, { id: 'asc' }],
  });

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Manage faculty, courses and student enrollment.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, href, color }) => (
          <Link key={label} href={href} className="surface flex gap-3 items-center p-3 sm:px-4 hover:border-blue-400 transition-colors">
            <span className={`p-2 rounded-lg ${color}`}><Icon /></span>
            <div><p className="text-sm text-slate-600">{label}</p><strong className="text-2xl text-[#071a4a]"><Suspense fallback={<ValueSkeleton />}>{value}</Suspense></strong></div>
            <ArrowUpRight className="ml-auto text-slate-400 hidden lg:block" size={18} />
          </Link>
        ))}
      </div>
      <Suspense fallback={<section className="surface p-5"><h2 className="font-semibold">Faculty workload</h2><DataSkeleton /></section>}>
        <Workload data={facultyWorkload} />
      </Suspense>
    </div>
  );
}

async function Workload({ data }: { data: Promise<React.ComponentProps<typeof FacultyWorkload>["faculty"]> }) {
  return <FacultyWorkload faculty={await data} />;
}
