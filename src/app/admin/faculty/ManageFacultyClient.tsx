'use client';

import { usePagination } from '@/components/ui/usePagination';
import { useState, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { addFaculty, deleteFaculty, updateFaculty } from '@/app/actions/faculty';
import { Search, Plus, Pencil, Trash2, X, Loader2, AlertTriangle, Eye, EyeOff, Users, GraduationCap, Mail } from 'lucide-react';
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
    { bg: '#e8edf7', text: '#292a2e' },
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

export default function ManageFacultyClient({ faculty }: { faculty: Faculty[] }) {
  const router = useRouter();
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

  const filtered = faculty.filter(
    (f) =>
      f.firstName.toLowerCase().includes(search.toLowerCase()) ||
      f.lastName.toLowerCase().includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase())
  );

  const page = usePagination(filtered, search);

  const handleAdd = (formData: FormData) => {
    setErrorMsg('');
    setSuccessMsg('');
    startTransition(async () => {
      const result = await addFaculty(null, formData);
      if (result?.error) {
        setErrorMsg(result.error);
      } else {
        setSuccessMsg('Faculty member added successfully!');
        formRef.current?.reset();
        setTimeout(() => {
          setShowModal(false);
          setSuccessMsg('');
          router.refresh();
        }, 1200);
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
      const result = await updateFaculty(editingFaculty.id, firstName, lastName, email);
      if (result?.error) {
        setErrorMsg(result.error);
      } else {
        setSuccessMsg('Faculty member updated successfully!');
        setTimeout(() => {
          setEditingFaculty(null);
          setSuccessMsg('');
          router.refresh();
        }, 1200);
      }
    });
  };

  const handleDelete = () => {
    if (!deletingId) return;
    setErrorMsg('');
    startTransition(async () => {
      const result = await deleteFaculty(deletingId);
      if (result?.error) {
        setErrorMsg(result.error);
        setShowConfirm(false);
        setDeletingId(null);
      } else {
        setDeletingId(null);
        setShowConfirm(false);
        router.refresh();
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
    <div style={{ maxWidth: 1060, margin: '0 auto', boxSizing: 'border-box' }}>

      {/* ── Hero Header ── */}
      <div style={{
        background: '#292a2e',
        borderRadius: 20,
        padding: '9px 14px',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        boxShadow: '0 8px 32px rgba(7,26,74,0.22)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background decoration */}
        <div style={{
          position: 'absolute', right: -40, top: -40,
          width: 200, height: 200, borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', right: 60, bottom: -60,
          width: 160, height: 160, borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)', pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 14,
            background: 'rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.18)',
          }}>
            <GraduationCap size={26} color="#fff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>
              Faculty Management
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>
              Manage all faculty members &amp; their accounts
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Stats pill */}
          <div style={{
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 12,
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <Users size={16} color="rgba(255,255,255,0.8)" />
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
              {faculty.length} {faculty.length === 1 ? 'Member' : 'Members'}
            </span>
          </div>

          {/* Add button */}
          <button
            onClick={() => { setShowModal(true); setErrorMsg(''); setSuccessMsg(''); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#ffffff', color: '#292a2e',
              border: 'none', borderRadius: 12,
              padding: '10px 20px', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 2px 12px rgba(7,26,74,0.2)',
              transition: 'transform 0.15s, box-shadow 0.15s',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(7,26,74,0.28)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 2px 12px rgba(7,26,74,0.2)';
            }}
          >
            <Plus size={16} />
            Add Faculty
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
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <AlertTriangle size={17} color="#fff" />
          </div>
          <span style={{ fontSize: 13, color: '#b91c1c', fontWeight: 500, flex: 1 }}>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c', padding: 4 }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* ── Search Bar ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 16, flexWrap: 'wrap', gap: 12,
      }}>
        <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
          {filtered.length === faculty.length
            ? `${faculty.length} faculty members`
            : `${filtered.length} of ${faculty.length} results`}
        </p>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              paddingLeft: 36, paddingRight: search ? 36 : 14,
              paddingTop: 9, paddingBottom: 9,
              fontSize: 13, border: '1.5px solid #e2e8f0',
              borderRadius: 10, outline: 'none',
              background: '#fff', color: '#1e293b',
              width: 240, transition: 'border-color 0.2s',
              boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            }}
            onFocus={e => (e.target.style.borderColor = '#292a2e')}
            onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 2,
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Table Card ── */}
      <div style={{
        background: '#ffffff',
        borderRadius: 16,
        border: '1px solid #e8edf4',
        boxShadow: '0 2px 16px rgba(7,26,74,0.07)',
        overflow: 'hidden',
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
            <thead>
              <tr style={{ background: '#292a2e' }}>
                {['#', 'Faculty Member', 'Email', 'Role', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '9px 14px',
                    textAlign: i === 4 ? 'center' : 'left',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#ffffff',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    border: '1px solid #0f2d7a',
                    whiteSpace: 'nowrap',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '56px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 56, height: 56, borderRadius: '50%',
                        background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Users size={24} color="#cbd5e1" />
                      </div>
                      <p style={{ margin: 0, fontSize: 14, color: '#94a3b8', fontWeight: 500 }}>
                        {faculty.length === 0 ? 'No faculty members added yet.' : 'No results match your search.'}
                      </p>
                      {search && (
                        <button onClick={() => setSearch('')} style={{
                          fontSize: 13, color: '#292a2e', background: 'none', border: 'none',
                          cursor: 'pointer', fontWeight: 600, textDecoration: 'underline',
                        }}>
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                page.items.map((f, idx) => (
                  <tr key={f.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f8fafd')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    {/* # */}
                    <td style={{ padding: '9px 14px', fontSize: 12, color: '#94a3b8', fontWeight: 600, width: 48, border: '1px solid #e2e8f0' }}>
                      {page.offset + idx + 1}
                    </td>
                    {/* Name + Avatar */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <AvatarBadge firstName={f.firstName} lastName={f.lastName} index={page.offset + idx} />
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
                            {f.firstName} {f.lastName}
                          </div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>Faculty Member</div>
                        </div>
                      </div>
                    </td>
                    {/* Email */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <Mail size={13} color="#94a3b8" />
                        <span style={{ fontSize: 13, color: '#475569' }}>{f.email}</span>
                      </div>
                    </td>
                    {/* Role Badge */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '4px 12px', borderRadius: 20,
                        background: 'linear-gradient(135deg, #dbeafe, #eff6ff)',
                        color: '#1d4ed8', fontSize: 11, fontWeight: 700,
                        border: '1px solid #bfdbfe', letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                      }}>
                        <GraduationCap size={11} />
                        FACULTY
                      </span>
                    </td>
                    {/* Actions */}
                    <td style={{ padding: '9px 14px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        <button
                          onClick={() => { setEditingFaculty(f); setErrorMsg(''); setSuccessMsg(''); }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '7px 14px', borderRadius: 8, border: '1.5px solid #c7d2e7',
                            background: '#ffffff', color: '#292a2e',
                            fontSize: 12, fontWeight: 600, cursor: 'pointer',
                            transition: 'all 0.15s',
                          }}
                          onMouseEnter={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = '#292a2e';
                            (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                            (e.currentTarget as HTMLButtonElement).style.borderColor = '#292a2e';
                          }}
                          onMouseLeave={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = '#fff';
                            (e.currentTarget as HTMLButtonElement).style.color = '#292a2e';
                            (e.currentTarget as HTMLButtonElement).style.borderColor = '#c7d2e7';
                          }}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          onClick={() => { setDeletingId(f.id); setShowConfirm(true); }}
                          disabled={deletingId === f.id && isPending}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '7px 14px', borderRadius: 8, border: '1.5px solid #fecaca',
                            background: '#fff5f5', color: '#dc2626',
                            fontSize: 12, fontWeight: 600, cursor: 'pointer',
                            transition: 'all 0.15s', opacity: (deletingId === f.id && isPending) ? 0.6 : 1,
                          }}
                          onMouseEnter={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = '#dc2626';
                            (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                            (e.currentTarget as HTMLButtonElement).style.borderColor = '#dc2626';
                          }}
                          onMouseLeave={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = '#fff5f5';
                            (e.currentTarget as HTMLButtonElement).style.color = '#dc2626';
                            (e.currentTarget as HTMLButtonElement).style.borderColor = '#fecaca';
                          }}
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
        {/* Footer */}
        {page.controls ?? (
          <p className="border-t border-stone-100 px-4 py-2 text-xs text-stone-600">{filtered.length} {filtered.length === 1 ? "record" : "records"}</p>
        )}
      </div>

      {/* ══ Add Faculty Modal ══ */}
      {showModal && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            {/* Modal Header */}
            <div style={{
              background: '#292a2e',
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
                    onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" type="text" required placeholder="e.g. Khan" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input name="email" type="email" required placeholder="teacher@szabist.edu.pk" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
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
                    onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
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
                    background: isPending ? '#c7d2e7' : '#292a2e',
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
        <div style={modalOverlay}>
          <div style={modalBox}>
            <div style={{
              background: '#292a2e',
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
                    onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" type="text" required defaultValue={editingFaculty.lastName} style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; e.target.style.background = '#f8fafc'; }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input name="email" type="email" required defaultValue={editingFaculty.email} style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = '#292a2e'; e.target.style.boxShadow = '0 0 0 3px rgba(7,26,74,0.08)'; e.target.style.background = '#fff'; }}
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
                    background: isPending ? '#c7d2e7' : '#292a2e',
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
