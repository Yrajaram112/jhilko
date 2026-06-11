'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminStore } from '@/stores/adminStore';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/kyc', label: 'KYC' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/partners', label: 'Partners' },
  { href: '/admin/promos', label: 'Promos' },
  { href: '/admin/settings', label: 'Settings' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { admin, logout } = useAdminStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-text-muted">Jhilko Admin</p>
            <h1 className="text-lg font-semibold">{admin?.name}</h1>
          </div>
          <button type="button" onClick={logout} className="text-sm text-gray-500 hover:text-gray-800">
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-6 py-6">
        <nav className="hidden w-44 shrink-0 flex-col gap-1 md:flex">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium',
                pathname.startsWith(href)
                  ? 'bg-brand-primary text-white'
                  : 'text-gray-600 hover:bg-white',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
