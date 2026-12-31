import { Metadata } from 'next';
import ChangePasswordForm from './ChangePasswordForm';


export const metadata: Metadata = {
  title: 'Update Password | SZABIST SDFS',
  description: 'First-time login password change requirement.',
};

export default function ChangePasswordPage() {
  return (
    <div className="portal">
        <div className="mb-6">
          <p className="portal-label">Account setup</p>
          <h2 className="text-xl font-bold text-gray-800">Update Password</h2>
          <p className="text-sm font-medium text-gray-600 mt-2">
            For security reasons, you must change your temporary password before accessing the system.
          </p>
        </div>

        <ChangePasswordForm />

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-[11px] text-gray-400">
            Once updated, you will be redirected to the login portal.
          </p>
        </div>
    </div>
  );
}
