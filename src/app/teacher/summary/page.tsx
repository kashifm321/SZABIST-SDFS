'use client';

import CoursePrompt from '@/components/ui/CoursePrompt';
import { useState, useEffect } from 'react';
import { useDashboard } from '@/components/layout/DashboardContext';
import { getModuleSummary } from '@/app/actions/module';
import { Loader2, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SummaryPage() {
  const { selectedModuleId, setHeaderExtra } = useDashboard();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedModuleId) {
      setLoading(false);
      return;
    }

    async function loadSummary() {
      setLoading(true);
      const res = await getModuleSummary(Number(selectedModuleId));
      if (res.success) {
        setData(res);
      } else {
        setError(res.error || 'Failed to load summary');
      }
      setLoading(false);
    }

    loadSummary();
    return () => setHeaderExtra(null);
  }, [selectedModuleId, setHeaderExtra]);

  if (!selectedModuleId) {
    return <CoursePrompt role="teacher">Please select a course from the Dashboard to view the summary.</CoursePrompt>;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#292a2e]" />
      </div>
    );
  }

  const module = data?.module;
  const assessments = data?.assessments || [];

  const StatusLabel = ({ completed }: { completed: boolean }) => (
    <span className={`font-bold ${completed ? 'text-green-600' : 'text-red-500'}`}>
      {completed ? 'Completed' : 'Pending'}
    </span>
  );

  const renderAssessmentTable = (title: string, type: string, count: number) => {
    const items = Array.from({ length: count }, (_, i) => i + 1);
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-black text-[#292a2e] text-center mt-12 mb-6 italic">Official {title}</h3>
        <div className="overflow-hidden bg-white border border-gray-200 rounded-xl shadow-sm">
          <table className="w-full text-sm text-center border-collapse">
            <thead className="bg-[#292a2e] text-white">
              <tr className="bg-white text-white font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
                <th className="py-4 px-3 border-r border-gray-100">{title.slice(0, -1)} No</th>
                <th className="py-4 px-3 border-r border-gray-100">{title.slice(0, -1)} File</th>
                <th className="py-4 px-3 border-r border-gray-100">Solution File</th>
                <th className="py-4 px-3 border-r border-gray-100">Best Solution</th>
                <th className="py-4 px-3 border-r border-gray-100">Avg Solution</th>
                <th className="py-4 px-3">Worst Solution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map(no => {
                const assessment = assessments.find((a: any) => a.type === type && a.sequenceNo === no);
                return (
                  <tr key={no} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-3 border-r border-gray-100 font-bold text-gray-800">{no}</td>
                    <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.fileName} /></td>
                    <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.solutionFileName} /></td>
                    <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.bestFileName} /></td>
                    <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.avgFileName} /></td>
                    <td className="py-4 px-3"><StatusLabel completed={!!assessment?.worstFileName} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSingleAssessmentTable = (title: string, type: string) => {
    const assessment = assessments.find((a: any) => a.type === type);
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-black text-[#292a2e] text-center mt-12 mb-6 italic">Official {title}</h3>
        <div className="overflow-hidden bg-white border border-gray-200 rounded-xl shadow-sm">
          <table className="w-full text-sm text-center border-collapse">
            <thead className="bg-[#292a2e] text-white">
              <tr className="bg-white text-white font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
                <th className="py-4 px-3 border-r border-gray-100">File Type</th>
                <th className="py-4 px-3 border-r border-gray-100">Question Paper</th>
                <th className="py-4 px-3 border-r border-gray-100">Solution File</th>
                <th className="py-4 px-3 border-r border-gray-100">Best Sample</th>
                <th className="py-4 px-3 border-r border-gray-100">Avg Sample</th>
                <th className="py-4 px-3">Worst Sample</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50/50 transition-colors">
                <td className="py-4 px-3 border-r border-gray-100 font-bold text-gray-800">{title}</td>
                <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.fileName} /></td>
                <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.solutionFileName} /></td>
                <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.bestFileName} /></td>
                <td className="py-4 px-3 border-r border-gray-100"><StatusLabel completed={!!assessment?.avgFileName} /></td>
                <td className="py-4 px-3"><StatusLabel completed={!!assessment?.worstFileName} /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-4 animate-in fade-in duration-700">
      
      {/* Premium Headerpattern */}
      <div className="bg-[#292a2e] p-4 rounded-xl shadow-2xl shadow-blue-900/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-blue-400/20 transition-all duration-700"></div>
        <div className="relative z-10 flex items-center justify-center">
           <div className="text-center">
             <h2 className="text-2xl font-black text-white tracking-tighter italic">Academic <span className="text-blue-400">Summary</span></h2>
             <p className="text-stone-300 text-[11px] font-black uppercase tracking-[3px] mt-0.5">Consolidated Course Compliance Report</p>
           </div>
        </div>
      </div>
      <div className="overflow-hidden bg-white border border-gray-200 rounded-xl shadow-sm">
        <table className="w-full text-sm text-center border-collapse">
          <thead className="bg-[#292a2e] text-white">
            <tr className="bg-white text-white font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
              <th className="py-4 px-3 border-r border-gray-100 w-1/5">Course Outline</th>
              <th className="py-4 px-3 border-r border-gray-100 w-1/5">Registered Students</th>
              <th className="py-4 px-3 border-r border-gray-100 w-1/5">Lecture Progress</th>
              <th className="py-4 px-3 border-r border-gray-100 w-1/5">Recap Sheet</th>
              <th className="py-4 px-3 w-1/5">FCAR</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-6 px-3 border-r border-gray-100"><StatusLabel completed={!!module?.outlineUrl} /></td>
              <td className="py-6 px-3 border-r border-gray-100"><StatusLabel completed={!!module?.registeredStudentsUrl} /></td>
              <td className="py-6 px-3 border-r border-gray-100"><StatusLabel completed={!!module?.lectureProgressUrl} /></td>
              <td className="py-6 px-3 border-r border-gray-100"><StatusLabel completed={!!module?.recapSheetUrl} /></td>
              <td className="py-6 px-3"><StatusLabel completed={!!module?.fcarUrl} /></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Assessments Section */}
      <div className="space-y-4">
        {renderAssessmentTable('Assignments', 'ASSIGNMENT', 4)}
        {renderAssessmentTable('Quizzes', 'QUIZ', 4)}
        {renderSingleAssessmentTable('Mid Term', 'MID_TERM')}
        {renderSingleAssessmentTable('Final Term', 'FINAL_TERM')}
      </div>

      <div className="pt-12 text-center text-[10px] font-black text-white uppercase tracking-[8px]">
        Official Academic Status Dashboard
      </div>
    </div>
  );
}
