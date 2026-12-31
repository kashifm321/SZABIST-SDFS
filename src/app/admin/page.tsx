import FacultyWorkload from './components/FacultyWorkload';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Users, BookOpen, GraduationCap, ArrowUpRight } from 'lucide-react';

export default async function AdminPage() {
  // Fetch real counts from database
  const [totalFaculty, totalStudents, totalCourses] = await Promise.all([
    prisma.user.count({ where: { role: 'TEACHER' } }),
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.course.count(),
  ]);

  const statCards = [
    { label: 'Faculty members', value: totalFaculty, icon: Users, href: '/admin/faculty', color: 'bg-amber-100 text-amber-900' },
    { label: 'Courses', value: totalCourses, icon: BookOpen, href: '/admin/courses/add', color: 'bg-orange-100 text-orange-800' },
    { label: 'Students', value: totalStudents, icon: GraduationCap, href: '/admin/students', color: 'bg-stone-200 text-stone-800' },
  ];

  // Fetch faculty workload for the chart
  const facultyWorkload = await prisma.user.findMany({
    where: { role: 'TEACHER' },
    select: { id: true, name: true, _count: { select: { modules: true } } },
    orderBy: [{ modules: { _count: 'desc' } }, { id: 'asc' }],
  });

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Manage faculty, courses and student enrollment.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, href, color }) => (
          <Link key={label} href={href} className="surface flex gap-3 items-center p-3 sm:px-4 hover:border-amber-400 transition-colors">
            <span className={`p-2 rounded-lg ${color}`}><Icon /></span>
            <div><p className="text-sm text-slate-600">{label}</p><strong className="text-2xl text-zinc-800">{value}</strong></div>
            <ArrowUpRight className="ml-auto text-slate-400 hidden lg:block" size={18} />
          </Link>
        ))}
      </div>
      <FacultyWorkload faculty={facultyWorkload} />
    </div>
  );
}
