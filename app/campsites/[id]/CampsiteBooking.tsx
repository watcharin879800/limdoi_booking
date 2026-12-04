'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { RequireLogin, useAuth } from '@/components/AuthProvider';
import { Calendar } from '@/components/Calendar';
import { api } from '@/lib/api';
import { baht, thaiDate } from '@/lib/format';
import type { Booking, Campsite, Equipment, Quote } from '@/lib/types';

export function CampsiteBooking() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { customer } = useAuth();

  const [campsite, setCampsite] = useState<Campsite | null>(null);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [tents, setTents] = useState(1);
  const [guests, setGuests] = useState(2);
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
  const [photo, setPhoto] = useState(0);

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
  const quoteKey = checkIn && checkOut ? JSON.stringify({ campsiteId: id, checkIn, checkOut, tents, guests, items }) : null;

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

  if (loadError) return <p className="p-6 text-center text-rose-600">{loadError}</p>;
  if (!campsite) return <p className="p-6 text-center text-stone-500">กำลังโหลด…</p>;

  const maxGuests = tents * campsite.maxGuestsPerTent;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await api<Booking>('/bookings', {
        method: 'POST',
        json: { campsiteId: id, checkIn, checkOut, tents, guests, items, contactName, phone, email, note },
      });
      router.replace(`/bookings/${booking.code}?new=1`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="relative bg-stone-200">
        {campsite.images.length ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={campsite.images[photo]?.url} alt={campsite.name} className="aspect-[4/3] w-full object-cover" />
            {campsite.images.length > 1 && (
              <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
                {campsite.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setPhoto(i)}
                    className={`h-2 w-2 rounded-full ${i === photo ? 'bg-white' : 'bg-white/50'}`}
                    aria-label={`รูปที่ ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center text-6xl">⛺</div>
        )}
        <Link href="/" className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm">
          ‹ กลับ
        </Link>
      </div>

      <div className="space-y-5 p-4">
        <section>
          <h1 className="text-2xl font-bold">{campsite.name}</h1>
          <p className="mt-1 text-sm">
            <span className="font-semibold text-forest">{baht(campsite.pricePerNight)}</span> / เต็นท์ / คืน
            {campsite.weekendPrice != null && campsite.weekendPrice !== campsite.pricePerNight && (
              <> · คืนศุกร์-เสาร์ {baht(campsite.weekendPrice)}</>
            )}
          </p>
          <p className="text-xs text-stone-500">สูงสุด {campsite.maxGuestsPerTent} คนต่อเต็นท์</p>
          {campsite.description && <p className="mt-3 whitespace-pre-line text-stone-700">{campsite.description}</p>}
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">1. เลือกวันที่</h2>
          <Calendar
            campsiteId={campsite.id}
            checkIn={checkIn}
            checkOut={checkOut}
            tents={tents}
            onChange={(a, b) => {
              setCheckIn(a);
              setCheckOut(b);
            }}
          />
          {checkIn && (
            <p className="text-center text-sm">
              {thaiDate(checkIn)} → {checkOut ? thaiDate(checkOut) : '…'}
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">2. จำนวน</h2>
          <Stepper
            label="เต็นท์"
            value={tents}
            min={1}
            max={campsite.capacity}
            onChange={(v) => {
              setTents(v);
              setGuests((g) => Math.min(g, v * campsite.maxGuestsPerTent));
            }}
          />
          <Stepper label="ผู้เข้าพัก (คน)" value={guests} min={1} max={maxGuests} onChange={setGuests} />
        </section>

        {equipment.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-semibold">3. เช่าอุปกรณ์เพิ่ม (ไม่บังคับ)</h2>
            {equipment.map((eq) => (
              <div key={eq.id} className="flex items-center gap-3 rounded-xl bg-white p-3">
                {eq.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={eq.imageUrl} alt={eq.name} className="h-14 w-14 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-stone-100 text-2xl">🎒</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{eq.name}</p>
                  <p className="text-xs text-stone-500">{baht(eq.pricePerNight)} / ชิ้น / คืน</p>
                  {eq.description && <p className="truncate text-xs text-stone-500">{eq.description}</p>}
                </div>
                <Stepper
                  value={qty[eq.id] ?? 0}
                  min={0}
                  max={eq.stock}
                  onChange={(v) => setQty((q) => ({ ...q, [eq.id]: v }))}
                />
              </div>
            ))}
          </section>
        )}

        {quoteError && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{quoteError}</p>}

        {quote && (
          <section className="rounded-2xl bg-white p-4">
            <h2 className="mb-2 font-semibold">สรุปราคา</h2>
            <Row label={`ค่าลาน ${quote.nights} คืน × ${tents} เต็นท์`} value={baht(quote.campsiteAmount)} />
            {quote.items.map((i) => (
              <Row key={i.equipmentId} label={`${i.name} × ${i.quantity} (${quote.nights} คืน)`} value={baht(i.amount)} />
            ))}
            <div className="mt-2 flex justify-between border-t pt-2 text-lg font-bold">
              <span>รวม</span>
              <span className="text-forest">{baht(quote.totalAmount)}</span>
            </div>
            {!quote.available && (
              <ul className="mt-3 space-y-1 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                {quote.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        {quote?.available && (
          <RequireLogin>
            <form onSubmit={submit} className="space-y-3 rounded-2xl bg-white p-4">
              <h2 className="font-semibold">ข้อมูลผู้จอง</h2>
              <Field label="ชื่อผู้ติดต่อ" value={contactName} onChange={setContactName} required />
              <Field label="เบอร์โทร" type="tel" value={phone} onChange={setPhone} required />
              <Field label="อีเมล (ส่งเลขการจองไปที่นี่)" type="email" value={email} onChange={setEmail} required />
              <label className="block text-sm">
                <span className="text-stone-600">หมายเหตุ</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                />
              </label>
              {submitError && <p className="whitespace-pre-line rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{submitError}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-forest py-3 font-semibold text-white disabled:opacity-60"
              >
                {submitting ? 'กำลังจอง…' : `ยืนยันการจอง ${baht(quote.totalAmount)}`}
              </button>
            </form>
          </RequireLogin>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5 text-sm">
      <span className="text-stone-600">{label}</span>
      <span>{value}</span>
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
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="h-9 w-9 rounded-full border border-stone-300 text-lg disabled:opacity-30"
        aria-label="ลด"
      >
        −
      </button>
      <span className="w-6 text-center font-semibold">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="h-9 w-9 rounded-full border border-stone-300 text-lg disabled:opacity-30"
        aria-label="เพิ่ม"
      >
        +
      </button>
    </div>
  );
  if (!label) return box;
  return (
    <div className="flex items-center justify-between rounded-xl bg-white p-3">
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
        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
      />
    </label>
  );
}
