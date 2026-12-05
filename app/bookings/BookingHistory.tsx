'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { STATUS, baht, thaiDate } from '@/lib/format';
import type { Booking } from '@/lib/types';

export function BookingHistory() {
  const [list, setList] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Booking[]>('/bookings/me').then(setList, (e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="p-6 text-center text-rose-600">{error}</p>;
  if (!list) return <p className="p-6 text-center text-stone-500">กำลังโหลด…</p>;
  if (!list.length)
    return (
      <div className="rounded-3xl bg-white p-10 text-center text-stone-500">
        <p>ยังไม่มีการจอง</p>
        <Link href="/campsites" className="mt-4 inline-block rounded-full bg-forest px-6 py-2.5 font-semibold text-white">
          จองลานเลย
        </Link>
      </div>
    );

  return (
    <div className="space-y-3">
      {list.map((b) => (
        <Link key={b.id} href={`/bookings/${b.code}`} className="block rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 transition hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-sm text-stone-500">{b.code}</p>
              <p className="font-semibold">{b.campsite.name}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${STATUS[b.status].className}`}>
              {STATUS[b.status].label}
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-600">
            {thaiDate(b.checkIn)} – {thaiDate(b.checkOut)} · {b.nights} คืน · {b.guests} คน
          </p>
          <p className="mt-1 text-sm font-semibold">{baht(b.totalAmount)}</p>
        </Link>
      ))}
    </div>
  );
}
