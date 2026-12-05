'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { API_URL, api, tokenStore } from '@/lib/api';
import { STATUS, baht, thaiDate, thaiDateTime } from '@/lib/format';
import type { Booking, PaymentInfo } from '@/lib/types';

export function BookingDetail() {
  const { code } = useParams<{ code: string }>();
  const isNew = useSearchParams().get('new') === '1';
  const [booking, setBooking] = useState<Booking | null>(null);
  const [pay, setPay] = useState<PaymentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    api<Booking>(`/bookings/me/${encodeURIComponent(code)}`).then(setBooking, (e: Error) => setError(e.message));
  }, [code]);

  useEffect(() => {
    load();
    api<PaymentInfo>('/settings/payment').then(setPay, () => undefined);
  }, [load]);

  if (error) return <p className="p-6 text-center text-rose-600">{error}</p>;
  if (!booking) return <p className="p-6 text-center text-stone-500">กำลังโหลด…</p>;

  const status = STATUS[booking.status];
  const canPay = booking.status === 'PENDING_PAYMENT' && booking.expiresAt && new Date(booking.expiresAt) > new Date();
  const lastRejected = booking.payments.find((p) => p.status === 'REJECTED');

  async function uploadSlip() {
    if (!file) return;
    setBusy(true);
    setActionError(null);
    try {
      const form = new FormData();
      form.append('slip', file);
      const updated = await api<Booking>(`/bookings/me/${encodeURIComponent(code)}/slip`, { method: 'POST', body: form });
      setBooking(updated);
      setFile(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    if (!confirm('ยืนยันยกเลิกการจองนี้?')) return;
    setBusy(true);
    setActionError(null);
    try {
      setBooking(await api<Booking>(`/bookings/me/${encodeURIComponent(code)}/cancel`, { method: 'POST' }));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function viewSlip(paymentId: string) {
    const res = await fetch(`${API_URL}/bookings/me/payments/${paymentId}/slip`, {
      headers: { Authorization: `Bearer ${tokenStore.get()}` },
    });
    if (res.ok) window.open(URL.createObjectURL(await res.blob()), '_blank');
  }

  return (
    <div className="space-y-4">
      <Link href="/bookings" className="text-sm text-stone-500">
        ‹ ประวัติการจอง
      </Link>

      {isNew && booking.status === 'PENDING_PAYMENT' && (
        <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-800">
          <p className="font-semibold">จองสำเร็จ!</p>
          <p className="text-sm">เราส่งเลขการจองไปที่ {booking.email} แล้ว กรุณาชำระเงินและแนบสลิปด้านล่าง</p>
        </div>
      )}

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 text-center">
        <p className="text-sm text-stone-500">เลขการจอง</p>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(booking.code);
            setCopied(true);
          }}
          className="font-mono text-2xl font-bold tracking-wider"
        >
          {booking.code}
        </button>
        <p className="text-xs text-stone-400">{copied ? 'คัดลอกแล้ว' : 'แตะเพื่อคัดลอก'}</p>
        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm ${status.className}`}>{status.label}</span>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 text-sm">
        <h2 className="mb-2 text-base font-semibold">{booking.campsite.name}</h2>
        <Row label="เช็กอิน" value={thaiDate(booking.checkIn)} />
        <Row label="เช็กเอาต์" value={thaiDate(booking.checkOut)} />
        <Row label="จำนวน" value={`${booking.nights} คืน · ${booking.guests} คน`} />
        <Row label="ค่าลาน" value={baht(booking.campsiteAmount)} />
        {booking.items.map((i) => (
          <Row key={i.id} label={`${i.name} × ${i.quantity}`} value={baht(i.amount)} />
        ))}
        <div className="mt-2 flex justify-between border-t pt-2 text-base font-bold">
          <span>รวม</span>
          <span className="text-forest">{baht(booking.totalAmount)}</span>
        </div>
        <div className="mt-3 border-t pt-2 text-stone-600">
          <p>
            {booking.contactName} · {booking.phone}
          </p>
          <p>{booking.email}</p>
          {booking.note && <p className="mt-1">หมายเหตุ: {booking.note}</p>}
        </div>
      </section>

      {canPay && (
        <section className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
          <h2 className="font-semibold">ชำระเงิน {baht(booking.totalAmount)}</h2>
          {lastRejected && (
            <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              สลิปก่อนหน้าไม่ผ่านการตรวจสอบ{lastRejected.reviewNote && `: ${lastRejected.reviewNote}`} กรุณาแนบใหม่
            </p>
          )}
          {pay && !(pay.bankName || pay.accountName || pay.accountNumber || pay.promptPay || pay.note) && (
            <p className="rounded-xl bg-sand p-3 text-sm text-stone-600">กรุณาติดต่อเจ้าหน้าที่เพื่อขอช่องทางชำระเงิน</p>
          )}
          {pay && (pay.bankName || pay.accountName || pay.accountNumber || pay.promptPay || pay.note) && (
            <div className="rounded-xl bg-sand p-3 text-sm">
              {pay.bankName && <p>ธนาคาร: {pay.bankName}</p>}
              {pay.accountName && <p>ชื่อบัญชี: {pay.accountName}</p>}
              {pay.accountNumber && <p className="font-mono text-base">เลขบัญชี: {pay.accountNumber}</p>}
              {pay.promptPay && <p className="font-mono text-base">พร้อมเพย์: {pay.promptPay}</p>}
              {pay.note && <p className="mt-1 whitespace-pre-line text-stone-600">{pay.note}</p>}
            </div>
          )}
          <p className="text-sm text-amber-700">กรุณาแนบสลิปภายใน {thaiDateTime(booking.expiresAt!)}</p>
          <label className="block cursor-pointer rounded-xl border-2 border-dashed border-stone-300 p-4 text-center text-sm">
            {file ? file.name : 'แตะเพื่อเลือกรูปสลิป'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            onClick={uploadSlip}
            disabled={!file || busy}
            className="w-full rounded-xl bg-forest py-3 font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'กำลังส่ง…' : 'ส่งสลิป'}
          </button>
        </section>
      )}

      {booking.status === 'AWAITING_VERIFICATION' && (
        <p className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-800">
          ได้รับสลิปแล้ว เจ้าหน้าที่กำลังตรวจสอบ เมื่อยืนยันแล้วจะแจ้งทาง LINE และอีเมล
        </p>
      )}
      {booking.status === 'CONFIRMED' && (
        <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
          การจองยืนยันแล้ว กรุณาแสดงเลขการจองตอนเช็กอิน
        </p>
      )}

      {booking.payments.length > 0 && (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60 text-sm">
          <h2 className="mb-2 font-semibold">สลิปที่แนบ</h2>
          {booking.payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-1">
              <button type="button" onClick={() => viewSlip(p.id)} className="text-forest underline">
                {thaiDateTime(p.createdAt)}
              </button>
              <span className="text-stone-500">
                {p.status === 'PENDING' ? 'รอตรวจ' : p.status === 'APPROVED' ? 'ผ่าน' : 'ไม่ผ่าน'}
              </span>
            </div>
          ))}
        </section>
      )}

      {actionError && <p className="whitespace-pre-line rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{actionError}</p>}

      {booking.status === 'PENDING_PAYMENT' && (
        <button type="button" onClick={cancel} disabled={busy} className="w-full py-2 text-sm text-rose-600">
          ยกเลิกการจอง
        </button>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5">
      <span className="text-stone-600">{label}</span>
      <span>{value}</span>
    </div>
  );
}
