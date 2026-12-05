'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { RequireLogin, useAuth } from '@/components/AuthProvider';
import { Calendar } from '@/components/Calendar';
import { ChevronLeftIcon, UsersIcon } from '@/components/Icons';
import { Landscape } from '@/components/Landscape';
import { api } from '@/lib/api';
import { baht, thaiDate } from '@/lib/format';
import type { Booking, Campsite, CampsiteImage, Equipment, Quote } from '@/lib/types';

export function CampsiteBooking() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { customer } = useAuth();

  const [campsite, setCampsite] = useState<Campsite | null>(null);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState(1);
  const [qty, setQty] = useState<Record<string, number>>({});
  // ผลราคาจะใช้ได้เฉพาะเมื่อ key ตรงกับตัวเลือกปัจจุบัน
  const [quoteResult, setQuoteResult] = useState<{ key: string; quote: Quote | null; error: string | null } | null>(null);

  // null = ยังไม่ได้แก้ ใช้ค่าจากโปรไฟล์ครั้งก่อน
  const [contactNameInput, setContactName] = useState<string | null>(null);
  const [phoneInput, setPhone] = useState<string | null>(null);
  const [emailInput, setEmail] = useState<string | null>(null);
  const contactName = contactNameInput ?? customer?.displayName ?? '';
  const phone = phoneInput ?? customer?.phone ?? '';
  const email = emailInput ?? customer?.email ?? '';
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api<Campsite>(`/campsites/${id}`), api<Equipment[]>('/equipment')]).then(
      ([c, e]) => {
        setCampsite(c);
        setEquipment(e);
      },
      (e: Error) => setLoadError(e.message),
    );
  }, [id]);

  const items = Object.entries(qty)
    .filter(([, q]) => q > 0)
    .map(([equipmentId, quantity]) => ({ equipmentId, quantity }));
  const quoteKey = checkIn && checkOut ? JSON.stringify({ campsiteId: id, checkIn, checkOut, guests, items }) : null;

  useEffect(() => {
    if (!quoteKey) return;
    let cancelled = false;
    api<Quote>('/bookings/quote', { method: 'POST', body: quoteKey, headers: { 'Content-Type': 'application/json' } }).then(
      (quote) => !cancelled && setQuoteResult({ key: quoteKey, quote, error: null }),
      (e: Error) => !cancelled && setQuoteResult({ key: quoteKey, quote: null, error: e.message }),
    );
    return () => {
      cancelled = true;
    };
  }, [quoteKey]);

  const current = quoteKey && quoteResult?.key === quoteKey ? quoteResult : null;
  const quote = current?.quote ?? null;
  const quoteError = current?.error ?? null;

  if (loadError)
    return (
      <div className="container-page pt-28 text-center">
        <p className="text-rose-600">{loadError}</p>
        <Link href="/campsites" className="mt-4 inline-block text-forest underline">
          กลับไปเลือกลาน
        </Link>
      </div>
    );
  if (!campsite) return <BookingSkeleton />;

  const maxGuests = campsite.maxGuests;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await api<Booking>('/bookings', {
        method: 'POST',
        json: { campsiteId: id, checkIn, checkOut, guests, items, contactName, phone, email, note },
      });
      router.replace(`/bookings/${booking.code}?new=1`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="pt-16">
      <div className="container-page pt-4 md:pt-8">
        <Link href="/campsites" className="mb-4 inline-flex items-center gap-1 text-sm text-stone-500 hover:text-forest">
          <ChevronLeftIcon className="h-4 w-4" /> ลานทั้งหมด
        </Link>
        <Gallery images={campsite.images} name={campsite.name} />
      </div>

      <div className="container-page mt-6 grid gap-8 md:mt-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="space-y-6">
          <section>
            <h1 className="font-display text-3xl font-semibold md:text-4xl">{campsite.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-white px-3 py-1 shadow-sm">
                <b className="text-forest">{baht(campsite.pricePerNight)}</b> / คืน (ทั้งลาน)
              </span>
              {campsite.weekendPrice != null && campsite.weekendPrice !== campsite.pricePerNight && (
                <span className="rounded-full bg-white px-3 py-1 shadow-sm">คืนศุกร์-เสาร์ {baht(campsite.weekendPrice)}</span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
                <UsersIcon className="h-4 w-4" /> รับได้ {campsite.maxGuests} คน
              </span>
            </div>
            {campsite.description && (
              <p className="mt-5 leading-relaxed whitespace-pre-line text-stone-700">{campsite.description}</p>
            )}
          </section>

          <Step n={1} title="เลือกวันเข้าพัก">
            <Calendar
              campsiteId={campsite.id}
              checkIn={checkIn}
              checkOut={checkOut}
              onChange={(a, b) => {
                setCheckIn(a);
                setCheckOut(b);
              }}
            />
          </Step>

          <Step n={2} title="จำนวนผู้เข้าพัก">
            <Stepper label={`ผู้เข้าพัก (สูงสุด ${maxGuests} คน)`} value={guests} min={1} max={maxGuests} onChange={setGuests} />
            <p className="mt-2 text-xs text-stone-500">ราคาคิดทั้งลาน ไม่ขึ้นกับจำนวนคน</p>
          </Step>

          {equipment.length > 0 && (
            <Step n={3} title="เช่าอุปกรณ์เพิ่ม" hint="ไม่บังคับ">
              <div className="grid gap-3 sm:grid-cols-2">
                {equipment.map((eq) => (
                  <div key={eq.id} className="flex items-center gap-3 rounded-2xl bg-sand/60 p-3">
                    {eq.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={eq.imageUrl} alt={eq.name} className="h-16 w-16 rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-2xl">🎒</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{eq.name}</p>
                      <p className="text-xs text-stone-500">{baht(eq.pricePerNight)} / ชิ้น / คืน</p>
                      {eq.description && <p className="line-clamp-1 text-xs text-stone-500">{eq.description}</p>}
                    </div>
                    <Stepper
                      value={qty[eq.id] ?? 0}
                      min={0}
                      max={eq.stock}
                      onChange={(v) => setQty((q) => ({ ...q, [eq.id]: v }))}
                    />
                  </div>
                ))}
              </div>
            </Step>
          )}
        </div>

        {/* สรุปราคาและฟอร์มจอง: จอใหญ่ติดอยู่ด้านขวา, มือถืออยู่ท้ายหน้า */}
        <aside id="booking" className="scroll-mt-20 space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 md:p-6">
            <h2 className="font-display text-xl font-semibold">สรุปการจอง</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-sand/70 p-3">
                <p className="text-xs text-stone-500">เช็กอิน</p>
                <p className="font-semibold">{checkIn ? thaiDate(checkIn) : '—'}</p>
              </div>
              <div className="rounded-xl bg-sand/70 p-3">
                <p className="text-xs text-stone-500">เช็กเอาต์</p>
                <p className="font-semibold">{checkOut ? thaiDate(checkOut) : '—'}</p>
              </div>
            </div>

            {!quoteKey && <p className="mt-4 text-sm text-stone-500">เลือกวันเข้าพักและวันออกในปฏิทินเพื่อดูราคา</p>}
            {quoteKey && !current && <p className="mt-4 text-sm text-stone-500">กำลังคำนวณราคา…</p>}
            {quoteError && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{quoteError}</p>}

            {quote && (
              <div className="mt-4">
                <Row label={`ค่าลาน ${quote.nights} คืน`} value={baht(quote.campsiteAmount)} />
                {quote.perNight
                  .filter((n) => n.note)
                  .map((n) => (
                    <p key={n.date} className="text-xs text-amber-700">
                      คืน {thaiDate(n.date)}: ราคาพิเศษ ({n.note}) {baht(n.price)}
                    </p>
                  ))}
                {quote.items.map((i) => (
                  <Row key={i.equipmentId} label={`${i.name} × ${i.quantity} (${quote.nights} คืน)`} value={baht(i.amount)} />
                ))}
                <div className="mt-3 flex items-baseline justify-between border-t pt-3">
                  <span className="font-semibold">รวม</span>
                  <span className="font-display text-2xl font-semibold text-forest">{baht(quote.totalAmount)}</span>
                </div>
                {!quote.available && (
                  <ul className="mt-3 space-y-1 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                    {quote.problems.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {quote?.available && (
            <RequireLogin message="เข้าสู่ระบบด้วย LINE เพื่อยืนยันการจอง และดูประวัติการจองภายหลัง">
              <form onSubmit={submit} className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 md:p-6">
                <h2 className="font-display text-xl font-semibold">ข้อมูลผู้จอง</h2>
                <Field label="ชื่อผู้ติดต่อ" value={contactName} onChange={setContactName} required />
                <Field label="เบอร์โทร" type="tel" value={phone} onChange={setPhone} required />
                <Field label="อีเมล (ส่งเลขการจองไปที่นี่)" type="email" value={email} onChange={setEmail} required />
                <label className="block text-sm">
                  <span className="text-stone-600">หมายเหตุ</span>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-forest focus:outline-none"
                  />
                </label>
                {submitError && <p className="rounded-xl bg-rose-50 p-3 text-sm whitespace-pre-line text-rose-700">{submitError}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-forest py-3.5 font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
                >
                  {submitting ? 'กำลังจอง…' : `ยืนยันการจอง ${baht(quote.totalAmount)}`}
                </button>
              </form>
            </RequireLogin>
          )}
        </aside>
      </div>

      {/* แถบราคาด้านล่างสำหรับมือถือ */}
      <div className="h-24 lg:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="container-page flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            {quote ? (
              <>
                <p className="font-display text-xl font-semibold text-forest">{baht(quote.totalAmount)}</p>
                <p className="truncate text-xs text-stone-500">
                  {quote.nights} คืน · {guests} คน
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold">
                  {baht(campsite.pricePerNight)} <span className="text-sm font-normal text-stone-500">/คืน</span>
                </p>
                <p className="text-xs text-stone-500">{checkIn ? 'กำลังคำนวณราคา…' : 'เลือกวันเข้าพัก'}</p>
              </>
            )}
          </div>
          <a
            href={quote?.available ? '#booking' : '#'}
            onClick={(e) => {
              if (quote?.available) return;
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`shrink-0 rounded-full px-6 py-3 font-semibold text-white ${quote?.available ? 'bg-ember' : 'bg-forest'}`}
          >
            {quote?.available ? 'จองเลย' : 'เลือกวัน'}
          </a>
        </div>
      </div>
    </div>
  );
}

// มือถือ: เลื่อนดูรูปทีละรูป · จอใหญ่: รูปใหญ่ 1 รูป + รูปเล็กด้านข้าง · แตะเพื่อดูเต็มจอ
function Gallery({ images, name }: { images: CampsiteImage[]; name: string }) {
  const [viewer, setViewer] = useState<number | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (viewer === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewer(null);
      if (e.key === 'ArrowRight') setViewer((v) => (v === null ? v : (v + 1) % images.length));
      if (e.key === 'ArrowLeft') setViewer((v) => (v === null ? v : (v - 1 + images.length) % images.length));
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [viewer, images.length]);

  if (!images.length)
    return (
      <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-pine md:aspect-[21/8]">
        <Landscape className="h-full w-full" />
      </div>
    );

  const shown = images.slice(0, 5);
  const n = shown.length;

  return (
    <>
      {/* มือถือ */}
      <div className="relative -mx-4 sm:mx-0 md:hidden">
        <div
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto sm:rounded-3xl"
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {images.map((img, i) => (
            <button key={img.id} type="button" className="w-full shrink-0 snap-center" onClick={() => setViewer(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={`${name} รูปที่ ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-0.5 text-xs text-white">
            {index + 1}/{images.length}
          </span>
        )}
      </div>

      {/* จอใหญ่ */}
      <div className="hidden h-[440px] gap-2 overflow-hidden rounded-3xl md:grid md:grid-cols-4 md:grid-rows-2 lg:h-[500px]">
        {shown.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setViewer(i)}
            className={`group relative overflow-hidden bg-stone-200 ${tile(i, n)}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={`${name} รูปที่ ${i + 1}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            {i === n - 1 && images.length > n && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-lg font-semibold text-white">
                +{images.length - n} รูป
              </span>
            )}
          </button>
        ))}
      </div>

      {viewer !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90" onClick={() => setViewer(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[viewer].url} alt="" className="max-h-[90vh] max-w-[95vw] object-contain" />
          <button type="button" className="absolute top-4 right-4 rounded-full bg-white/15 px-4 py-2 text-white" aria-label="ปิด">
            ✕
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="รูปก่อนหน้า"
                className="absolute left-2 rounded-full bg-white/15 px-4 py-3 text-2xl text-white md:left-6"
                onClick={(e) => {
                  e.stopPropagation();
                  setViewer((viewer - 1 + images.length) % images.length);
                }}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="รูปถัดไป"
                className="absolute right-2 rounded-full bg-white/15 px-4 py-3 text-2xl text-white md:right-6"
                onClick={(e) => {
                  e.stopPropagation();
                  setViewer((viewer + 1) % images.length);
                }}
              >
                ›
              </button>
              <span className="absolute bottom-5 text-sm text-white/80">
                {viewer + 1}/{images.length}
              </span>
            </>
          )}
        </div>
      )}
    </>
  );
}

// ขนาดช่องรูปในตาราง 4×2 ตามจำนวนรูป
function tile(i: number, n: number) {
  if (n === 1) return 'col-span-4 row-span-2';
  if (i === 0) return 'col-span-2 row-span-2';
  if (n === 2) return 'col-span-2 row-span-2';
  if (n === 3) return 'col-span-2';
  if (n === 4) return i === 1 ? 'col-span-2' : '';
  return '';
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 md:p-6">
      <h2 className="mb-4 flex items-center gap-3 font-display text-lg font-semibold">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-sm text-white">{n}</span>
        {title}
        {hint && <span className="text-sm font-normal text-stone-400">({hint})</span>}
      </h2>
      {children}
    </section>
  );
}

function BookingSkeleton() {
  return (
    <div className="container-page pt-24">
      <div className="aspect-[4/3] animate-pulse rounded-3xl bg-stone-200 md:aspect-[21/8]" />
      <div className="mt-6 h-8 w-1/2 animate-pulse rounded bg-stone-200" />
      <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-stone-100" />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <span className="text-stone-600">{label}</span>
      <span className="shrink-0">{value}</span>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label?: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const box = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="h-10 w-10 rounded-full border border-stone-300 bg-white text-lg hover:border-forest disabled:opacity-30"
        aria-label="ลด"
      >
        −
      </button>
      <span className="w-7 text-center font-semibold">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="h-10 w-10 rounded-full border border-stone-300 bg-white text-lg hover:border-forest disabled:opacity-30"
        aria-label="เพิ่ม"
      >
        +
      </button>
    </div>
  );
  if (!label) return box;
  return (
    <div className="flex items-center justify-between rounded-2xl bg-sand/60 p-3 pl-4">
      <span>{label}</span>
      {box}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-stone-600">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-forest focus:outline-none"
      />
    </label>
  );
}
