import { Metadata } from 'next';
import LoginForm from './components/LoginForm';
import Link from 'next/link';
import { redirect } from 'next/navigation';

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
  title: 'Sign In | SZABIST SDFS',
  description: 'Log in to your Student Digital Folder System account.',
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  
  if (!params.role) {
    redirect('/');
  }

  const roleRaw = typeof params.role === 'string' ? params.role : 'admin';
  const displayRole = roleRaw.charAt(0).toUpperCase() + roleRaw.slice(1);
  const targetRoleEnum = roleRaw.toUpperCase(); // e.g. ADMIN, TEACHER, STUDENT

  return (
    <>
      <div className="mb-4 text-center">
        <h1 className="text-lg font-bold leading-tight text-gray-800">{displayRole} Login</h1>
        <p className="text-[13px] font-medium text-gray-500">Authorized Access Only</p>
      </div>
      <LoginForm targetRole={targetRoleEnum} />
      {targetRoleEnum === 'ADMIN' && (
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 text-xs">
          <span className="italic text-gray-500">New here?</span>
          <Link href="/register?role=admin" className="font-bold text-[#071a4a] hover:underline">
            Sign Up &rarr;
          </Link>
        </div>
      )}
      <p className="mt-4 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500">
        &copy; {new Date().getFullYear()} &mdash; SZABIST Digital
      </p>
    </>
  );
}
