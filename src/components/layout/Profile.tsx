'use client';

import { createContext, useContext, useTransition } from 'react';
import Avatar from '@/components/ui/Avatar';
import { updateMyProfile, changePassword } from '@/app/actions/auth';
import { notify } from '@/lib/notify';

export const AccountContext = createContext({ name: '', email: '', role: '' });

export default function Profile() {
  const user = useContext(AccountContext);
  const [pending, start] = useTransition();

  function submit(form: HTMLFormElement, password: boolean) {
    const data = new FormData(form);
    start(async () => {
      const result = password
        ? await notify(changePassword(null, data), 'Password updated.')
        : await notify(updateMyProfile(data), 'Profile saved.');
      if (result.success) {
        if (password) form.reset();
        else (form.elements.namedItem('currentPassword') as HTMLInputElement).value = '';
      }
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="surface flex items-center gap-4 p-5">
        <Avatar name={user.name} large />
        <div className="min-w-0"><h1 className="break-words">{user.name}</h1><p className="mt-1 text-sm text-slate-600">{user.role} account</p></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[false, true].map(password => (
          <form key={String(password)} className="surface account-form" onSubmit={e => {
            e.preventDefault();
            submit(e.currentTarget, password);
          }}>
            <h2 className="font-semibold text-[#071a4a]">{password ? 'Change password' : 'Personal information'}</h2>
            {!password && <>
              <label>Full name<input name="name" autoComplete="name" defaultValue={user.name} required maxLength={100} /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={user.email} required maxLength={254} /></label>
            </>}
            <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" required /></label>
            {password && <>
              <label>New password<input type="password" name="password" autoComplete="new-password" minLength={6} required /></label>
              <label>Confirm new password<input type="password" name="confirmPassword" autoComplete="new-password" minLength={6} required /></label>
            </>}
            <button disabled={pending} className="rounded-lg bg-[#071a4a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
              {password ? 'Update password' : 'Save changes'}
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
