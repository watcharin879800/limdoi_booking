'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV, isActive } from './SiteHeader';

// แถบเมนูล่างสำหรับมือถือ (จอใหญ่ใช้เมนูด้านบนแทน)
export function MobileNav() {
  const pathname = usePathname();
  // หน้าจองลานมีแถบสรุปราคาด้านล่างของตัวเอง
  if (/^\/campsites\/[^/]+/.test(pathname)) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <div className="flex">
        {NAV.map(({ href, short, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${
                active ? 'font-semibold text-forest' : 'text-stone-500'
              }`}
            >
              <Icon className="h-6 w-6" />
              {short}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
