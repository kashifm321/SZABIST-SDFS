'use client';

import { DataSkeleton } from './DataSkeleton';
import { usePagination } from '@/components/ui/usePagination';
import { useState } from 'react';
import { BookOpen, Check, Search } from 'lucide-react';
import { useDashboard } from '@/components/layout/DashboardContext';

export interface CourseItem {
  id: number;
  courseId: string;
  name: string;
  semester: string;
  semesterLevel: number;
  section: string;
  teacherName?: string;
  department?: string;
  lab?: string;
}

export default function CourseBrowser({ courses, faculty = false, loading = false }: { loading?: boolean; courses: CourseItem[]; faculty?: boolean }) {
  const { selectedModuleId, setSelectedModuleId, setSelectedModuleName } = useDashboard();
  const [query, setQuery] = useState('');
  const active = courses.find(course => course.id === selectedModuleId);
  const filtered = courses.filter(course =>
    [course.name, course.courseId, course.teacherName, course.department, course.section]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );

  const page = usePagination(filtered, query, 9);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>{faculty ? 'Teaching assignments' : 'My courses'}</h1>
          <p className="text-sm mt-2 text-slate-600" aria-live="polite">
            {active ? `Selected course · ${active.name} · Section ${active.section}` :
              faculty ? 'Select a class to manage materials and assessments.' : 'Select a course to view its materials and assignments.'}
          </p>
        </div>
        {courses.length > 0 && (
          <label className="relative block shrink-0">
            <Search size={18} className="absolute top-3 left-3 text-slate-500" />
            <input type="search" aria-label="Search courses" placeholder="Search courses" value={query}
              onChange={e => setQuery(e.target.value)}
              className="pl-10 pr-3 h-11 rounded-xl text-sm w-full sm:w-56 bg-white border border-slate-300" />
          </label>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {page.items.map(course => {
          const selected = selectedModuleId === course.id;
          return (
            <article key={course.id} className={`surface p-4 flex flex-col gap-3 ${selected ? 'outline-2 outline-blue-400' : ''}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-lg text-blue-900 bg-blue-50 text-xs font-bold py-1.5 px-2.5">{course.courseId}</span>
                <span className="text-xs text-slate-600">{course.semester}</span>
              </div>
              <div className="flex-1">
                <h2 className="text-base font-semibold leading-snug text-[#071a4a] break-words">{course.name}</h2>
                <p className="text-sm text-slate-600 mt-1">{faculty ? course.department : course.teacherName}</p>
              </div>
              <p className="text-sm text-slate-600">Section {course.section} · Level {course.semesterLevel}{course.lab && ` · Lab: ${course.lab}`}</p>
              <button type="button" aria-pressed={selected} aria-label={`${faculty && selected ? "Deselect" : "Select"} ${course.name}, section ${course.section}`}
                className={`flex justify-center items-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-colors ${selected ? 'bg-blue-100 text-blue-950' : 'bg-[#071a4a] hover:bg-[#103677] text-white'}`}
                onClick={() => {
                  const clear = faculty && selected;
                  setSelectedModuleId(clear ? null : course.id);
                  setSelectedModuleName(clear ? null : course.name);
                }}>
                {selected && <Check size={16} />}{selected ? (faculty ? 'Deselect class' : 'Selected') : (faculty ? 'Select class' : 'Select course')}
              </button>
            </article>
          );
        })}
      </div>
      {page.controls}
      {loading && <DataSkeleton />}
      {!loading && !filtered.length && (
        <div className="surface p-10 text-center">
          <BookOpen className="mx-auto mb-4 text-blue-900" size={32} />
          <h2 className="text-lg font-semibold text-[#071a4a]">{courses.length ? 'No matching courses' : faculty ? 'No classes assigned yet' : 'No courses yet'}</h2>
          {courses.length ? <button onClick={() => setQuery('')} className="mt-2 text-sm text-blue-900 underline">Clear search</button> :
            <p className="mt-2 text-sm text-slate-600">{faculty ? 'Your assigned classes will appear here.' : 'Your courses will appear here after enrollment.'}</p>}
        </div>
      )}
    </div>
  );
}
