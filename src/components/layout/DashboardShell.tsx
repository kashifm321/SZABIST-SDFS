'use client';

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Avatar from '@/components/ui/Avatar';
import { AccountContext } from './Profile';
import { notify } from '@/lib/notify';
import Link from 'next/link';
import Image from 'next/image';
import { logoutUser } from '@/app/actions/auth';
import {
  type LucideIcon,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  Users,
  BookPlus,
  GraduationCap,
  UserCog,
  LogOut,
  Menu,
  BarChart3,
  BookOpen,
  User,
  X,
  FolderOpen,
  ClipboardList,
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
  group?: string;
  label: string;
  icon: LucideIcon;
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
const SafeIcon = ({ icon: Icon, className }: { icon: LucideIcon, className?: string }) => {
  if (!Icon) {
    return <div className={`${className} bg-gray-200/50 rounded-sm flex-shrink-0`} />;
  }
  return <Icon className={className} />;
};

function subscribeSidebar(listener: () => void) {
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}

function readSidebar() {
  try {
    return localStorage.getItem('sdfs.sidebar') === 'compact';
  } catch {
    return false;
  }
}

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
  const saved = useSyncExternalStore(subscribeSidebar, readSidebar, () => false);
  const [override, setOverride] = useState<boolean>();
  const collapsed = override ?? saved;
  function toggleSidebar() {
    try {
      localStorage.setItem('sdfs.sidebar', collapsed ? 'full' : 'compact');
      window.dispatchEvent(new Event('storage'));
    } catch {
      setOverride(!collapsed);
    }
  }
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Assignments', 'Quizzes']);

  const menu = useRef<HTMLDivElement>(null);
  const signingOut = useRef(false);
  const signOut = useCallback(async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    const result = await notify(logoutUser(), 'Signed out.');
    if (!result.success) {
      signingOut.current = false;
      return;
    }
    sessionStorage.removeItem('is_logged_in');
    router.replace('/');
  }, [router]);

  useEffect(() => {
    if (!dropdownOpen) return;
    function outside(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) setDropdownOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [dropdownOpen]);

  useEffect(() => {
    if (!sessionStorage.getItem('is_logged_in')) {
      void signOut();
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    function reset() {
      clearTimeout(timer);
      timer = setTimeout(signOut, 15 * 60 * 1000);
    }
    const events = ['mousemove', 'keydown', 'scroll', 'click'];
    events.forEach(event => window.addEventListener(event, reset));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, reset));
    };
  }, [signOut]);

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
          { group: 'Overview', label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
          { group: 'Administration', label: 'Manage Faculty', icon: UserCog, href: '/admin/faculty' },
          { label: 'Add Course', icon: BookPlus, href: '/admin/courses/add' },
          { label: 'Classes', icon: BookOpen, href: '/admin/classes' },
          { label: 'Manage Students', icon: GraduationCap, href: '/admin/students' },
        ];
      case 'TEACHER':
        return [
          { group: 'Overview', label: 'Dashboard', icon: LayoutDashboard, href: '/teacher' },
          { group: 'Course management', label: 'Course Info', icon: BookOpen, href: '/teacher/info' },
          { label: 'Course Outline', icon: BookOpen, href: '/teacher/outline' },
          { label: 'Registered Students', icon: Users, href: '/teacher/students' },
          { label: 'Lecture Progress', icon: BarChart3, href: '/teacher/progress' },
          { label: 'Add Material', icon: BookPlus, href: '/teacher/materials' },
          {
            group: 'Assessments',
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
          { group: 'Updates & reports', label: 'Announcement', icon: Megaphone, href: '/teacher/announcement' },
          { label: 'Summary', icon: List, href: '/teacher/summary' },
          { label: 'Recap Sheet', icon: FileSpreadsheet, href: '/teacher/recap' },
          { label: 'FCAR', icon: FileBadge, href: '/teacher/fcar' },
          { label: 'Download', icon: Download, href: '/teacher/download' },
        ];
      case 'STUDENT':
        return [
          { group: 'Overview', label: 'Dashboard', icon: LayoutDashboard, href: '/student' },
          { group: 'Assessments', label: 'Assignments', icon: ClipboardList, href: '/student/assignments' },
          { label: 'Quizzes', icon: FileQuestion, href: '/student/quizzes' },
          { group: 'Course resources', label: 'View Materials', icon: BookOpen, href: '/student/materials' },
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
    }} className="workspace flex h-dvh bg-[#f3f6fb] overflow-hidden">
      {/* Sidebar */}
      <aside
        id="dashboard-sidebar"
        className={`fixed z-30 inset-y-0 left-0 w-56 shrink-0 bg-[#071a4a] text-white flex flex-col transform transition-[width,translate] duration-200 ease-in-out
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
          <div className={collapsed ? 'lg:hidden' : ''}><strong className="text-xl tracking-tight">SZABIST</strong><p className="text-xs text-blue-200">{roleLabel} portal</p></div>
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
                {item.group && (
                  <h2 className={`px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-widest text-blue-200/80 ${collapsed ? 'lg:sr-only' : ''}`}>
                    {item.group}
                  </h2>
                )}
                <div className={`w-full flex items-center justify-between gap-1 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer
                    ${showParentBackground
                      ? 'bg-[#214b96] text-white shadow-sm'
                      : isParentActive
                        ? 'text-blue-200 bg-white/10'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'}`}
                >
                  <Link href={item.href} aria-current={pathname === item.href ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`flex-1 flex items-center gap-2.5 px-3 py-2 text-[13px] text-left rounded-lg ${collapsed ? 'lg:justify-center' : ''}`}
                    onClick={() => setSidebarOpen(false)}>
                    <SafeIcon icon={IconComponent} className={`size-[18px] shrink-0 ${showParentBackground ? 'text-white' : 'text-blue-200'}`} />
                    <span className={collapsed ? 'lg:sr-only' : ''}>{item.label}</span>
                  </Link>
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
                        <Link href={sub.href}
                          key={sub.label}
                          title={collapsed ? item.label + ' - ' + sub.label : undefined}
                          aria-label={item.label + ' - ' + sub.label}
                          onClick={() => setSidebarOpen(false)}
                          className={`block w-full text-left px-3 py-1.5 text-xs font-medium rounded-lg transition-all
                            ${pathname === sub.href
                              ? 'text-white bg-[#214b96]'
                              : 'text-blue-100 hover:text-white hover:bg-white/10'}`}
                        >
                          <span className={collapsed ? 'lg:hidden' : ''}>{sub.label}</span>
                          {collapsed && <SafeIcon icon={sub.href.endsWith('/create') ? FileEdit : FolderOpen} className="hidden lg:block size-4 mx-auto" />}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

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
              className="hidden lg:grid place-items-center size-10 shrink-0 rounded-lg text-[#071a4a] hover:bg-slate-100">
              {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
            <button aria-label="Open navigation" className="lg:hidden p-2 text-gray-500 hover:text-gray-700" onClick={() => setSidebarOpen(true)}>
              <SafeIcon icon={Menu} className="w-5 h-5" />
            </button>
            <div className="flex min-w-0 items-center gap-3">
              {(pathname === '/admin' || pathname === '/admin/faculty' || pathname.endsWith('/profile')) && (
                <h1 className="truncate text-base font-bold tracking-tight text-[#071a4a] sm:text-xl">
                  {pathname.endsWith('/profile') ? 'User Profile' : pathname === '/admin/faculty' ? 'Faculty Management' : 'Academic Overview'}
                </h1>
              )}
              {selectedModuleName && (
                <div className="hidden md:flex min-w-0 items-center gap-2 bg-blue-50 text-blue-950 px-3 py-2 rounded-lg text-sm">
                   <div className="w-1.5 h-1.5 bg-[#214b96] rounded-full shrink-0"></div>
                   <span className="font-medium text-blue-900">Course:</span>
                   <span className="font-semibold truncate">{selectedModuleName}</span>
                </div>
              )}
              {headerExtra}
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto shrink-0">
            <span className="hidden xl:block text-sm font-medium text-slate-700 truncate max-w-44">{user.name}</span>
            <div ref={menu} className="relative">
              <button type="button" aria-label="Account menu" aria-expanded={dropdownOpen}
                className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-100"
                onClick={() => setDropdownOpen(value => !value)}>
                <Avatar name={user.name} />
                <ChevronDown className="size-4 text-slate-500" />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 max-w-[90vw] rounded-xl border border-slate-200 bg-white p-1.5 text-sm shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link href={`/${role.toLowerCase()}/profile`} onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-blue-50">
                    <User size={16} /> User Profile
                  </Link>
                  <button type="button" onClick={() => { setDropdownOpen(false); void signOut(); }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-red-700 hover:bg-red-50">
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-3 sm:p-5 custom-scrollbar">
          <div className="mx-auto max-w-[1500px]"><AccountContext.Provider value={{ ...user, role: roleLabel }}>{children}</AccountContext.Provider></div>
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
