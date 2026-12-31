'use client';

import { DataSkeleton, ValueSkeleton } from '@/components/ui/DataSkeleton';
import { notify } from '@/lib/notify';
import { usePagination } from '@/components/ui/usePagination';
import { useState, useTransition, useRef } from 'react';
import { addStudent, deleteStudent, updateStudent } from '@/app/actions/student';
import { Search, Plus, Pencil, Trash2, X, Loader2, Eye, EyeOff, Users, BookUser, Mail, Hash, AlertTriangle } from 'lucide-react';
import ConfirmModal from '@/components/ConfirmModal';

type Student = {
  id: number;
  name: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  registrationNumber?: string;
};

function getInitials(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

function AvatarBadge({ firstName, lastName, index }: { firstName: string; lastName: string; index: number }) {
  const palettes = [
    { bg: '#f0fdf4', text: '#166534' },
    { bg: '#eff6ff', text: '#1e40af' },
    { bg: '#faf5ff', text: '#6b21a8' },
    { bg: '#fff7ed', text: '#9a3412' },
    { bg: '#f0f9ff', text: '#0369a1' },
  ];
  const c = palettes[index % palettes.length];
  return (
    <div style={{
      width: 36, height: 36, borderRadius: '50%',
      background: c.bg, color: c.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: 13, flexShrink: 0,
      border: `1.5px solid ${c.text}22`,
    }}>
      {getInitials(firstName, lastName)}
    </div>
  );
}

export default function ManageStudentsClient({ students, loading = false }: { loading?: boolean; students: Student[] }) {

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const editFormRef = useRef<HTMLFormElement>(null);

  const filtered = students.filter(
    (s) =>
      s.firstName.toLowerCase().includes(search.toLowerCase()) ||
      s.lastName.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.registrationNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const page = usePagination(filtered, search);

  const handleAdd = (formData: FormData) => {
    setErrorMsg(''); setSuccessMsg('');
    startTransition(async () => {
      const result = await notify(addStudent(null, formData), 'Student added.');
      if (result?.error) { setErrorMsg(result.error); }
      else {
        formRef.current?.reset();
        setShowModal(false);
      }
    });
  };

  const handleUpdate = (formData: FormData) => {
    if (!editingStudent) return;
    setErrorMsg(''); setSuccessMsg('');
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const registrationNumber = formData.get('registrationNumber') as string;
    startTransition(async () => {
      const result = await notify(updateStudent(editingStudent.id, firstName, lastName, email, registrationNumber), 'Student updated.');
      if (result?.error) { setErrorMsg(result.error); }
      else {
        setEditingStudent(null);
      }
    });
  };

  const handleDelete = () => {
    if (!deletingId) return;
    startTransition(async () => {
      const result = await notify(deleteStudent(deletingId), 'Student deleted.');
      if (!result.success) return;
      setDeletingId(null); setShowConfirm(false);
    });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', fontSize: 14,
    border: '1.5px solid #e2e8f0', borderRadius: 10, outline: 'none',
    background: '#f8fafc', color: '#1e293b',
    transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 700, color: '#475569',
    marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em',
  };

  const modalOverlay: React.CSSProperties = {
    position: 'fixed', inset: 0, zIndex: 50,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(7,26,74,0.45)', backdropFilter: 'blur(6px)', padding: 16,
  };

  const modalBox: React.CSSProperties = {
    background: '#ffffff', borderRadius: 12,
    boxShadow: '0 25px 60px rgba(7,26,74,0.18), 0 8px 20px rgba(0,0,0,0.08)',
    width: '100%', maxWidth: 480, overflow: 'hidden',
  };

  const modalHeader = (
    <div style={{
      background: '#071a4a',
      padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'rgba(255,255,255,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <BookUser size={17} color="#fff" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>Add Student</h2>
          <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Create a new student account</p>
        </div>
      </div>
      <button onClick={() => setShowModal(false)}
        style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff' }}>
        <X size={16} />
      </button>
    </div>
  );

  return (
    <div style={{ maxWidth: 1060, margin: '0 auto', boxSizing: 'border-box' }}>

      {/* ── Hero Header ── */}
      <div style={{
        background: '#071a4a',
        borderRadius: 12, padding: '9px 14px', marginBottom: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16,
        boxShadow: '0 8px 32px rgba(7,26,74,0.22)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -40, top: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: 60, bottom: -60, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 14,
            background: 'rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.18)',
          }}>
            <BookUser size={26} color="#fff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>
              Student Management
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>
              Manage all student accounts &amp; enrollments
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 12, padding: '8px 16px',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <Users size={16} color="rgba(255,255,255,0.8)" />
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
              {loading ? <ValueSkeleton /> : students.length} {students.length === 1 ? 'Student' : 'Students'}
            </span>
          </div>
          <button
            onClick={() => { setShowModal(true); setErrorMsg(''); setSuccessMsg(''); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#ffffff', color: '#071a4a',
              border: 'none', borderRadius: 12,
              padding: '10px 20px', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 2px 12px rgba(7,26,74,0.2)',
              transition: 'transform 0.15s, box-shadow 0.15s', whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(7,26,74,0.28)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 2px 12px rgba(7,26,74,0.2)'; }}
          >
            <Plus size={16} /> Add Student
          </button>
        </div>
      </div>

      {/* ── Error Banner ── */}
      {errorMsg && (
        <div style={{
          marginBottom: 20, padding: '9px 14px',
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AlertTriangle size={17} color="#fff" />
          </div>
          <span style={{ fontSize: 13, color: '#b91c1c', fontWeight: 500, flex: 1 }}>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c', padding: 4 }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* ── Search Bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
          {loading ? <ValueSkeleton /> : filtered.length === students.length
            ? `${students.length} students`
            : `${filtered.length} of ${students.length} results`}
        </p>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by name, email or reg #…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              paddingLeft: 36, paddingRight: search ? 36 : 14,
              paddingTop: 9, paddingBottom: 9,
              fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 10,
              outline: 'none', background: '#fff', color: '#1e293b',
              width: 260, boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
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
      <div style={{
        background: '#ffffff', borderRadius: 16,
        border: '1px solid #e8edf4',
        boxShadow: '0 2px 16px rgba(7,26,74,0.07)',
        overflow: 'hidden',
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
            <thead>
              <tr style={{ background: '#071a4a' }}>
                {['#', 'Student', 'Reg No.', 'Email', 'Role', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '9px 14px',
                    textAlign: i === 5 ? 'center' : 'left',
                    fontSize: 11, fontWeight: 700, color: '#ffffff',
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                    border: '1px solid #0f2d7a', whiteSpace: 'nowrap',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={6}><DataSkeleton /></td></tr> : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '56px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Users size={24} color="#cbd5e1" />
                      </div>
                      <p style={{ margin: 0, fontSize: 14, color: '#94a3b8', fontWeight: 500 }}>
                        {students.length === 0 ? 'No students added yet.' : 'No results match your search.'}
                      </p>
                      {search && (
                        <button onClick={() => setSearch('')} style={{ fontSize: 13, color: '#071a4a', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}>
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                page.items.map((s, idx) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f8fafd')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    {/* # */}
                    <td style={{ padding: '9px 14px', fontSize: 12, color: '#94a3b8', fontWeight: 600, width: 48, border: '1px solid #e2e8f0' }}>{page.offset + idx + 1}</td>
                    {/* Student + Avatar */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <AvatarBadge firstName={s.firstName} lastName={s.lastName} index={page.offset + idx} />
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{s.firstName} {s.lastName}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>Student</div>
                        </div>
                      </div>
                    </td>
                    {/* Reg No */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Hash size={12} color="#94a3b8" />
                        <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>
                          {s.registrationNumber || <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>N/A</span>}
                        </span>
                      </div>
                    </td>
                    {/* Email */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <Mail size={13} color="#94a3b8" />
                        <span style={{ fontSize: 13, color: '#475569' }}>{s.email}</span>
                      </div>
                    </td>
                    {/* Role Badge */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '4px 12px', borderRadius: 20,
                        background: 'linear-gradient(135deg, #dcfce7, #f0fdf4)',
                        color: '#166534', fontSize: 11, fontWeight: 700,
                        border: '1px solid #bbf7d0', letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                      }}>
                        <BookUser size={11} />
                        STUDENT
                      </span>
                    </td>
                    {/* Actions */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        <button
                          onClick={() => { setEditingStudent(s); setErrorMsg(''); setSuccessMsg(''); }}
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
                          onClick={() => { setDeletingId(s.id); setShowConfirm(true); }}
                          disabled={deletingId === s.id && isPending}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '7px 14px', borderRadius: 8, border: '1.5px solid #fecaca',
                            background: '#fff5f5', color: '#dc2626', fontSize: 12, fontWeight: 600,
                            cursor: 'pointer', transition: 'all 0.15s',
                            opacity: (deletingId === s.id && isPending) ? 0.6 : 1,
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

      {/* ══ Add Student Modal ══ */}
      {showModal && (
        <div role="dialog" aria-modal="true" onClick={event => { if (event.target === event.currentTarget) { setShowModal(false); } }} style={modalOverlay}>
          <div style={modalBox}>
            {modalHeader}
            <form ref={formRef} action={handleAdd} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {errorMsg && <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, fontSize: 13, color: '#dc2626' }}>{errorMsg}</div>}
              {successMsg && <div style={{ padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13, color: '#16a34a', fontWeight: 500 }}>✓ {successMsg}</div>}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input name="firstName" type="text" required placeholder="e.g. Ali" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" type="text" required placeholder="e.g. Ahmed" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Registration Number</label>
                <input name="registrationNumber" type="text" required placeholder="e.g. 2021-MSCS-001" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input name="email" type="email" required placeholder="student@szabist-isb.edu.pk" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div>
                <label style={labelStyle}>
                  Password <span style={{ fontWeight: 400, color: '#94a3b8', textTransform: 'none', letterSpacing: 0 }}>(student will change on first login)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input name="password" type={showPassword ? 'text' : 'password'} required minLength={6}
                    placeholder="Min. 6 characters" style={{ ...inputStyle, paddingRight: 42 }}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                  <button type="button" tabIndex={-1} onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setShowModal(false)}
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
                  {isPending ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Adding…</> : '+ Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ Edit Student Modal ══ */}
      {editingStudent && (
        <div role="dialog" aria-modal="true" onClick={event => { if (event.target === event.currentTarget) { setEditingStudent(null); } }} style={modalOverlay}>
          <div style={modalBox}>
            <div style={{
              background: '#071a4a',
              padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Pencil size={17} color="#fff" />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>Edit Student</h2>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Updating: {editingStudent.firstName} {editingStudent.lastName}</p>
                </div>
              </div>
              <button onClick={() => setEditingStudent(null)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff' }}>
                <X size={16} />
              </button>
            </div>

            <form ref={editFormRef} action={handleUpdate} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {errorMsg && <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, fontSize: 13, color: '#dc2626' }}>{errorMsg}</div>}
              {successMsg && <div style={{ padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13, color: '#16a34a', fontWeight: 500 }}>✓ {successMsg}</div>}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input name="firstName" type="text" required defaultValue={editingStudent.firstName} style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" type="text" required defaultValue={editingStudent.lastName} style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Registration Number</label>
                <input name="registrationNumber" type="text" required defaultValue={editingStudent.registrationNumber} style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input name="email" type="email" required defaultValue={editingStudent.email} style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#071a4a'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setEditingStudent(null)}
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
                  {isPending ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</> : 'Save Changes'}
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
        title="Confirm Deletion"
        message="Are you sure you want to delete this student? This action cannot be revoked."
        confirmText="Remove Now"
        type="danger"
      />

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
