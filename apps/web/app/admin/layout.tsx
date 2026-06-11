'use client';

import { AdminShell } from '@/components/admin/AdminShell';
import { useAdminStore } from '@/stores/adminStore';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { admin } = useAdminStore();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === '/admin/login';

  useEffect(() => {
    if (!admin && !isLogin) {
      router.replace('/admin/login');
    }
  }, [admin, isLogin, router]);

  if (isLogin) {
    return <div className="min-h-screen bg-gray-50">{children}</div>;
  }

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-text-muted">
        Loading admin…
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
