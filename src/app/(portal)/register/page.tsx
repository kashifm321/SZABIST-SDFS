import { Metadata } from 'next';
import RegisterForm from './components/RegisterForm';
import prisma from '@/lib/prisma';

import Link from 'next/link';

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
  title: 'Sign Up | SZABIST SDFS',
  description: 'Create your Student Digital Folder System account.',
};

export default async function RegisterPage({ searchParams }: Props) {
  const params = await searchParams;
  const roleRaw = typeof params.role === 'string' ? params.role : 'student';
  const displayRole = roleRaw.charAt(0).toUpperCase() + roleRaw.slice(1);
  const targetRoleEnum = roleRaw.toUpperCase(); // e.g. ADMIN, TEACHER, STUDENT

  // Protection Check: Ensure NO admin exists yet if trying to setup Admin
  let isBlocked = false;
  let blockMessage = '';

  if (targetRoleEnum === 'ADMIN') {
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
    if (adminCount > 0) {
      isBlocked = true;
      blockMessage = 'Security Protocol: The system administrator has already been registered. Please proceed to the login portal.';
    }
  }

  return (
    <div className="portal">
        <div className="mb-6">
          <p className="portal-label">Account setup</p>
          <h2 className="text-xl font-bold text-gray-800">{displayRole} registration</h2>
          <p className="text-sm font-medium text-gray-600">
            {isBlocked ? 'Registration Locked' : 'Create your digital account'}
          </p>
        </div>

        {isBlocked ? (
          <div className="text-center bg-gray-50 border border-gray-200 rounded-lg p-6">
            <p className="text-gray-600 text-[13px] mb-6">
              {blockMessage}
            </p>
            <Link 
              href="/login?role=admin"
              className="inline-block bg-[#071a4a] hover:bg-[#050f2e] text-white font-semibold py-2.5 px-6 rounded text-sm transition-colors"
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <RegisterForm targetRole={targetRoleEnum} />
        )}

        <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center text-[13px]">
          <span className="text-gray-500 mb-2 sm:mb-0">Already have an account?</span>
          <Link 
            href={`/login?role=${roleRaw}`}
            className="text-gray-700 hover:text-black font-semibold transition-colors"
          >
            Login as {displayRole} &rarr;
          </Link>
        </div>
    </div>
  );
}
