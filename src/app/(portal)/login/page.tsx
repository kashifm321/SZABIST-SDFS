import { Metadata } from 'next';
import LoginForm from './components/LoginForm';
import { ArrowLeft } from 'lucide-react';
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
      <Link href="/" className="inline-flex items-center gap-2 mb-8 text-sm font-medium text-slate-600 hover:text-blue-700">
        <ArrowLeft size={16} /> Change role
      </Link>
      <p className="portal-label">{roleRaw === 'teacher' ? 'Faculty' : displayRole} portal</p>
      <h1>Sign in</h1>
      <p className="mt-3 mb-7 text-slate-600">Enter your email and password to continue.</p>
      <LoginForm targetRole={targetRoleEnum} />
      {targetRoleEnum === 'ADMIN' && (
        <Link href="/register?role=admin" className="mt-6 block text-sm font-semibold text-blue-700 hover:underline">
          Set up the first administrator account &rarr;
        </Link>
      )}
    </>
  );
}
