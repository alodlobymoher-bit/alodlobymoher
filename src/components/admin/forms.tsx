'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from './api';
import { buttonClass, dangerButtonClass, inputClass } from './ui';

/** Submit state shared by the small forms. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const run = async (task: () => Promise<unknown>, success = '') => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await task();
      setMessage(success);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, message, run };
}

export function Status({ error, message }: { error: string; message: string }) {
  if (error) return <p role="alert" className="text-red-700">{error}</p>;
  if (message) return <p role="status" className="text-emerald-700">{message}</p>;
  return null;
}

export function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="text-xs font-medium text-neutral-600">{label}</span>
      {children}
    </label>
  );
}

export function LoginForm() {
  const action = useAction();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    action.run(async () => {
      await api('/api/admin/auth/login', 'POST', data);
      window.location.assign('/admin');
    });
  };
  return (
    <form method="post" onSubmit={submit} className="w-full max-w-sm bg-white border border-neutral-200 p-6 space-y-4">
      <h1 className="font-display text-2xl">ALO DLO Admin</h1>
      <Field label="Email"><input className={inputClass} name="email" type="email" autoComplete="username" required /></Field>
      <Field label="Password"><input className={inputClass} name="password" type="password" autoComplete="current-password" required /></Field>
      <Status {...action} />
      <button className={`${buttonClass} w-full`} disabled={action.busy}>{action.busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

export function PasswordForm() {
  const action = useAction();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    action.run(async () => {
      await api('/api/admin/auth/password', 'POST', data);
      form.reset();
    }, 'Password changed. Other sessions were signed out.');
  };
  return (
    <form method="post" onSubmit={submit} className="max-w-sm space-y-4">
      <Field label="Current password"><input className={inputClass} name="currentPassword" type="password" autoComplete="current-password" required /></Field>
      <Field label="New password (10+ characters)"><input className={inputClass} name="newPassword" type="password" autoComplete="new-password" minLength={10} required /></Field>
      <Status {...action} />
      <button className={buttonClass} disabled={action.busy}>Change password</button>
    </form>
  );
}

export function DeleteButton({ url, redirectTo, label, confirmText }: { url: string; redirectTo: string; label: string; confirmText: string }) {
  const router = useRouter();
  const action = useAction();
  const remove = () => {
    if (!window.confirm(confirmText)) return;
    action.run(async () => {
      await api(url, 'DELETE');
      router.push(redirectTo);
      router.refresh();
    });
  };
  return (
    <div className="flex items-center gap-3">
      <Status {...action} />
      <button type="button" className={dangerButtonClass} onClick={remove} disabled={action.busy}>{label}</button>
    </div>
  );
}

export function CustomerForm({ id, name, phone, notes }: { id: string; name: string; phone: string; notes: string }) {
  const router = useRouter();
  const action = useAction();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    action.run(async () => {
      await api(`/api/admin/customers/${id}`, 'PATCH', data);
      router.refresh();
    }, 'Saved.');
  };
  return (
    <form method="post" onSubmit={submit} className="space-y-3">
      <Field label="Name"><input className={inputClass} name="name" defaultValue={name} required /></Field>
      <Field label="Phone"><input className={inputClass} name="phone" defaultValue={phone} /></Field>
      <Field label="Private notes"><textarea className={inputClass} name="notes" rows={4} defaultValue={notes} /></Field>
      <Status {...action} />
      <button className={buttonClass} disabled={action.busy}>Save</button>
    </form>
  );
}
