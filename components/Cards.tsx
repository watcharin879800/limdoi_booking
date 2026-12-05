import Link from 'next/link';
import { baht, eventRange } from '@/lib/format';
import type { Campsite, Post } from '@/lib/types';
import { ArrowRightIcon, CalendarIcon, UsersIcon } from './Icons';
import { Landscape } from './Landscape';

export function CampsiteCard({ campsite: c }: { campsite: Campsite }) {
  const cover = c.images[0]?.url;
  return (
    <Link
      href={`/campsites/${c.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/60 transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-pine">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <Landscape className="h-full w-full" />
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-sm shadow">
          เริ่ม <b className="text-forest">{baht(Math.min(c.pricePerNight, c.weekendPrice ?? c.pricePerNight))}</b>
          <span className="text-stone-500"> /คืน</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-xl font-semibold">{c.name}</h3>
        {c.description && <p className="line-clamp-2 text-sm text-stone-600">{c.description}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-2 text-xs text-stone-600">
          <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1">
            <UsersIcon className="h-4 w-4" /> รับได้ {c.maxGuests} คน
          </span>
          {c.weekendPrice != null && c.weekendPrice !== c.pricePerNight && (
            <span className="rounded-full bg-sand px-2.5 py-1">ศ.-ส. {baht(c.weekendPrice)}</span>
          )}
        </div>
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-forest">
          ดูวันว่างและจอง <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export function PostCard({ post: p, large = false }: { post: Post; large?: boolean }) {
  const when = eventRange(p.eventStart, p.eventEnd);
  return (
    <Link
      href={`/activities/${p.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/60 transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-pine">
        {p.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverUrl} alt={p.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <Landscape className="h-full w-full" />
        )}
        {when && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ember px-3 py-1 text-xs font-semibold text-white shadow">
            <CalendarIcon className="h-4 w-4" />
            {when}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className={`font-display font-semibold ${large ? 'text-2xl' : 'text-lg'}`}>{p.title}</h3>
        {(p.excerpt || p.content) && (
          <p className={`text-sm text-stone-600 ${large ? 'line-clamp-3' : 'line-clamp-2'}`}>{p.excerpt || p.content}</p>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-forest">
          อ่านต่อ <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

// แสดงระหว่างรอข้อมูล
export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200/60">
          <div className="aspect-[4/3] animate-pulse bg-stone-200" />
          <div className="space-y-2 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
          </div>
        </div>
      ))}
    </>
  );
}
