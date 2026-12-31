'use client';

import { toast } from 'sonner';
import { DataSkeleton } from '@/components/ui/DataSkeleton';
import { notify } from '@/lib/notify';
import { usePagination } from '@/components/ui/usePagination';
import CoursePrompt from '@/components/ui/CoursePrompt';
import { useState, useEffect } from 'react';
import { useDashboard } from '@/components/layout/DashboardContext';
import { getAssignedAssessments, createAssessment, deleteAssessment, editAssessment } from '@/app/actions/assessment';
import { 
  Upload, 
  Trash2, 
  Edit, 
  FileText, 
  AlertCircle, 
  Loader2, 
  Plus, 
  ChevronRight, 
  Calendar, 
  Clock, 
  CheckCircle2,
  X
} from 'lucide-react';
import DocumentViewer from '@/components/ui/DocumentViewer';

type AssignManagerProps = {
  title: string;
  type: string;
};

export default function AssignManagerClient({ title, type }: AssignManagerProps) {
  const { selectedModuleId } = useDashboard();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [viewFileUrl, setViewFileUrl] = useState<string | null>(null);
  
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  useEffect(() => {
    if (selectedModuleId) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [selectedModuleId]);

  // Error Timeout
  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMsg]);

  const loadData = async () => {
    if (!selectedModuleId) return;
    setLoading(true);
    const res = await getAssignedAssessments(Number(selectedModuleId), type);
    if (res.success) setItems(res.assessments || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedModuleId) return;
    
    const formData = new FormData(e.currentTarget);
    formData.append('moduleId', String(selectedModuleId));
    formData.append('type', type);
    formData.append('isAssigned', 'true');

    if (!editingId && !pendingFile) {
      toast.error(`Please upload ${type.toLowerCase()} file.`);
      return;
    }

    if (pendingFile) {
      formData.append('fileData', pendingFile);
      formData.append('fileName', pendingFile.name);
    }

    setSubmitting(true);
    setErrorMsg('');

    let res;
    if (editingId) {
      formData.append('assessmentId', String(editingId));
      res = await notify(editAssessment(formData), 'Assessment updated.');
    } else {
      res = await notify(createAssessment(formData), 'Assessment created.');
    }

    if (res?.success) {
      setShowModal(false);
      setEditingId(null);
      setPendingFile(null);
      loadData();
    } else {
      setErrorMsg(res?.error || 'Server error');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: number) => {
    const res = await notify(deleteAssessment(id, type), 'Assessment deleted.');
    if (res.success) {
      setDeleteConfirmId(null);
      loadData();
    }
  };

  const editingItem = editingId ? items.find(i => i.id === editingId) : null;

  const itemsPage = usePagination(items, selectedModuleId, 6);

  if (!selectedModuleId) {
    return <CoursePrompt role="teacher">Please select a course.</CoursePrompt>;
  }

  return (
    <div className="p-8 animate-in fade-in duration-500 space-y-10">
      
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-[#071a4a] p-5 rounded-2xl shadow-2xl shadow-stone-900/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-blue-400/20 transition-all duration-700"></div>
        <div className="relative z-10 flex items-center gap-5">
           <div className="w-16 h-16 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl flex items-center justify-center shadow-lg">
             <FileText className="w-8 h-8 text-white" />
           </div>
           <div>
             <h2 className="text-3xl font-black text-white tracking-tight">Assign {title}</h2>
             <p className="text-blue-200/80 text-sm font-bold uppercase tracking-[4px] mt-1">Student Management</p>
           </div>
        </div>
        <button 
          onClick={() => { setEditingId(null); setShowModal(true); }}
          className="relative z-10 group flex items-center gap-3 bg-white text-[#071a4a] px-8 py-4 rounded-2xl font-black text-sm shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          Assign New {title}
        </button>
      </div>

      {/* Modern List View */}
      <div className="grid gap-6">
        {loading ? <DataSkeleton /> : items.length === 0 ? (
          <div className="py-32 text-center text-gray-300 font-black uppercase tracking-widest text-sm bg-gray-50 rounded-2xl border-4 border-dashed border-gray-100">
            No {title}s assigned yet.
          </div>
        ) : (
          itemsPage.items.map((item) => (
            <div key={item.id} className="group flex flex-col md:flex-row md:items-center gap-8 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-500">
              
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50"></span>
                  <h3 className="text-xl font-black text-[#071a4a] tracking-tight">{item.title}</h3>
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="flex items-center gap-3 text-gray-400">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-xs font-bold uppercase tracking-widest">{item.marks} Marks</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-400">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-black">{new Date(item.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-400">
                    <Clock className="w-4 h-4 text-red-400" />
                    <span className="text-xs font-black">{item.time}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-400">
                    <FileText className="w-4 h-4 text-orange-400" />
                    <span className="text-[10px] font-black uppercase overflow-hidden truncate max-w-[120px]">{item.fileName}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pr-2">
                <button 
                  onClick={() => setViewFileUrl(item.fileUrl)}
                  className="flex items-center gap-2 bg-[#071a4a]/5 text-[#071a4a] px-6 py-3 rounded-2xl font-black text-xs hover:bg-[#071a4a] hover:text-white transition-all shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" /> View
                </button>
                <div className="w-[1px] h-8 bg-gray-100 mx-2"></div>
                <button 
                  onClick={() => { setEditingId(item.id); setShowModal(true); }}
                  className="p-4 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all shadow-sm"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setDeleteConfirmId(item.id)}
                  className="p-4 bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {itemsPage.controls}

      {/* Add / Edit Modal */}
      {showModal && (
        <div role="dialog" aria-modal="true" onClick={event => { if (event.target === event.currentTarget) { setShowModal(false); setEditingId(null); } }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-[2px] animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col animate-in zoom-in-95 duration-300">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white backdrop-blur-md sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => { setShowModal(false); setEditingId(null); }}
                  className="text-gray-400 hover:text-[#071a4a] transition-all p-1 hover:rotate-90"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#071a4a]/5 flex items-center justify-center text-[#071a4a]">
                     <FileText className="w-4 h-4" />
                  </div>
                  <h3 className="text-[14px] font-black text-[#071a4a] tracking-tight uppercase italic underline decoration-blue-500/20 underline-offset-4">
                    {editingId ? `Update ${title} Details` : `Add ${title} Details`}
                  </h3>
                </div>
              </div>

              <button 
                form="assign-form" 
                type="submit" 
                disabled={submitting}
                className="bg-[#071a4a] text-white px-6 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest shadow-lg shadow-[#071a4a]/30 hover:bg-[#051133] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale flex items-center gap-2"
              >
                {submitting && <Loader2 className="w-3 h-3 animate-spin" />}
                {editingId ? 'Update' : 'Submit'}
              </button>
            </div>

            <div className="p-6 bg-[#f4f6f9] space-y-4">
              {errorMsg && (
                <div className="p-3 text-[10px] bg-red-50 text-red-700 border border-red-100 rounded-xl font-black uppercase tracking-widest flex items-center gap-3 animate-in shake">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}
                </div>
              )}

              <form id="assign-form" onSubmit={handleSubmit} className="space-y-4">
                
                {/* Upper Section: Basic Controls */}
                <div className="bg-white/60 p-5 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {/* Module No Selector */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-wide leading-none">{title} No</label>
                      <select 
                        name="sequenceNo"
                        required
                        defaultValue={editingItem?.sequenceNo || ''}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[12px] font-bold text-gray-800 outline-none focus:border-[#071a4a] transition-all appearance-none"
                      >
                        <option value="">Select No</option>
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-wide leading-none">Total Marks</label>
                      <input 
                        name="marks"
                        type="number"
                        required
                        placeholder="35"
                        defaultValue={editingItem?.marks || '10'}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[12px] font-black text-[#071a4a] text-center outline-none focus:border-[#071a4a] transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-wide leading-none">Start Date</label>
                      <input 
                        name="startDate"
                        type="date"
                        required
                        defaultValue={editingItem?.startDate || ''}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[11px] font-bold text-gray-800 outline-none focus:border-[#071a4a]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-wide leading-none">End Date</label>
                      <input 
                        name="endDate"
                        type="date"
                        required
                        defaultValue={editingItem?.endDate || ''}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[11px] font-bold text-gray-800 outline-none focus:border-[#071a4a]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-wide leading-none">Time</label>
                      <input 
                        name="time"
                        type="time"
                        required
                        defaultValue={editingItem?.time || ''}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[11px] font-bold text-gray-800 outline-none focus:border-[#071a4a]"
                      />
                    </div>
                  </div>
                </div>

                {/* Lower Section: Upload Area */}
                <div className="bg-white/60 p-5 rounded-2xl border border-gray-100 shadow-sm">
                   <input id="assign-file-upload" type="file" className="hidden" accept=".pdf" onChange={(e) => setPendingFile(e.target.files?.[0] || null)} />
                   <button 
                     type="button" 
                     onClick={() => document.getElementById('assign-file-upload')?.click()} 
                     className="w-full py-10 border-2 border-dashed border-gray-200 rounded-xl bg-transparent hover:bg-white hover:border-[#071a4a] hover:shadow-lg transition-all flex items-center justify-center gap-3 group"
                   >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${pendingFile ? 'bg-green-500 text-white' : 'text-[#071a4a]'}`}>
                        {pendingFile ? <CheckCircle2 className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
                      </div>
                      <p className={`text-[13px] font-black tracking-tight uppercase italic leading-none ${pendingFile ? 'text-green-600' : 'text-gray-500'}`}>
                        {pendingFile ? pendingFile.name : `Upload ${title} File`}
                      </p>
                   </button>
                </div>

                {/* Hidden input for title matching the sequence */}
                <input type="hidden" name="title" value={`${title} ${editingItem?.sequenceNo || '1'}`} />

              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modern Popover Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#071a4a]/60 backdrop-blur-md animate-in fade-in" onClick={() => setDeleteConfirmId(null)}></div>
          <div className="relative bg-white w-full max-w-sm rounded-2xl p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-gray-100 animate-in zoom-in-95 duration-200 flex flex-col items-center text-center">
             <div className="w-24 h-24 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-red-100/30">
                <AlertCircle className="w-12 h-12" />
             </div>
             <h3 className="text-2xl font-black text-gray-900 mb-2">Delete {title}?</h3>
             <p className="text-gray-500 text-sm font-bold mb-10 leading-relaxed px-4">This action is irreversible and the task will be removed for all students.</p>
             <div className="flex gap-4 w-full">
                <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-4 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-400 text-xs font-black transition-all">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirmId)} className="flex-1 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-xl shadow-red-600/30 transition-all">Confirm Delete</button>
             </div>
          </div>
        </div>
      )}

      {/* File Viewer */}
      {viewFileUrl && <DocumentViewer url={viewFileUrl} onClose={() => setViewFileUrl(null)} />}

    </div>
  );
}
