'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderTree, KeyRound, LayoutDashboard, LogOut, Package, Settings, ShoppingBag, Users } from 'lucide-react';
import { api } from './api';

const ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/settings', label: 'Store settings', icon: Settings },
  { href: '/admin/account', label: 'Account', icon: KeyRound },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  const signOut = async () => {
    await api('/api/admin/auth/logout').catch(() => {});
    window.location.assign('/admin/login');
  };

  return (
    <aside className="md:w-56 md:min-h-screen shrink-0 bg-neutral-950 text-neutral-200 flex md:flex-col gap-1 p-3 overflow-x-auto">
      <p className="hidden md:block font-display text-lg px-3 py-3 text-white">ALO DLO</p>
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            className={`flex items-center gap-2.5 px-3 py-2 whitespace-nowrap ${active ? 'bg-[var(--brand-magenta)] text-white' : 'hover:bg-white/10'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
      <div className="md:mt-auto md:border-t md:border-white/10 md:pt-3 flex md:block items-center gap-2">
        <p className="hidden md:block px-3 pb-2 text-xs text-neutral-400 truncate">{email}</p>
        <button type="button" onClick={signOut} className="flex items-center gap-2.5 px-3 py-2 hover:bg-white/10 whitespace-nowrap cursor-pointer">
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
