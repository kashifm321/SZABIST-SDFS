'use client';

import { DataSkeleton, ValueSkeleton } from '@/components/ui/DataSkeleton';
import { notify } from '@/lib/notify';
import { usePagination } from '@/components/ui/usePagination';
import { useState, useTransition, useRef } from 'react';
import { addFaculty, deleteFaculty, updateFaculty } from '@/app/actions/faculty';
import { Search, Plus, Pencil, Trash2, X, Loader2, AlertTriangle, Eye, EyeOff, Users, GraduationCap } from 'lucide-react';
import ConfirmModal from '@/components/ConfirmModal';

type Faculty = {
  id: number;
  name: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
};

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function AvatarBadge({ firstName, lastName, index }: { firstName: string; lastName: string; index: number }) {
  const colors = [
    { bg: '#e8edf7', text: '#071a4a' },
    { bg: '#e8f4fd', text: '#0369a1' },
    { bg: '#f0fdf4', text: '#166534' },
    { bg: '#faf5ff', text: '#6b21a8' },
    { bg: '#fff7ed', text: '#9a3412' },
  ];
  const color = colors[index % colors.length];
  return (
    <div
      style={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        background: color.bg,
        color: color.text,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: 13,
        flexShrink: 0,
        border: `1.5px solid ${color.text}22`,
      }}
    >
      {getInitials(firstName, lastName)}
    </div>
  );
}

