import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';

export default function CoursePrompt({ role, children }: {
  role: 'student' | 'teacher';
  children: React.ReactNode;
}) {
  return (
    <section className="surface mx-auto mt-6 max-w-xl px-6 py-12 text-center sm:mt-14">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
        <BookOpen size={26} />
      </div>
      <h1 className="mt-5">Choose a course</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">{children}</p>
      <Link href={`/${role}`} className="mt-6 inline-flex items-center gap-3 rounded-xl bg-[#071a4a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103677]">
        View my courses <ArrowRight size={17} />
      </Link>
    </section>
  );
}
