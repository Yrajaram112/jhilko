'use client';

import { cn } from '@/lib/utils';
import { Home, Search, ShoppingBag, Package, User } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Explore', icon: Search },
  { href: '/cart', label: 'Cart', icon: ShoppingBag },
  { href: '/orders', label: 'Orders', icon: Package },
  { href: '/profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) return null;

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 border-t border-white/20 bg-white/80 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => {
                if ('vibrate' in navigator) navigator.vibrate(8);
              }}
              className={cn(
                'relative flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs font-medium transition-colors',
                active ? 'text-brand-primary' : 'text-text-muted',
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-indicator"
                  className="absolute -top-0.5 h-1 w-8 rounded-full bg-brand-primary"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
