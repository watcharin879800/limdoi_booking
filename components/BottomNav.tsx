'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'จองลาน', icon: '⛺' },
  { href: '/bookings', label: 'ประวัติการจอง', icon: '📋' },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg">
        {LINKS.map((l) => {
          const active = l.href === '/' ? pathname === '/' || pathname.startsWith('/campsites') : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-1 flex-col items-center py-2 text-xs ${active ? 'font-semibold text-forest' : 'text-stone-500'}`}
            >
              <span className="text-xl">{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
