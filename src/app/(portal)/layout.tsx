import Image from "next/image";
import Link from "next/link";
import campus from "../../../public/bg_image.jpg";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center p-4">
      <div className="fixed inset-0 -z-10 bg-slate-900">
        <Image src={campus} alt="" fill preload placeholder="blur" sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      <div className="w-full max-w-[420px] rounded-xl bg-white p-6 shadow-2xl sm:p-8">
        <Link href="/" className="mb-4 flex flex-col items-center gap-1 text-center">
          <Image src="/images/szabist-logo.png" alt="" width={52} height={52} className="mb-1" />
          <span className="text-2xl font-black tracking-tight text-[#071a4a]">SZABIST</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">Interactive Digital Portal</span>
        </Link>
        {children}
      </div>
    </main>
  );
}
