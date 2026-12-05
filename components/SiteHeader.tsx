'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { HomeIcon, MegaphoneIcon, TentIcon, TicketIcon } from './Icons';

export const NAV = [
  { href: '/', label: 'หน้าแรก', short: 'หน้าแรก', Icon: HomeIcon },
  { href: '/campsites', label: 'ลานกางเต็นท์', short: 'จองลาน', Icon: TentIcon },
  { href: '/activities', label: 'กิจกรรม', short: 'กิจกรรม', Icon: MegaphoneIcon },
  { href: '/bookings', label: 'การจองของฉัน', short: 'การจอง', Icon: TicketIcon },
];

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function SiteHeader({ name }: { name: string }) {
  const pathname = usePathname();
  const { customer } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  // หน้าแรกมีรูปปกเต็มจอ ส่วนหัวจึงโปร่งใสจนกว่าจะเลื่อนลง
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const overHero = pathname === '/' && !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${
        overHero ? 'bg-transparent text-white' : 'border-b border-stone-200/70 bg-cream/90 text-bark backdrop-blur-md'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full ${overHero ? 'bg-white/15' : 'bg-forest text-white'}`}
          >
            <TentIcon className="h-5 w-5" />
          </span>
          <span className="truncate">{name}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map(({ href, label }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  active
                    ? overHero
                      ? 'bg-white/20 font-semibold'
                      : 'bg-forest/10 font-semibold text-forest'
                    : overHero
                      ? 'hover:bg-white/10'
                      : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {customer?.pictureUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={customer.pictureUrl} alt={customer.displayName} className="hidden h-8 w-8 rounded-full md:block" />
          )}
          <Link
            href="/campsites"
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              overHero ? 'bg-white text-forest-dark hover:bg-white/90' : 'bg-forest text-white hover:bg-forest-dark'
            }`}
          >
            จองเลย
          </Link>
        </div>
      </div>
    </header>
  );
}

// ส่วนหัวแบบไม่ใช้ hook สำหรับแสดงระหว่างโหลด (ใช้ usePathname นอก Suspense ไม่ได้)
export function StaticHeader({ name }: { name: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-stone-200/70 bg-cream/90 text-bark backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-2 font-display text-lg font-semibold">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white">
          <TentIcon className="h-5 w-5" />
        </span>
        {name}
      </div>
    </header>
  );
}
