'use client';

import { usePagination } from '@/components/ui/usePagination';
import CoursePrompt from '@/components/ui/CoursePrompt';
import { useState, useEffect } from 'react';
import { useDashboard } from '@/components/layout/DashboardContext';
import { getStudentSolutions } from '@/app/actions/student-portal';
import { 
  FileCheck2, 
  Download, 
  Eye, 
  Loader2, 
  FileText, 
  ShieldCheck,
  Search,
  Box
} from 'lucide-react';
import DocumentViewer from '@/components/ui/DocumentViewer';

export default function SolutionsStudentClient() {
  const { selectedModuleId, setHeaderExtra } = useDashboard();
  const [solutions, setSolutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewUrl, setViewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedModuleId) {
      setSolutions([]);
      return;
    }

    async function loadData() {
      setLoading(true);
      const res = await getStudentSolutions(Number(selectedModuleId));
      if (res.success) setSolutions(res.solutions || []);
      setLoading(false);
    }

    loadData();
  }, [selectedModuleId]);

  useEffect(() => {
    if (selectedModuleId) {
      setHeaderExtra(
        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 transition-all">
          <div className="h-4 w-[2px] bg-gray-200 mx-1 hidden sm:block"></div>
          <div className="bg-indigo-50 px-3 py-1.5 rounded-full flex items-center gap-2 border border-indigo-100">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 opacity-60 shrink-0">Key:</span>
            <span className="text-xs font-bold tracking-tight text-indigo-600 italic">Solutions</span>
          </div>
        </div>
      );
    }
    return () => setHeaderExtra(null);
  }, [selectedModuleId, setHeaderExtra]);

  const solutionsPage = usePagination(solutions, selectedModuleId);

  if (!selectedModuleId) {
    return <CoursePrompt role="student">Select a course to view official solution keys.</CoursePrompt>;
  }

  const groupedSolutions = {
    ASSIGNMENT: solutionsPage.items.filter(s => s.type === 'ASSIGNMENT'),
    QUIZ: solutionsPage.items.filter(s => s.type === 'QUIZ'),
    MID_TERM: solutionsPage.items.filter(s => s.type === 'MID_TERM'),
    FINAL_TERM: solutionsPage.items.filter(s => s.type === 'FINAL_TERM'),
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-in fade-in duration-700">
      
      {/* Slim Header */}
      <div className="bg-[#292a2e] p-4 sm:p-5 rounded-2xl shadow-xl shadow-blue-900/10 relative overflow-hidden flex items-center justify-between border border-blue-400/10">
        <div className="relative z-10 flex items-center gap-3">
           <div className="w-10 h-10 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl flex items-center justify-center shadow-lg">
             <ShieldCheck className="w-5 h-5 text-white" />
           </div>
           <div>
             <h2 className="text-lg font-black text-white tracking-tight uppercase italic leading-none">Solution <span className="text-blue-400">Archive</span></h2>
             <p className="text-blue-100/40 text-[11px] font-black uppercase tracking-[2px] mt-1">Official Answer Keys • Academic Year 2024-25</p>
           </div>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#292a2e] opacity-20 mb-3" />
            <p className="text-[9px] font-black uppercase tracking-[4px] text-white">Verifying Keys</p>
        </div>
      ) : solutions.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-gray-100 rounded-xl opacity-20 m-6">
           <Box className="w-10 h-10" />
           <p className="text-[10px] font-black uppercase tracking-[4px] mt-3">No solutions released yet</p>
        </div>
      ) : (
        <div className="space-y-5">
          {Object.entries(groupedSolutions).map(([groupType, items]) => {
            if (items.length === 0) return null;
            return (
              <div key={groupType} className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center gap-3 px-2">
                   <h3 className="text-sm font-black text-[#292a2e] tracking-tight italic uppercase opacity-60">{groupType.replace('_', ' ')}s</h3>
                   <div className="h-[1px] flex-1 bg-gray-100/50"></div>
                </div>

                <div className="bg-white border border-gray-100 rounded-[20px] shadow-sm overflow-hidden">
                   <div className="overflow-x-auto scrollbar-hide">
                     <table className="w-full text-left border-separate border-spacing-0 min-w-[600px]">
                         <thead className="bg-[#292a2e] text-white">
                           <tr className="uppercase tracking-[2px] text-[11px] font-black text-white bg-gray-50/50">
                             <th className="py-2.5 px-4 border-b border-gray-100">Index</th>
                             <th className="py-2.5 px-4 border-b border-gray-100">Title</th>
                             <th className="py-2.5 px-4 border-b border-gray-100 text-right">Access</th>
                           </tr>
                         </thead>
                        <tbody className="divide-y divide-gray-50">
                          {items.map((item: any) => (
                             <tr key={item.id} className="group hover:bg-indigo-50/30 transition-all duration-300">
                               <td className="py-2 px-4">
                                  <span className="w-7 h-7 rounded-md bg-gray-50 flex items-center justify-center font-black text-[#292a2e] text-[9px] group-hover:bg-[#292a2e] group-hover:text-white transition-all shadow-sm border border-gray-100">
                                    {item.sequenceNo || 1}
                                  </span>
                               </td>
                               <td className="py-2 px-4">
                                  <div className="flex flex-col">
                                     <span className="text-[12px] font-black text-[#292a2e] group-hover:text-indigo-600 transition-colors tracking-tight uppercase truncate max-w-[200px]">{item.title}</span>
                                     <span className="text-[11px] font-black text-white uppercase tracking-widest mt-0.5">Verified Key</span>
                                  </div>
                               </td>
                               <td className="py-2 px-4 text-right">
                                  <button 
                                    onClick={() => setViewUrl(item.solutionUrl)}
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#292a2e] text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md shadow-blue-900/10 hover:scale-105 active:scale-95 transition-all"
                                  >
                                    <Eye className="w-3.5 h-3.5" /> View Key
                                  </button>
                               </td>
                            </tr>
                          ))}
                        </tbody>
                     </table>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {solutionsPage.controls}

      <DocumentViewer url={viewUrl} onClose={() => setViewUrl(null)} />
    </div>
  );
}
