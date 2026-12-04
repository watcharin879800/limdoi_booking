'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { baht } from '@/lib/format';
import type { Campsite } from '@/lib/types';

export function CampsiteList() {
  const [list, setList] = useState<Campsite[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Campsite[]>('/campsites').then(setList, (e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="p-6 text-center text-rose-600">{error}</p>;
  if (!list) return <p className="p-6 text-center text-stone-500">กำลังโหลด…</p>;
  if (!list.length) return <p className="p-6 text-center text-stone-500">ยังไม่มีลานเปิดให้จอง</p>;

  return (
    <div className="space-y-4 p-4">
      {list.map((c) => (
        <Link key={c.id} href={`/campsites/${c.id}`} className="block overflow-hidden rounded-2xl bg-white shadow-sm">
          {c.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.images[0].url} alt={c.name} className="aspect-[16/9] w-full object-cover" />
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center bg-forest/10 text-5xl">⛺</div>
          )}
          <div className="p-4">
            <h2 className="text-lg font-semibold">{c.name}</h2>
            <p className="line-clamp-2 text-sm text-stone-600">{c.description}</p>
            <p className="mt-2 text-sm">
              <span className="font-semibold text-forest">{baht(c.pricePerNight)}</span> / เต็นท์ / คืน
              {c.weekendPrice != null && c.weekendPrice !== c.pricePerNight && (
                <span className="text-stone-500"> · ศ-ส {baht(c.weekendPrice)}</span>
              )}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
