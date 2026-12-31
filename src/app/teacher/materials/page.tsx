'use client';

import { usePagination } from '@/components/ui/usePagination';
import CoursePrompt from '@/components/ui/CoursePrompt';
import { useState, useEffect, useCallback } from 'react';
import { useDashboard } from '@/components/layout/DashboardContext';
import { getModuleOutline } from '@/app/actions/module';
import { getMaterials, createMaterial, deleteMaterial } from '@/app/actions/material';
import { 
  FileText, 
  Upload, 
  Trash2,
  Edit2,
  RefreshCw,
  Loader2, 
  AlertCircle,
  X,
  Plus,
  BookOpen,
  CheckCircle2,
  FileBox,
  MonitorPlay,
  Eye,
  Calendar,
  Layers,
  Search,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import DocumentViewer from '@/components/ui/DocumentViewer';

export default function MaterialsPage() {
  const { selectedModuleId, setHeaderExtra } = useDashboard();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [module, setModule] = useState<any>(null);
  const [materials, setMaterials] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editModalItem, setEditModalItem] = useState<any>(null);
  
  // Viewing state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [viewModalTitle, setViewModalTitle] = useState<string>('');
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Delete state
  const [deleteModalItem, setDeleteModalItem] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadData = useCallback(async (showRefreshIndicator = false) => {
    if (!selectedModuleId) {
      setLoading(false);
      return;
    }

    if (showRefreshIndicator) setRefreshing(true);
    else setLoading(true);
    
    setError(null);
    try {
      const [modRes, matRes] = await Promise.all([
        getModuleOutline(Number(selectedModuleId)),
        getMaterials(Number(selectedModuleId))
      ]);

      if (modRes.success) setModule(modRes.module);
      
      if (matRes.success) {
        setMaterials(matRes.materials || []);
      } else {
        setError(matRes.error || 'Failed to load materials.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedModuleId]);

  useEffect(() => {
    // Header Breadcrumb is managed globally by DashboardShell
    return () => setHeaderExtra(null);
  }, [module, setHeaderExtra]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') && !lowerName.endsWith('.ppt') && !lowerName.endsWith('.pptx')) {
      setError('Only PDF and PPT/PPTX files are allowed.');
      return;
    }

    setPendingFile(file);
    setError(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTitleInput('');
    setPendingFile(null);
    setEditModalItem(null);
  };

  const handleEditClick = (mat: any) => {
    setEditModalItem(mat);
    setTitleInput(mat.title);
    setPendingFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!titleInput.trim()) {
      setError('Please enter a lecture title.');
      return;
    }
    if (!editModalItem && !pendingFile) {
      setError('Please select a file to upload.');
      return;
    }
    if (!selectedModuleId) return;

    setSubmitting(true);
    setError(null);
    
    try {
      if (editModalItem) {
        let fileUrlToUpdate = undefined;
        if (pendingFile) {
           fileUrlToUpdate = `/materials/${Date.now()}_${pendingFile.name}`;
        }
        const { updateMaterial } = await import('@/app/actions/material');
        const res = await updateMaterial(editModalItem.id, titleInput, fileUrlToUpdate);
        
        if (res.success) {
          setSuccess('Material updated successfully!');
          closeModal();
          loadData(true);
        } else {
          setError(res.error || 'Failed to update material');
        }
      } else {
        const dummyUrl = `/materials/${Date.now()}_${pendingFile!.name}`;
        const res = await createMaterial(Number(selectedModuleId), titleInput, dummyUrl);
        if (res.success) {
          setSuccess('Material uploaded successfully!');
          closeModal();
          loadData(true);
        } else {
          setError(res.error || 'Failed to upload material');
        }
      }
    } catch(err) {
      setError('An error occurred during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleView = (mat: any) => {
    setPreviewUrl(mat.fileUrl);
    setViewModalTitle(mat.title);
    setIsViewModalOpen(true);
  };

  const executeDelete = async () => {
    if (!deleteModalItem) return;
    const id = deleteModalItem.id;
    setDeletingId(id);
    const res = await deleteMaterial(id);
    if (res.success) {
      setSuccess('Material deleted successfully.');
      loadData(true);
      setDeleteModalItem(null);
    } else {
      alert(res.error || 'Failed to delete material');
    }
    setDeletingId(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getFileIcon = (url: string) => {
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.endsWith('.ppt') || lowerUrl.endsWith('.pptx')) {
      return <MonitorPlay className="w-5 h-5 text-orange-500" />;
    }
    return <FileText className="w-5 h-5 text-red-500" />;
  };

  const materialsPage = usePagination(materials, selectedModuleId, 6);

  if (!selectedModuleId) {
    return <CoursePrompt role="teacher">Please select a course from the Dashboard to manage academic materials.</CoursePrompt>;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#292a2e]" />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-7xl mx-auto space-y-5 animate-in fade-in duration-700">
      
      {/* Premium Headerpattern */}
      <div className="bg-[#292a2e] p-4 rounded-xl shadow-2xl shadow-blue-900/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-blue-400/20 transition-all duration-700"></div>
        <div className="relative z-10 flex items-center justify-center">
           <div className="text-center">
             <h2 className="text-2xl font-black text-white tracking-tighter italic">Course <span className="text-blue-400">Materials</span></h2>
             <p className="text-stone-300 text-[11px] font-black uppercase tracking-[3px] mt-0.5">Academic Repository • Full Access</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* 2. HERO INTERACTION AREA (ADD MATERIAL) - 5 Columns */}
        <div className="lg:col-span-5 space-y-4">
           <div className="bg-white p-5 rounded-2xl border border-gray-50 shadow-2xl shadow-gray-200/50 relative overflow-hidden flex flex-col items-center text-center">
              <div className="flex flex-col items-center gap-4 mb-8">
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <Plus className="w-6 h-6" />
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-[#292a2e] tracking-tight">{editModalItem ? 'Update' : 'Add'} Material</h3>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Submit New Lecture Content</p>
                 </div>
              </div>

              <div className="space-y-4 w-full">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[3px]">Lecture Title</label>
                    <input 
                      type="text" 
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="e.g. Week 02 - Introduction"
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm font-bold text-[#292a2e] text-center outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-blue-400 transition-all shadow-inner"
                    />
                 </div>

                 <div 
                    onClick={() => document.getElementById('material-upload')?.click()}
                    className={`border-4 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all group relative overflow-hidden flex flex-col items-center justify-center gap-4
                      ${pendingFile ? 'border-green-100 bg-green-50/30' : 'border-gray-100 bg-gray-50/50 hover:bg-white hover:border-blue-200 shadow-inner'}`}
                 >
                    <input type="file" id="material-upload" className="hidden" accept=".pdf,.ppt,.pptx" onChange={handleFileSelection} />
                    
                    {pendingFile ? (
                       <div className="animate-in zoom-in-95">
                          <div className="w-20 h-20 bg-[#292a2e] rounded-3xl flex items-center justify-center text-white mx-auto shadow-2xl mb-4 relative overflow-hidden">
                             <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"></div>
                             {getFileIcon(pendingFile.name)}
                          </div>
                          <p className="text-sm font-black text-[#292a2e] mb-1 truncate max-w-[180px] mx-auto uppercase tracking-tight italic">{pendingFile.name}</p>
                          <button onClick={(e) => { e.stopPropagation(); setPendingFile(null); }} className="text-[10px] font-bold text-red-500 uppercase tracking-[3px] hover:underline">Change File</button>
                       </div>
                    ) : (
                       <>
                          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:shadow-blue-900/10 transition-all border border-gray-50">
                            <Upload className="w-6 h-6 text-gray-300 group-hover:text-blue-500 transition-colors" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-black text-[#292a2e]">Select Payload</p>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">PDF • PPTX • Limit 20MB</p>
                          </div>
                       </>
                    )}
                 </div>

                 {(error || success) && (
                    <div className={`p-5 rounded-2xl animate-in slide-in-from-top-4 border ${
                      success ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      <div className="flex items-center justify-center gap-3">
                        {success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <p className="text-[11px] font-black uppercase tracking-widest">{success || error}</p>
                      </div>
                    </div>
                 )}

                 <div className="flex flex-col gap-3">
                    <button 
                      onClick={handleSubmit}
                      disabled={submitting || !titleInput.trim() || (!editModalItem && !pendingFile)}
                      className="w-full bg-[#292a2e] hover:bg-[#051133] text-white py-4 rounded-2xl text-xs font-black shadow-2xl shadow-blue-900/30 transition-all active:scale-95 disabled:grayscale flex items-center justify-center gap-3"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      {editModalItem ? 'COMMIT UPDATE' : 'SUBMIT MATERIAL'}
                    </button>
                    {editModalItem && (
                      <button 
                        onClick={closeModal}
                        className="w-full bg-gray-50 text-gray-500 py-3 rounded-2xl text-[10px] uppercase tracking-widest font-black hover:bg-gray-100 transition-all"
                      >
                        Cancel
                      </button>
                    )}
                 </div>
              </div>
           </div>
        </div>

        {/* 3. MATERIALS GRID (LIST) - 7 Columns */}
        <div className="lg:col-span-7 space-y-4">
           <div className="flex flex-col items-center justify-center mb-6">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[6px] text-center mb-2">Verified Library Archive</h4>
              <div className="h-[2px] w-16 bg-blue-100 rounded-full"></div>
           </div>

           {materials.length === 0 ? (
             <div className="bg-white border-2 border-dashed border-gray-100 rounded-2xl py-32 flex flex-col items-center justify-center space-y-4">
               <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center grayscale opacity-30 italic">
                 <FileBox className="w-8 h-8" />
               </div>
               <p className="text-[10px] font-black text-gray-300 uppercase tracking-[6px]">Library Empty</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {materialsPage.items.map((mat, index) => (
                 <div key={mat.id} className="bg-white p-5 rounded-2xl border border-gray-50 shadow-sm hover:shadow-2xl hover:border-blue-100 transition-all group overflow-hidden relative flex flex-col items-center text-center">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                       <ArrowRight className="w-5 h-5 text-blue-100" />
                    </div>
                    
                    <div className="w-20 h-20 bg-gray-50 rounded-[28px] flex items-center justify-center group-hover:bg-[#292a2e] group-hover:text-white transition-all shadow-inner mb-6 relative overflow-hidden">
                       <div className="absolute inset-0 bg-blue-50 group-hover:hidden opacity-20"></div>
                       {getFileIcon(mat.fileUrl)}
                    </div>
                    
                    <div className="flex flex-col items-center gap-1 mb-8">
                       <h5 className="text-base font-black text-[#292a2e] uppercase tracking-tight group-hover:text-blue-600 transition-colors italic">{mat.title}</h5>
                       <div className="flex flex-col items-center gap-2 mt-2">
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-[3px]">{formatDate(mat.createdAt)}</span>
                          <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[9px] font-black rounded-lg uppercase tracking-widest truncate max-w-[200px]">{mat.fileUrl.split('/').pop()}</span>
                       </div>
                    </div>

                    <div className="flex items-center justify-center gap-4 w-full mt-auto pt-6 border-t border-gray-50">
                       <button 
                         onClick={() => handleView(mat)}
                         className="flex items-center gap-2 text-[10px] font-black text-[#292a2e] hover:text-blue-600 transition-colors uppercase tracking-[3px]"
                       >
                         <Eye className="w-5 h-5" /> View
                       </button>
                       
                       <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleEditClick(mat)}
                            className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => setDeleteModalItem(mat)}
                            className="p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                       </div>
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>
      {materialsPage.controls}

      {/* Footer Branding */}
      <div className="pt-6 flex flex-col items-center justify-center gap-2">
        <div className="h-[1px] w-24 bg-gray-100"></div>
        <p className="text-[9px] font-black text-gray-300 uppercase tracking-[12px] text-center pl-[12px]">
          SZABIST CLOUD PORTAL
        </p>
      </div>

      {/* --- MODALS --- */}
      <DocumentViewer url={previewUrl} onClose={() => { setPreviewUrl(null); setIsViewModalOpen(false); }} />

      {/* DELETE CONFIRMATION */}
      {deleteModalItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#292a2e]/60 backdrop-blur-md animate-in fade-in" onClick={() => setDeleteModalItem(null)}></div>
          <div className="relative bg-white w-full max-w-sm rounded-[48px] p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-gray-100 animate-in zoom-in-95 duration-200 flex flex-col items-center text-center">
             <div className="w-24 h-24 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-red-100/30">
                <Trash2 className="w-12 h-12" />
             </div>
             <h3 className="text-2xl font-black text-[#292a2e] mb-2">Erase Material?</h3>
             <p className="text-gray-500 text-sm font-bold mb-10 leading-relaxed px-4 text-center">The selected lecture resource will be permanently removed.</p>
             <div className="flex gap-4 w-full">
                <button onClick={() => setDeleteModalItem(null)} className="flex-1 py-4 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-500 text-xs font-black transition-all">Cancel</button>
                <button onClick={executeDelete} disabled={deletingId !== null} className="flex-1 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-xl shadow-red-600/30 transition-all flex items-center justify-center gap-2">
                   {deletingId !== null ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm'}
                </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
}
