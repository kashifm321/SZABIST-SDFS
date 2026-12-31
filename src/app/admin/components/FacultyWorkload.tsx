'use client';

import Link from 'next/link';
import { Users } from 'lucide-react';
import { usePagination } from '@/components/ui/usePagination';

type Member = { id: number; name: string; _count: { modules: number } };

export default function FacultyWorkload({ faculty }: { faculty: Member[] }) {
  const page = usePagination(faculty, null);
  const maxCourses = Math.max(faculty[0]?._count.modules ?? 0, 1);

  return (
      <section className="surface p-4 sm:p-5">
        <h2 className="text-base font-semibold text-zinc-800">Faculty workload</h2>
        <p className="text-sm text-slate-600 mt-1 mb-4">Faculty ranked by number of assigned classes.</p>
        {faculty.length === 0 ? (
          <div className="rounded-lg bg-stone-50 text-center p-6">
            <Users className="mx-auto text-amber-700 mb-3" />
            <p className="text-sm text-slate-600">No faculty members yet.</p>
            <Link href="/admin/faculty" className="inline-block mt-3 text-sm font-semibold text-amber-900 hover:underline">Manage faculty &rarr;</Link>
          </div>
        ) : page.items.map(({ id, name, _count }) => (
          <div key={id} className="grid grid-cols-[minmax(0,1fr)_2fr_2rem] items-center gap-4 py-2 text-sm">
            <span className="break-words font-medium">{name}</span>
            <div className="bg-slate-100 h-2.5 rounded-full">
              <div className="bg-amber-500 rounded-full h-full" style={{ width: `${100 * _count.modules / maxCourses}%` }} />
            </div>
            <strong className="text-right tabular-nums">{_count.modules}</strong>
          </div>
        ))}
        {page.controls}
      </section>
  );
}
