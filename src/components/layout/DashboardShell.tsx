'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { logoutUser, changePassword } from '@/app/actions/auth';
import {
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  Users,
  BookPlus,
  GraduationCap,
  UserCog,
  Settings,
  LogOut,
  Menu,
  BarChart3,
  BookOpen,
  User,
  KeyRound,
  X,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  FolderOpen,
  ClipboardList,
  HelpCircle,
  FileQuestion,
  FileEdit,
  Award,
  Megaphone,
  List,
  FileSpreadsheet,
  Download,
  FileBadge
} from 'lucide-react';
import { DashboardProvider, useDashboard } from './DashboardContext';

type NavItem = {
  label: string;
  icon: any;
  href: string;
  subItems?: { label: string; href: string }[];
};

type UserData = {
  name: string;
  email: string;
};

type DashboardShellProps = {
  user: UserData;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  children?: React.ReactNode;
};

// Helper for ultra-safe icon rendering (prevents 500 error if icon is missing)
const SafeIcon = ({ icon: Icon, className }: { icon: any, className?: string }) => {
  if (!Icon) {
    return <div className={`${className} bg-gray-200/50 rounded-sm flex-shrink-0`} />;
  }
  return <Icon className={className} />;
};

function DashboardShellContent({
  user,
  role,
  children,
}: DashboardShellProps) {
  // Safe use of context
  const dashboardContext = useDashboard();
  const headerExtra = dashboardContext?.headerExtra || null;
  const selectedModuleName = dashboardContext?.selectedModuleName || null;

  const pathname = usePathname();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('sdfs.sidebar') === 'compact');
    } catch { /* Storage may be disabled. */ }
  }, []);

  function toggleSidebar() {
    setCollapsed(!collapsed);
    try {
      localStorage.setItem('sdfs.sidebar', collapsed ? 'full' : 'compact');
    } catch { /* The toggle still works without storage. */ }
  }
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Assignments', 'Quizzes']);

  // Modals
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    // Auto-expand based on current route for other items
    const currentItems = getNavItems();
    currentItems.forEach(item => {
      if (item.subItems && (pathname.startsWith(item.href) || item.subItems.some(s => pathname.startsWith(s.href))) && !expandedMenus.includes(item.label)) {
        setExpandedMenus(prev => prev.includes(item.label) ? prev : [...prev, item.label]);
      }
    });
  }, [pathname]);

  // Strict Session enforcement (Log out if tab/browser is closed AND on Refresh)
  useEffect(() => {
    const performLogout = async () => {
      try {
        await logoutUser();
      } catch (e) {
        // Next.js redirect throws an error, catch it to avoid crashing the client
      }
      window.location.href = '/';
    };

    if (!sessionStorage.getItem('is_logged_in')) {
      performLogout();
    }
  }, []);

  // 15-Minute Global Idle Logout
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const performLogout = async () => {
      try {
        await logoutUser();
      } catch (e) {}
      window.location.href = '/';
    };

    const resetTimer = () => {
      clearTimeout(timeoutId);
      // 15 minutes in milliseconds
      timeoutId = setTimeout(performLogout, 15 * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'scroll', 'click'];
    events.forEach(evt => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach(evt => window.removeEventListener(evt, resetTimer));
    };
  }, []);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ROBUST Initials Extraction: Prevents undefined.toUpperCase() crash
  const safeName = user?.name || 'User';
  const nameParts = safeName.trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || 'User';
  const lastName = nameParts.slice(1).join(' ') || '';

  const initials = nameParts
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '??';

  const toggleMenu = (label: string) => {
    // Prevent hiding Assignments and Quizzes as per user request
    if (label === 'Assignments' || label === 'Quizzes') return;

    setExpandedMenus(prev => {
      if (prev.includes(label)) {
        return prev.filter(i => i !== label);
      }
      return [...prev, label];
    });
  };

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'ADMIN':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
          { label: 'Manage Faculty', icon: UserCog, href: '/admin/faculty' },
          { label: 'Add Course', icon: BookPlus, href: '/admin/courses/add' },
          { label: 'Classes', icon: BookOpen, href: '/admin/classes' },
          { label: 'Manage Students', icon: GraduationCap, href: '/admin/students' },
        ];
      case 'TEACHER':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, href: '/teacher' },
          { label: 'Course Info', icon: BookOpen, href: '/teacher/info' },
          { label: 'Course Outline', icon: BookOpen, href: '/teacher/outline' },
          { label: 'Registered Students', icon: Users, href: '/teacher/students' },
          { label: 'Lecture Progress', icon: BarChart3, href: '/teacher/progress' },
          { label: 'Add Material', icon: BookPlus, href: '/teacher/materials' },
          {
            label: 'Assignments',
            icon: ClipboardList,
            href: '/teacher/assignments',
            subItems: [
              { label: 'Create assignment', href: '/teacher/assignments/create' },
              { label: 'View Submissions', href: '/teacher/assignments/submissions' }
            ]
          },
          {
            label: 'Quizzes',
            icon: FileQuestion,
            href: '/teacher/quizzes',
            subItems: [
              { label: 'Create quiz', href: '/teacher/quizzes/create' },
              { label: 'View Submissions', href: '/teacher/quizzes/submissions' }
            ]
          },
          { label: 'Mid Term', icon: FileEdit, href: '/teacher/midterm' },
          { label: 'Final Term', icon: Award, href: '/teacher/finalterm' },
          { label: 'Announcement', icon: Megaphone, href: '/teacher/announcement' },
          { label: 'Summary', icon: List, href: '/teacher/summary' },
          { label: 'Recap Sheet', icon: FileSpreadsheet, href: '/teacher/recap' },
          { label: 'FCAR', icon: FileBadge, href: '/teacher/fcar' },
          { label: 'Download', icon: Download, href: '/teacher/download' },
        ];
      case 'STUDENT':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, href: '/student' },
          { label: 'Assignments', icon: ClipboardList, href: '/student/assignments' },
          { label: 'Quizzes', icon: FileQuestion, href: '/student/quizzes' },
          { label: 'View Materials', icon: BookOpen, href: '/student/materials' },
          { label: 'View Solutions', icon: FileEdit, href: '/student/solutions' },
          { label: 'View Announcements', icon: Megaphone, href: '/student/announcements' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  const roleLabel = role === "TEACHER" ? "Faculty" : role.charAt(0) + role.slice(1).toLowerCase();

  return (
    <div onKeyDown={event => {
      if (event.key === "Escape") { setSidebarOpen(false); setDropdownOpen(false); }
    }} className="workspace flex h-dvh bg-[#f6f5f2] overflow-hidden">
      {/* Sidebar */}
      <aside
        id="dashboard-sidebar"
        className={`fixed z-30 inset-y-0 left-0 w-56 shrink-0 bg-[#242529] text-white flex flex-col transform transition-[width,translate] duration-200 ease-in-out
          ${collapsed ? 'lg:w-16' : ''}
          ${sidebarOpen ? 'translate-x-0' : 'invisible -translate-x-full'} lg:visible lg:translate-x-0 lg:static lg:flex`}
      >
        <div className="flex items-center gap-2.5 px-3 h-16 shrink-0 border-b border-white/10 overflow-hidden">
          <div className="grid place-items-center bg-white rounded-xl size-10 shrink-0">
            <Image
              src="/images/szabist-logo.png"
              alt="SZABIST Logo"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <div className={collapsed ? 'lg:hidden' : ''}><strong className="text-xl tracking-tight">SZABIST</strong><p className="text-xs text-amber-300">{roleLabel} portal</p></div>
          <button type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="ml-auto p-2 lg:hidden"><X size={19} /></button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isExpanded = expandedMenus.includes(item.label);
            const isAnySubItemActive = item.subItems?.some(sub => pathname === sub.href);
            const isParentActive = item.href === `/${role.toLowerCase()}`
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + '/');

            // Parent gets background only if it's active AND (no sub-items OR no sub-item is currently active)
            const showParentBackground = isParentActive && (!item.subItems || !isAnySubItemActive);
            const IconComponent = item.icon;

            return (
              <div key={item.label} className="space-y-1">
                <div className={`w-full flex items-center justify-between gap-1 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer
                    ${showParentBackground
                      ? 'bg-amber-300 text-zinc-950 shadow-sm'
                      : isParentActive
                        ? 'text-amber-300 bg-white/10'
                        : 'text-zinc-200 hover:bg-white/10 hover:text-white'}`}
                >
                  <button type="button" aria-current={pathname === item.href ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`flex-1 flex items-center gap-2.5 px-3 py-2 text-[13px] text-left rounded-lg ${collapsed ? 'lg:justify-center' : ''}`}
                    onClick={() => {
                      if (item.href) router.push(item.href);
                      setSidebarOpen(false);
                    }}>
                    <SafeIcon icon={IconComponent} className={`size-[18px] shrink-0 ${showParentBackground ? 'text-zinc-950' : 'text-zinc-400'}`} />
                    <span className={collapsed ? 'lg:sr-only' : ''}>{item.label}</span>
                  </button>
                  {item.subItems && item.label !== 'Assignments' && item.label !== 'Quizzes' && (
                    <button type="button" className="p-3" aria-label={`Toggle ${item.label}`} aria-expanded={isExpanded}
                      onClick={() => toggleMenu(item.label)}>
                      <ChevronDown className={`size-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>

                {item.subItems && (
                  <div
                    inert={!isExpanded} className={`ml-6 overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'lg:ml-0' : ''} ${isExpanded ? 'max-h-60 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}
                  >
                    <div className={`space-y-1 py-1 pl-4 border-l border-white/20 ml-2 ${collapsed ? 'lg:ml-0 lg:pl-0 lg:border-0' : ''}`}>
                      {item.subItems.map((sub) => (
                        <button
                          key={sub.label}
                          title={collapsed ? item.label + ' - ' + sub.label : undefined}
                          aria-label={item.label + ' - ' + sub.label}
                          onClick={() => { router.push(sub.href); setSidebarOpen(false); }}
                          className={`w-full text-left px-3 py-1.5 text-xs font-medium rounded-lg transition-all
                            ${pathname === sub.href
                              ? 'text-zinc-950 bg-amber-300'
                              : 'text-zinc-300 hover:text-white hover:bg-white/10'}`}
                        >
                          <span className={collapsed ? 'lg:hidden' : ''}>{sub.label}</span>
                          {collapsed && <SafeIcon icon={sub.href.endsWith('/create') ? FileEdit : FolderOpen} className="hidden lg:block size-4 mx-auto" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="bg-[#071a4a] p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">User Profile</h3>
                <p className="text-blue-200 text-xs mt-0.5">{roleLabel} Account</p>
              </div>
              <button onClick={() => setShowProfileModal(false)} className="text-white/70 hover:text-white transition-colors">
                <SafeIcon icon={X} className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex flex-col items-center mb-4">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-zinc-800 text-2xl font-bold border-4 border-[#071a4a]/10 mb-3">
                  {initials}
                </div>
                <span className="inline-block px-3 py-1 bg-[#071a4a]/5 text-zinc-800 text-[10px] font-black tracking-widest uppercase rounded-full">
                  {roleLabel} Portal
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">First Name</label>
                  <p className="text-sm font-bold text-gray-800">{firstName}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Last Name</label>
                  <p className="text-sm font-bold text-gray-800">{lastName}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Email Address</label>
                <p className="text-sm font-bold text-gray-800">{user.email}</p>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="w-full bg-[#071a4a] hover:bg-[#050f2e] text-white py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-[#071a4a]/20 transition-all active:scale-[0.98]"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password Setting Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="bg-[#071a4a] p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Privacy Settings</h3>
                <p className="text-blue-200 text-xs mt-0.5">Update your account password</p>
              </div>
              <button onClick={() => setShowPasswordModal(false)} className="text-white/70 hover:text-white transition-colors">
                <SafeIcon icon={X} className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPasswordError('');
                setPasswordSuccess('');
                setIsPending(true);
                const formData = new FormData(e.currentTarget);
                const result = await changePassword(null, formData);
                setIsPending(false);
                if (result?.error) setPasswordError(result.error);
                else if (result?.success) {
                  setPasswordSuccess('Password updated successfully!');
                  setTimeout(() => setShowPasswordModal(false), 1500);
                }
              }}
              className="p-8 space-y-5"
            >
              {passwordError && <div className="p-3 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg">{passwordError}</div>}
              {passwordSuccess && <div className="p-3 text-xs font-bold text-green-600 bg-green-50 border border-green-100 rounded-lg">{passwordSuccess}</div>}

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">New Password</label>
                <div className="relative group">
                  <SafeIcon icon={Lock} className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-zinc-800 transition-colors" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#071a4a]/10 focus:border-[#071a4a] transition-all"
                    placeholder="Min 6 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-zinc-800 transition-colors"
                  >
                    {showPassword ? <SafeIcon icon={EyeOff} className="w-4 h-4" /> : <SafeIcon icon={Eye} className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Confirm Password</label>
                <div className="relative group">
                  <SafeIcon icon={Lock} className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-zinc-800 transition-colors" />
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#071a4a]/10 focus:border-[#071a4a] transition-all"
                    placeholder="Repeat password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-zinc-800 transition-colors"
                  >
                    {showConfirmPassword ? <SafeIcon icon={EyeOff} className="w-4 h-4" /> : <SafeIcon icon={Eye} className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full bg-[#071a4a] hover:bg-[#050f2e] text-white py-3 rounded-xl text-sm font-bold shadow-xl shadow-[#071a4a]/20 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isPending ? <><SafeIcon icon={Loader2} className="w-4 h-4 animate-spin" /> Updating...</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between sticky top-0 z-10 h-16 shrink-0 sm:px-5 gap-3">
          <div className="flex items-center min-w-0 gap-3">
            <button type="button" aria-controls="dashboard-sidebar" aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={toggleSidebar}
              className="hidden lg:grid place-items-center size-10 shrink-0 rounded-lg text-zinc-800 hover:bg-slate-100">
              {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
            <button aria-label="Open navigation" className="lg:hidden p-2 text-gray-500 hover:text-gray-700" onClick={() => setSidebarOpen(true)}>
              <SafeIcon icon={Menu} className="w-5 h-5" />
            </button>
            <div className="flex min-w-0 items-center gap-3">
              {pathname === '/admin' && (
                <h1 className="truncate text-base font-bold tracking-tight text-zinc-800 sm:text-xl">
                  Academic Overview
                </h1>
              )}
              {selectedModuleName && (
                <div className="hidden md:flex min-w-0 items-center gap-2 bg-amber-50 text-amber-950 px-3 py-2 rounded-lg text-sm">
                   <div className="w-1.5 h-1.5 bg-amber-500 rounded-full shrink-0"></div>
                   <span className="font-medium text-amber-900">Course:</span>
                   <span className="font-semibold truncate">{selectedModuleName}</span>
                </div>
              )}
              {headerExtra}
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto shrink-0">
            <span className="hidden xl:block text-sm font-medium text-slate-700 truncate max-w-44">{user.name}</span>
            <div className="relative">
              <button
                aria-label="Account menu" aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="size-9 rounded-full bg-amber-100 text-amber-950 ring-1 ring-amber-300 text-xs font-semibold flex items-center justify-center hover:bg-amber-200 transition-colors"
              >
                {initials}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden animate-in zoom-in-95 duration-100">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                    <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setDropdownOpen(false); setShowProfileModal(true); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                    <SafeIcon icon={User} className="w-4 h-4" /> Profile
                  </button>
                  <button
                    onClick={() => { setDropdownOpen(false); setShowPasswordModal(true); setPasswordError(''); setPasswordSuccess(''); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                    <SafeIcon icon={KeyRound} className="w-4 h-4" /> Password Setting
                  </button>
                  <form action={logoutUser}>
                    <button type="submit"
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100">
                      <SafeIcon icon={LogOut} className="w-4 h-4" /> Logout
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-3 sm:p-5 custom-scrollbar">
          <div className="mx-auto max-w-[1500px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function DashboardShell(props: DashboardShellProps) {
  return (
    <DashboardProvider>
      <DashboardShellContent {...props} />
    </DashboardProvider>
  );
}
