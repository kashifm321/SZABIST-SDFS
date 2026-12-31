import Link from "next/link";
import { ArrowRight, GraduationCap, Presentation, ShieldCheck } from "lucide-react";

const roles = [
  { id: "student", title: "Student", detail: "Courses, assignments and grades", icon: GraduationCap, color: "bg-blue-50 text-blue-700" },
  { id: "teacher", title: "Faculty", detail: "Teaching materials and assessments", icon: Presentation, color: "bg-teal-50 text-teal-700" },
  { id: "admin", title: "Administrator", detail: "People, courses and classes", icon: ShieldCheck, color: "bg-violet-50 text-violet-700" },
];

export default function LandingPage() {
  return (
    <>
      <p className="portal-label">Academic portal</p>
      <h1>Welcome to SZABIST</h1>
      <p className="mt-3 text-slate-600">Select your role to sign in.</p>
      <nav aria-label="Sign in by role" className="mt-8 space-y-3">
        {roles.map(({ id, title, detail, icon: Icon, color }) => (
          <Link key={id} href={`/login?role=${id}`}
            className="group flex items-center gap-3 sm:gap-4 rounded-2xl border border-slate-200 p-4 sm:p-5 transition hover:border-blue-400 hover:shadow-md">
            <span className={`shrink-0 rounded-xl p-3 ${color}`}><Icon size={24} /></span>
            <span>
              <strong className="block text-lg text-[#071a4a]">{title}</strong>
              <span className="text-sm text-slate-600">{detail}</span>
            </span>
            <ArrowRight className="ml-auto shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700" size={20} />
          </Link>
        ))}
      </nav>
    </>
  );
}
