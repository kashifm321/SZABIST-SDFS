'use client';

import CoursePrompt from '@/components/ui/CoursePrompt';
import { useState, useEffect } from 'react';
import { useDashboard } from '@/components/layout/DashboardContext';
import { updateModuleRegisteredStudents, getModuleOutline } from '@/app/actions/module';
import { 
  FileText, 
  Upload, 
  Eye, 
  Trash2, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  X,
  Users,
  FileCheck,
  Send
} from 'lucide-react';
import DocumentViewer from '@/components/ui/DocumentViewer';

export default function RegisteredStudentsPage() {
  const { selectedModuleId, setHeaderExtra } = useDashboard();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [module, setModule] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [viewFileUrl, setViewFileUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => setHeaderExtra(null);
  }, [setHeaderExtra]);

  useEffect(() => {
    if (!selectedModuleId) {
      setLoading(false);
      return;
    }

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const res = await getModuleOutline(Number(selectedModuleId));
        if (res.success) setModule(res.module);
        else if (res.error) setError(res.error);
      } catch (err) {
        setError('Failed to load registered students data.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [selectedModuleId]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are allowed.');
      setPendingFile(null);
      return;
    }

    setPendingFile(file);
    setError(null);
    setSuccess(null);
  };

  const handleUpload = async () => {
    if (!pendingFile || !selectedModuleId) return;

    setUpdating(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append('moduleId', String(selectedModuleId));
    formData.append('fileData', pendingFile);
    formData.append('fileName', pendingFile.name);

    try {
      const res = await updateModuleRegisteredStudents(formData);
      if (res.success) {
        setModule((prev: any) => ({ 
          ...prev, 
          registeredStudentsName: pendingFile.name, 
          registeredStudentsUrl: `/uploads/students_list/${pendingFile.name}` 
        }));
        setPendingFile(null);
        setSuccess(`Roster successfully deployed: ${pendingFile.name}`);
        
        const fileInput = document.getElementById('students-upload') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setError(res.error || 'Upload failed');
      }
    } catch (err) {
      setError('An error occurred during upload.');
    } finally {
      setUpdating(false);
    }
  };

  const triggerUpload = () => {
    if (module?.registeredStudentsName) return; 
    document.getElementById('students-upload')?.click();
  };

  const handleDelete = async () => {
    if (!selectedModuleId) return;
    setUpdating(true);
    setError(null);

    const formData = new FormData();
    formData.append('moduleId', String(selectedModuleId));
    formData.append('fileName', ''); 
    
    try {
      const res = await updateModuleRegisteredStudents(formData);
      if (res.success) {
        setModule((prev: any) => ({ ...prev, registeredStudentsName: null, registeredStudentsUrl: null }));
        setPendingFile(null);
        
        const fileInput = document.getElementById('students-upload') as HTMLInputElement;
        if (fileInput) fileInput.value = '';

        setSuccess('Course roster removed.');
        setIsDeleteModalOpen(false);
      } else {
        setError(res.error || 'Delete failed');
      }
    } catch (err) {
      setError('An error occurred during deletion.');
    } finally {
      setUpdating(false);
    }
  };

  if (!selectedModuleId) {
    return <CoursePrompt role="teacher">Select a course to manage the official student registry.</CoursePrompt>;
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-[#292a2e]" />
        <p className="text-[10px] font-black uppercase tracking-[3px] text-gray-400 animate-pulse">Syncing Roster...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-700 pb-12">
      
      {/* Refined Command Header - Ultra-Compact Width */}
      <div className="max-w-xl mx-auto w-full">
        <div className="bg-gradient-to-br from-[#292a2e] to-[#091b44] text-white p-6 rounded-2xl shadow-2xl shadow-blue-900/10 border border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/10 transition-colors duration-1000"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/5 rounded-full -ml-24 -mb-24 blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-[20px] flex items-center justify-center border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-700">
             <Users className="w-8 h-8 text-blue-300" />
          </div>
          
          <div className="space-y-2">
             <span className="px-4 py-1 bg-blue-400/20 text-blue-200 rounded-full text-[9px] font-black uppercase tracking-[4px] border border-blue-400/20 inline-block mb-1">Student Registry</span>
             <h1 className="text-3xl md:text-4xl font-black tracking-tighter italic leading-none">
               Course <span className="text-blue-400">Roster</span>
             </h1>
          </div>
        </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto w-full space-y-5">
        
        {/* Management Card */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-xl shadow-gray-200/40 p-10 overflow-hidden relative">
           
           <div className={`transition-all duration-500 flex flex-col items-center ${updating ? 'opacity-30 grayscale pointer-events-none' : ''}`}>
              
              {module?.registeredStudentsName ? (
                /* LIVE FILE VIEW */
                <div className="w-full flex flex-col items-center text-center space-y-5 animate-in zoom-in-95 duration-500">
                   <div className="relative">
                      <div className="w-24 h-24 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-emerald-500/30 relative z-10">
                        <FileCheck className="w-10 h-10" />
                      </div>
                      <div className="absolute -top-3 -right-3 w-10 h-10 bg-white border-4 border-emerald-500 rounded-2xl flex items-center justify-center z-20">
                         <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-full uppercase tracking-[2px] border border-emerald-100 shadow-sm shadow-emerald-100/50">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized • Live
                      </div>
                      <h3 className="text-2xl font-black text-[#292a2e] tracking-tight">{module.registeredStudentsName}</h3>
                   </div>

                   <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                      <button 
                        onClick={() => setViewFileUrl(module.registeredStudentsUrl)} 
                        className="bg-[#292a2e] text-white px-8 py-4 rounded-2xl font-black text-xs shadow-xl shadow-stone-900/10 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                      >
                        <Eye className="w-4 h-4" /> View Live Roster
                      </button>
                      <button 
                        onClick={() => setIsDeleteModalOpen(true)} 
                        className="p-4 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all shadow-sm hover:shadow-red-500/20 active:scale-95 border border-red-100"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                   </div>
                </div>
              ) : pendingFile ? (
                /* PRE-SUBMISSION VIEW */
                <div className="w-full flex flex-col items-center text-center space-y-5 animate-in slide-in-from-bottom-4 duration-500">
                   <div className="w-24 h-24 bg-[#292a2e] rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-900/30 relative group">
                      <FileCheck className="w-10 h-10 animate-pulse" />
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-blue-400/20 to-transparent"></div>
                   </div>

                   <div className="space-y-3">
                      <span className="px-4 py-1.5 bg-blue-50 text-blue-700 text-[10px] font-black rounded-full uppercase tracking-[3px] border border-blue-100">Ready for Deployment</span>
                      <h3 className="text-2xl font-black text-[#292a2e] tracking-tight">{pendingFile.name}</h3>
                   </div>

                   <div className="space-y-4">
                      <button 
                        onClick={handleUpload} 
                        className="bg-[#292a2e] text-white px-12 py-5 rounded-2xl font-black text-sm shadow-2xl shadow-blue-900/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
                      >
                        <Send className="w-5 h-5" /> CONFIRM & UPLOAD
                      </button>
                      <button 
                        onClick={() => setPendingFile(null)} 
                        className="text-[10px] font-black text-gray-400 hover:text-red-500 transition-colors uppercase tracking-[4px] italic"
                      >
                        Discard Selection
                      </button>
                   </div>
                </div>
              ) : (
                /* EMPTY UPLOAD ZONE */
                <div 
                  onClick={triggerUpload}
                  className="w-full h-80 border-4 border-dashed border-gray-50 rounded-[48px] bg-gray-50/30 group hover:border-[#292a2e]/20 hover:bg-white transition-all cursor-pointer flex flex-col items-center justify-center space-y-5 overflow-hidden relative"
                >
                   {/* Decorative hover elements */}
                   <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-blue-500/10 transition-all"></div>
                   
                   <div className="w-20 h-20 bg-white border border-gray-100 rounded-3xl shadow-sm flex items-center justify-center transition-all group-hover:scale-110 group-hover:shadow-2xl group-hover:border-blue-100">
                      <Upload className="w-8 h-8 text-gray-300 group-hover:text-blue-500 transition-colors" />
                   </div>

                   <div className="text-center space-y-1">
                      <h3 className="text-xl font-bold text-gray-400 group-hover:text-[#292a2e] transition-colors italic">Initiate Upload</h3>
                      <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-300 group-hover:text-blue-300 transition-colors">Select Official PDF</p>
                   </div>
                </div>
              )}

              <input 
                type="file" 
                id="students-upload" 
                className="hidden" 
                accept=".pdf" 
                onChange={handleFileSelection}
              />
           </div>

           {/* System Messages */}
           {(error || success) && (
              <div className={`mt-8 p-6 rounded-3xl border animate-in fade-in slide-in-from-top-4 duration-500 ${
                success ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-800 border-red-100'
              }`}>
                 <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${success ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                       {success ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-black uppercase tracking-[2px] opacity-60 mb-0.5">{success ? 'Portal Updated' : 'System Error'}</p>
                      <p className="text-sm font-bold leading-tight">{success || error}</p>
                    </div>
                 </div>
              </div>
            )}
        </div>

        {/* Action Description */}
        {!module?.registeredStudentsName && !pendingFile && (
           <div className="bg-blue-50/50 rounded-2xl p-8 border border-blue-50 flex items-center gap-6 animate-in fade-in duration-1000">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-300 flex-shrink-0">
               <AlertCircle className="w-6 h-6" />
             </div>
             <p className="text-sm text-[#292a2e]/60 font-medium italic">
                The Registered Students Roster is the official record of enrollment for this session. It will be used for attendance and marks processing. <span className="text-[#292a2e] font-bold">PDF Format</span> only.
             </p>
           </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="pt-12 flex flex-col items-center justify-center gap-4 opacity-20">
        <div className="h-[1px] w-24 bg-gray-400"></div>
        <p className="text-[9px] font-black text-gray-800 uppercase tracking-[12px] text-center pl-[12px]">
          SZABIST SDFS PORTAL
        </p>
      </div>

      {/* --- MODALS --- */}

      <DocumentViewer url={viewFileUrl} onClose={() => setViewFileUrl(null)} />

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#292a2e]/40 backdrop-blur-md animate-in fade-in" onClick={() => setIsDeleteModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-sm rounded-2xl p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] animate-in zoom-in-95 duration-200 flex flex-col items-center text-center border border-gray-100">
             <div className="w-20 h-20 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-red-100/30">
                <Trash2 className="w-10 h-10" />
             </div>
             <h3 className="text-2xl font-black text-gray-900 mb-2">Clear Roster?</h3>
             <p className="text-gray-400 text-sm font-bold mb-10 leading-relaxed px-4">
                You are deleting <span className="text-red-600 underline decoration-red-100 underline-offset-4 italic">{module?.registeredStudentsName}</span>. This will remove the official enrollment list from this module.
             </p>
             <div className="grid grid-cols-2 gap-4 w-full">
                <button 
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="py-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-400 text-xs font-black transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={updating}
                  className="py-4 rounded-2xl bg-[#292a2e] hover:bg-[#051133] text-white text-xs font-black shadow-xl shadow-stone-900/10 transition-all flex items-center justify-center gap-2"
                >
                  {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Confirm
                </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
}
