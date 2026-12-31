'use client';

import { DataSkeleton, ValueSkeleton } from '@/components/ui/DataSkeleton';
import { notify } from '@/lib/notify';
import { usePagination } from '@/components/ui/usePagination';
import { useState, useTransition } from 'react';
import { addCourse, updateCourse, deleteCourse } from '@/app/actions/course';
import { Search, Plus, Pencil, Trash2, X, BookOpen, Clock, Loader2 } from 'lucide-react';
import ConfirmModal from '@/components/ConfirmModal';

type Course = {
  id: number;
  code: string;
  name: string;
  prerequisite: string;
  creditHours: number;
};

export default function AddCourseClient({ initialCourses, loading = false }: { loading?: boolean; initialCourses: Course[] }) {

  const [courses, setCourses] = useState(initialCourses);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const filtered = initialCourses.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  const page = usePagination(filtered, search);

  const handleAdd = (formData: FormData) => {
    setErrorMsg(''); setSuccessMsg('');
    startTransition(async () => {
      const result = await notify(addCourse(null, formData), 'Course added.');
      if (result?.error) { setErrorMsg(result.error); }
      else {
        setShowModal(false);
      }
    });
  };

  const handleUpdate = (formData: FormData) => {
    if (!editingCourse) return;
    setErrorMsg(''); setSuccessMsg('');
    startTransition(async () => {
      const result = await notify(updateCourse(editingCourse.id, formData), 'Course updated.');
      if (result?.error) { setErrorMsg(result.error); }
      else {
        setEditingCourse(null);
      }
    });
  };

  const handleDelete = () => {
    if (!deletingId) return;
    startTransition(async () => {
      const result = await notify(deleteCourse(deletingId), 'Course deleted.');
      if (result.error) return;
      setDeletingId(null); setShowConfirm(false);
    });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', fontSize: 14,
    border: '1.5px solid #e2e8f0', borderRadius: 10, outline: 'none',
    background: '#f8fafc', color: '#1e293b', boxSizing: 'border-box',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 700, color: '#475569',
    marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em',
  };

  return (
    <div style={{ maxWidth: 1060, margin: '0 auto', boxSizing: 'border-box' }}>

      {/* ── Hero Header ── */}
      <div style={{
        background: '#071a4a',
        borderRadius: 12, padding: '9px 14px', marginBottom: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 14,
        boxShadow: '0 8px 32px rgba(7,26,74,0.22)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -40, top: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: 60, bottom: -60, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 13, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.18)' }}>
            <BookOpen size={24} color="#fff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>Academic Courses</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>Manage curriculum &amp; course registry</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 12, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={15} color="rgba(255,255,255,0.8)" />
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
              {loading ? <ValueSkeleton /> : initialCourses.length} {initialCourses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#ffffff', color: '#071a4a', border: 'none', borderRadius: 12,
              padding: '10px 20px', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 2px 12px rgba(7,26,74,0.2)',
              transition: 'transform 0.15s, box-shadow 0.15s', whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(7,26,74,0.28)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 2px 12px rgba(7,26,74,0.2)'; }}
          >
            <Plus size={16} /> Create Course
          </button>
        </div>
      </div>

      {/* ── Search Bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
          {loading ? <ValueSkeleton /> : filtered.length === initialCourses.length
            ? `${initialCourses.length} courses`
            : `${filtered.length} of ${initialCourses.length} results`}
        </p>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by code or name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              paddingLeft: 36, paddingRight: search ? 36 : 14,
              paddingTop: 9, paddingBottom: 9,
              fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 10,
              outline: 'none', background: '#fff', color: '#1e293b',
              width: 240, boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            }}
            onFocus={e => (e.target.style.borderColor = '#071a4a')}
            onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
          />
          {search && (
            <button onClick={() => setSearch('')}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 2 }}>
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Table Card ── */}
      <div style={{ background: '#ffffff', borderRadius: 16, border: '1px solid #e8edf4', boxShadow: '0 2px 16px rgba(7,26,74,0.07)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
            <thead>
              <tr style={{ background: '#071a4a' }}>
                {[
                  { label: 'Course Code', align: 'center' },
                  { label: 'Course Name', align: 'left' },
                  { label: 'Pre-requisite', align: 'left' },
                  { label: 'Credit Hours', align: 'left' },
                  { label: 'Actions', align: 'center' },
                ].map((h) => (
                  <th key={h.label} style={{
                    padding: '9px 14px',
                    textAlign: h.align as 'center' | 'left',
                    fontSize: 11, fontWeight: 700, color: '#ffffff',
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                    border: '1px solid #0f2d7a', whiteSpace: 'nowrap',
                  }}>
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={5}><DataSkeleton /></td></tr> : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '56px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen size={24} color="#cbd5e1" />
                      </div>
                      <p style={{ margin: 0, fontSize: 14, color: '#94a3b8', fontWeight: 500 }}>No courses found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                page.items.map((course) => (
                  <tr key={course.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f8fafd')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    {/* Course Code Badge */}
                    <td style={{ padding: '9px 14px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                      <span style={{
                        display: 'inline-block', padding: '4px 12px', borderRadius: 8,
                        background: 'linear-gradient(135deg, #e8edf7, #dde4f0)',
                        color: '#071a4a', fontSize: 12, fontWeight: 700,
                        border: '1px solid #c7d2e7', letterSpacing: '0.04em',
                      }}>
                        {course.code}
                      </span>
                    </td>
                    {/* Course Name */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{course.name}</p>
                    </td>
                    {/* Pre-requisite */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: (!course.prerequisite || course.prerequisite === 'Null') ? '#cbd5e1' : '#475569', fontStyle: (!course.prerequisite || course.prerequisite === 'Null') ? 'italic' : 'normal' }}>
                        {(!course.prerequisite || course.prerequisite === 'Null') ? 'None' : course.prerequisite}
                      </span>
                    </td>
                    {/* Credit Hours */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={13} color="#94a3b8" />
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>{course.creditHours} hrs</span>
                      </div>
                    </td>
                    {/* Actions */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        <button
                          onClick={() => { setEditingCourse(course); setErrorMsg(''); setSuccessMsg(''); }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '7px 14px', borderRadius: 8, border: '1.5px solid #c7d2e7',
                            background: '#fff', color: '#071a4a', fontSize: 12, fontWeight: 600,
                            cursor: 'pointer', transition: 'all 0.15s',
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#071a4a'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#071a4a'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fff'; (e.currentTarget as HTMLButtonElement).style.color = '#071a4a'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#c7d2e7'; }}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          onClick={() => { setDeletingId(course.id); setShowConfirm(true); }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '7px 14px', borderRadius: 8, border: '1.5px solid #fecaca',
                            background: '#fff5f5', color: '#dc2626', fontSize: 12, fontWeight: 600,
                            cursor: 'pointer', transition: 'all 0.15s',
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#dc2626'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#dc2626'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fff5f5'; (e.currentTarget as HTMLButtonElement).style.color = '#dc2626'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#fecaca'; }}
                        >
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && (page.controls ?? (
          <p className="border-t border-stone-100 px-4 py-2 text-xs text-stone-600">{filtered.length} {filtered.length === 1 ? "record" : "records"}</p>
        ))}
      </div>

      {/* ══ Create / Edit Modal ══ */}
      {(showModal || editingCourse) && (
        <div role="dialog" aria-modal="true" onClick={event => { if (event.target === event.currentTarget) { setShowModal(false); setEditingCourse(null); } }} style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(7,26,74,0.45)', backdropFilter: 'blur(6px)', padding: 16 }}>
          <div style={{ background: '#ffffff', borderRadius: 20, boxShadow: '0 25px 60px rgba(7,26,74,0.18)', width: '100%', maxWidth: 480, overflow: 'hidden' }}>
            {/* Modal Header */}
            <div style={{ background: '#071a4a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BookOpen size={17} color="#fff" />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>{editingCourse ? 'Edit Course' : 'Register New Course'}</h2>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Academic curriculum registration</p>
                </div>
              </div>
              <button onClick={() => { setShowModal(false); setEditingCourse(null); }}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff' }}>
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form action={editingCourse ? handleUpdate : handleAdd} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {errorMsg && <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, fontSize: 13, color: '#dc2626' }}>{errorMsg}</div>}
              {successMsg && <div style={{ padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13, color: '#16a34a', fontWeight: 500 }}>✓ {successMsg}</div>}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Course Code</label>
                  <input name="code" type="text" required defaultValue={editingCourse?.code} placeholder="e.g. CSC 3202" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Credit Hours</label>
                  <input name="creditHours" type="number" required defaultValue={editingCourse?.creditHours} placeholder="3" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Course Name</label>
                <input name="name" type="text" required defaultValue={editingCourse?.name} placeholder="e.g. Design and Analysis of Algorithm" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div>
                <label style={labelStyle}>
                  Pre-requisite <span style={{ fontWeight: 400, color: '#94a3b8', textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
                </label>
                <input name="prerequisite" type="text" defaultValue={editingCourse?.prerequisite || ''} placeholder="Leave blank if none" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => { setShowModal(false); setEditingCourse(null); }}
                  style={{ flex: 1, padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 13, fontWeight: 600, color: '#64748b', background: '#fff', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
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
                  {isPending
                    ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
                    : (editingCourse ? 'Save Changes' : 'Confirm Entry')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => { setShowConfirm(false); setDeletingId(null); }}
        onConfirm={handleDelete}
        isPending={isPending}
        title="Delete Course?"
        message="Are you sure you want to remove this course from the list? All associated records might be affected."
        confirmText="Remove Course"
        type="danger"
      />
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
