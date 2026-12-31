import Image from "next/image";
import Link from "next/link";
import campus from "../../../public/bg_image.jpg";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="portal grid min-h-dvh bg-white lg:grid-cols-[minmax(480px,44%)_1fr]">
      <div className="flex flex-col w-full max-w-xl mx-auto px-6 sm:px-14 py-7 sm:py-10">
        <Link href="/" className="flex items-center gap-3 self-start text-[#071a4a]">
          <Image src="/images/szabist-logo.png" width={46} height={46} alt="" />
          <span className="text-2xl font-extrabold tracking-tight">SZABIST</span>
        </Link>
        <main className="my-auto py-10">{children}</main>
        <footer className="border-t border-slate-200 pt-5 pb-6 text-xs text-slate-500">
          &copy; {new Date().getFullYear()} SZABIST &middot; Student Digital Folder System
        </footer>
      </div>
      <div className="relative hidden lg:block">
        <div className="sticky top-0 h-dvh bg-slate-900">
          <Image src={campus} alt="SZABIST campus" fill preload placeholder="blur"
            sizes="(min-width: 1024px) 56vw, 1px" className="object-cover object-[62%_center]" />
          <div className="absolute inset-0 bg-linear-to-t from-[#051534]/90 via-transparent to-transparent" />
          <div className="absolute bottom-[8%] left-[8%] text-white">
            <div className="h-1 w-12 bg-teal-300 mb-5" />
            <p className="text-[clamp(2.5rem,4.2vw,5rem)] tracking-tight font-semibold leading-[1.04]">
              Student Digital<br />Folder System
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
