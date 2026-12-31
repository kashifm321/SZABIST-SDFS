'use client';

import { usePagination } from '@/components/ui/usePagination';
import CoursePrompt from '@/components/ui/CoursePrompt';
import { useState, useEffect, useMemo } from 'react';
import { useDashboard } from '@/components/layout/DashboardContext';
import { getEnrolledStudentsForModule, getModuleDetails } from '@/app/actions/student';
import { Loader2, Users, BookOpen, Hash, MapPin, School, CalendarDays, Search, CheckCircle2, LayoutDashboard } from 'lucide-react';

export default function CourseInfoPage() {
  const { selectedModuleId } = useDashboard();
  const [loading, setLoading] = useState(true);
  const [module, setModule] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!selectedModuleId) {
      setLoading(false);
      return;
    }

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [modRes, studRes] = await Promise.all([
          getModuleDetails(selectedModuleId!),
          getEnrolledStudentsForModule(selectedModuleId!)
        ]);

        if (modRes.success) setModule(modRes.module);
        if (studRes.success) setStudents(studRes.students!);
        else if (studRes.error) setError(studRes.error);
      } catch (err) {
        setError('Failed to load course information.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [selectedModuleId]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  const filteredStudentsPage = usePagination(filteredStudents, JSON.stringify([selectedModuleId, searchQuery]));

  if (!selectedModuleId) {
    return <CoursePrompt role="teacher">Select a course to view detailed information.</CoursePrompt>;
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-[#292a2e]" />
        <p className="text-[10px] font-black uppercase tracking-[3px] text-gray-400 animate-pulse">Initializing Terminal...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-700 pb-12">
      
      {/* Course Command Header */}
      <div className="bg-gradient-to-br from-[#292a2e] to-[#0a2569] text-white p-5 rounded-2xl shadow-2xl shadow-stone-900/10 border border-white/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-40 -mt-40 blur-3xl group-hover:bg-white/10 transition-colors duration-1000"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/5 rounded-full -ml-32 -mb-32 blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-4">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shadow-inner group-hover:scale-105 transition-transform duration-700">
             <School className="w-10 h-10 text-blue-300" />
          </div>
          
          <div className="space-y-3">
             <span className="px-4 py-1.5 bg-blue-400/20 text-blue-200 rounded-full text-[10px] font-black uppercase tracking-[4px] border border-blue-400/20 inline-block mb-2">Detailed Course Insight</span>
             <h1 className="text-4xl md:text-5xl font-black tracking-tighter italic leading-none">
               {module?.course?.name || module?.name}
             </h1>
             <p className="text-blue-100/70 text-sm font-medium tracking-tight max-w-2xl mx-auto">
               Deep dive into course metrics, enrolled students, and academic structure. This data is part of the <span className="text-white font-bold">Fall 2024 Administrative Cycle</span>.
             </p>
          </div>
        </div>
      </div>

      {/* Quick Info Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { label: 'Course Code', value: module?.course?.code || 'N/A', icon: Hash, color: 'text-blue-600', bg: 'bg-blue-50' },
           { label: 'Section Info', value: `Section ${module?.section}`, icon: MapPin, color: 'text-indigo-600', bg: 'bg-indigo-50' },
           { label: 'Semester', value: module?.academicSemester || 'N/A', icon: CalendarDays, color: 'text-purple-600', bg: 'bg-purple-50' },
           { label: 'Intensity', value: `${students.length} Enrolled`, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
         ].map((stat, i) => (
           <div key={i} className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
              <div className="relative z-10 flex items-center gap-4">
                <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
                  <p className="text-lg font-bold text-gray-900 tracking-tight">{stat.value}</p>
                </div>
              </div>
              <div className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full ${stat.bg} opacity-30 group-hover:scale-150 transition-transform duration-700`}></div>
           </div>
         ))}
      </div>

      {/* Class Roster Matrix */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-[#292a2e] tracking-tight">Class Roster</h2>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest italic">Inventory of verified enrolled students</p>
          </div>
          
          {/* Search Module */}
          <div className="relative w-full md:w-80 group">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
             <input 
               type="text" 
               placeholder="Search by name or roll no..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full pl-12 pr-6 py-3.5 bg-white border border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-200 transition-all placeholder:text-gray-300 shadow-sm"
             />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-[10px] font-black uppercase tracking-[2px] border-b border-gray-100">
                  <th className="px-8 py-5">#</th>
                  <th className="px-8 py-5">Roll Number</th>
                  <th className="px-8 py-5">Full Name</th>
                  <th className="px-8 py-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-10 text-center text-gray-400 italic">
                      {searchQuery ? `No students matching "${searchQuery}"` : "No students found in this course."}
                    </td>
                  </tr>
                ) : (
                  filteredStudentsPage.items.map((student, index) => (
                    <tr key={student.id} className="hover:bg-blue-50/30 transition-all group">
                      <td className="px-8 py-6 text-[10px] font-black text-gray-300 group-hover:text-blue-300 transition-colors">
                        {(filteredStudentsPage.offset + index + 1).toString().padStart(2, '0')}
                      </td>
                      <td className="px-8 py-6">
                        <span className="px-3 py-1 bg-gray-50 border border-gray-100 rounded-lg text-xs font-black text-gray-600 group-hover:bg-white transition-colors">
                          {student.registrationNumber}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <p className="text-sm font-black text-[#292a2e] tracking-tight group-hover:text-blue-600 transition-colors">
                          {student.name}
                        </p>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-100">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {filteredStudentsPage.controls}
        </div>
      </div>

      {/* Footer Branding */}
      <div className="pt-8 flex items-center justify-center gap-6 opacity-20">
        <div className="h-px w-24 bg-gray-400"></div>
        <p className="text-[9px] font-black text-gray-800 uppercase tracking-[.8em]">SZABIST SDFS TERMINAL</p>
        <div className="h-px w-24 bg-gray-400"></div>
      </div>

    </div>
  );
}