export default function ManageFacultyClient({ faculty, loading = false }: { loading?: boolean; faculty: Faculty[] }) {

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const editFormRef = useRef<HTMLFormElement>(null);

  const query = search.trim().toLowerCase();
  const filtered = faculty.filter(f =>
    `${f.firstName} ${f.lastName}`.toLowerCase().includes(query) ||
    f.email.toLowerCase().includes(query)
  );

  const page = usePagination(filtered, search);

  const handleAdd = (formData: FormData) => {
    setErrorMsg('');
    setSuccessMsg('');
    startTransition(async () => {
      const result = await notify(addFaculty(null, formData), 'Faculty added.');
      if (result?.error) {
        setErrorMsg(result.error);
      } else {
        formRef.current?.reset();
        setShowModal(false);
      }
    });
  };

  const handleUpdate = (formData: FormData) => {
    if (!editingFaculty) return;
    setErrorMsg('');
    setSuccessMsg('');
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    startTransition(async () => {
      const result = await notify(updateFaculty(editingFaculty.id, firstName, lastName, email), 'Faculty updated.');
      if (result?.error) {
        setErrorMsg(result.error);
      } else {
        setEditingFaculty(null);
      }
    });
  };

  const handleDelete = () => {
    if (!deletingId) return;
    setErrorMsg('');
    startTransition(async () => {
      const result = await notify(deleteFaculty(deletingId), 'Faculty deleted.');
      if (result?.error) {
        setErrorMsg(result.error);
        setShowConfirm(false);
        setDeletingId(null);
      } else {
        setDeletingId(null);
        setShowConfirm(false);

      }
    });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    fontSize: 14,
    border: '1.5px solid #e2e8f0',
    borderRadius: 10,
    outline: 'none',
    background: '#f8fafc',
    color: '#1e293b',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 12,
    fontWeight: 600,
    color: '#475569',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };

  const modalOverlay: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(7, 26, 74, 0.45)',
    backdropFilter: 'blur(6px)',
    padding: 16,
  };

  const modalBox: React.CSSProperties = {
    background: '#ffffff',
    borderRadius: 12,
    boxShadow: '0 25px 60px rgba(7,26,74,0.18), 0 8px 20px rgba(0,0,0,0.08)',
    width: '100%',
    maxWidth: 460,
    overflow: 'hidden',
  };

  return (
    <div>
      {errorMsg && (
        <div role="alert" className="mb-3 flex items-center gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          <AlertTriangle size={17} />
          <span className="flex-1">{errorMsg}</span>
          <button aria-label="Dismiss error" onClick={() => setErrorMsg('')}><X size={16} /></button>
        </div>
      )}

      <section className="surface overflow-hidden" aria-label="Faculty directory">
        <div className="flex flex-wrap items-center gap-3 p-3 sm:px-4">
          <div className="mr-auto flex items-center gap-2 text-[#071a4a]">
            <Users size={18} />
            <h2 className="text-sm font-semibold">Faculty</h2>
            <span aria-live="polite" className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-blue-900">
              {loading ? <ValueSkeleton /> : query ? `${filtered.length} of ${faculty.length}` : faculty.length}
            </span>
          </div>
          <label className="relative order-last w-full sm:order-none sm:w-60">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="search" aria-label="Search faculty" placeholder="Search by name or email"
              value={search} onChange={e => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-2 text-[13px] placeholder:text-slate-500" />
          </label>
          <button type="button" onClick={() => { setShowModal(true); setErrorMsg(''); setSuccessMsg(''); }}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#071a4a] px-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#153875]">
            <Plus size={16} /> Add Faculty
          </button>
        </div>

        {loading ? <DataSkeleton /> : filtered.length === 0 ? (
          <div className="flex flex-col items-center border-t border-slate-200 px-4 py-7 text-center">
            <span className="mb-2 rounded-xl bg-blue-50 p-2.5 text-[#214b96]">
              {query ? <Search size={22} /> : <GraduationCap size={22} />}
            </span>
            <h3 className="text-sm font-semibold text-[#071a4a]">{query ? 'No matching faculty' : 'No faculty members yet'}</h3>
            {query ? (
              <button onClick={() => setSearch('')} className="mt-1 text-sm font-medium text-blue-700 hover:underline">Clear search</button>
            ) : (
              <p className="mt-1 text-[13px] text-slate-600">Use Add Faculty to create the first account.</p>
            )}
          </div>
        ) : (
          <table className="w-full table-fixed text-left text-[13px]" aria-label="Faculty members">
            <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="hidden w-14 px-4 sm:table-cell">#</th>
                <th className="px-4">Faculty member</th>
                <th className="hidden px-4 md:table-cell">Email</th>
                <th className="hidden w-28 px-4 lg:table-cell">Role</th>
                <th className="w-24 px-4 text-right sm:w-44">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {page.items.map((f, idx) => (
                <tr key={f.id} className="hover:bg-blue-50/50">
                  <td className="hidden px-4 tabular-nums text-slate-500 sm:table-cell">{page.offset + idx + 1}</td>
                  <td className="px-4">
                    <div className="flex items-center gap-2.5">
                      <AvatarBadge firstName={f.firstName} lastName={f.lastName} index={page.offset + idx} />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{f.firstName} {f.lastName}</p>
                        <p className="text-xs text-slate-600 md:hidden">{f.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 text-slate-600 md:table-cell">{f.email}</td>
                  <td className="hidden px-4 lg:table-cell"><span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-900">Faculty</span></td>
                  <td className="px-4">
                    <div className="flex justify-end gap-1">
                      <button aria-label={`Edit ${f.name}`} title="Edit faculty member"
                        onClick={() => { setEditingFaculty(f); setErrorMsg(''); setSuccessMsg(''); }}
                        className="flex items-center gap-1.5 rounded-md p-2 text-[#214b96] hover:bg-blue-100">
                        <Pencil size={14} /><span className="hidden sm:inline">Edit</span>
                      </button>
                      <button aria-label={`Remove ${f.name}`} title="Remove faculty member"
                        onClick={() => { setDeletingId(f.id); setShowConfirm(true); }}
                        disabled={deletingId === f.id && isPending}
                        className="flex items-center gap-1.5 rounded-md p-2 text-red-700 hover:bg-red-50 disabled:opacity-50">
                        <Trash2 size={14} /><span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {page.controls}
      </section>

      {/* ══ Add Faculty Modal ══ */}
      {showModal && (
        <div role="dialog" aria-modal="true" onClick={event => { if (event.target === event.currentTarget) { setShowModal(false); } }} style={modalOverlay}>
          <div style={modalBox}>
            {/* Modal Header */}
            <div style={{
              background: '#071a4a',
              padding: '20px 24px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: 'rgba(255,255,255,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Plus size={18} color="#fff" />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>Add Faculty Member</h2>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Create a new faculty account</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff' }}>
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <form ref={formRef} action={handleAdd} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {errorMsg && (
                <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, fontSize: 13, color: '#dc2626' }}>
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div style={{ padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13, color: '#16a34a', fontWeight: 500 }}>
                  ✓ {successMsg}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input name="firstName" type="text" required placeholder="e.g. Ahmed" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" type="text" required placeholder="e.g. Khan" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input name="email" type="email" required placeholder="teacher@szabist.edu.pk" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div>
                <label style={labelStyle}>
                  Initial Password <span style={{ fontWeight: 400, color: '#94a3b8', textTransform: 'none', letterSpacing: 0 }}>(faculty will change on first login)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required minLength={6}
                    placeholder="Min. 6 characters"
                    style={{ ...inputStyle, paddingRight: 42 }}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                    }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setShowModal(false)}
                  style={{
                    flex: 1, padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10,
                    fontSize: 13, fontWeight: 600, color: '#64748b', background: '#fff',
                    cursor: 'pointer', transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                >
                  Cancel
                </button>
                <button type="submit" disabled={isPending}
                  style={{
                    flex: 1, padding: '11px', borderRadius: 10, border: 'none',
                    fontSize: 13, fontWeight: 700, color: '#fff',
                    background: isPending ? '#c7d2e7' : '#071a4a',
                    cursor: isPending ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    transition: 'opacity 0.15s',
                  }}>
                  {isPending ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Adding…</> : '+ Add Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ Edit Faculty Modal ══ */}
      {editingFaculty && (
        <div role="dialog" aria-modal="true" onClick={event => { if (event.target === event.currentTarget) { setEditingFaculty(null); } }} style={modalOverlay}>
          <div style={modalBox}>
            <div style={{
              background: '#071a4a',
              padding: '20px 24px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: 'rgba(255,255,255,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Pencil size={17} color="#fff" />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>Edit Faculty Member</h2>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                    Updating: {editingFaculty.firstName} {editingFaculty.lastName}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingFaculty(null)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff' }}>
                <X size={16} />
              </button>
            </div>

            <form ref={editFormRef} action={handleUpdate} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {errorMsg && (
                <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, fontSize: 13, color: '#dc2626' }}>
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div style={{ padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13, color: '#16a34a', fontWeight: 500 }}>
                  ✓ {successMsg}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input name="firstName" type="text" required defaultValue={editingFaculty.firstName} style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" type="text" required defaultValue={editingFaculty.lastName} style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input name="email" type="email" required defaultValue={editingFaculty.email} style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setEditingFaculty(null)}
                  style={{
                    flex: 1, padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10,
                    fontSize: 13, fontWeight: 600, color: '#64748b', background: '#fff',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                >
                  Cancel
                </button>
                <button type="submit" disabled={isPending}
                  style={{
                    flex: 1, padding: '11px', borderRadius: 10, border: 'none',
                    fontSize: 13, fontWeight: 700, color: '#fff',
                    background: isPending ? '#c7d2e7' : '#071a4a',
                    cursor: isPending ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}>
                  {isPending ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ Delete Confirm Modal ══ */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => { setShowConfirm(false); setDeletingId(null); }}
        onConfirm={handleDelete}
        isPending={isPending}
        title="Confirm Deletion"
        message="Are you sure you want to delete this faculty member? This action cannot be revoked."
        confirmText="Remove Now"
        type="danger"
      />

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
