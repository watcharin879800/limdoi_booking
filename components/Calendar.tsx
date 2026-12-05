'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { TH_MONTHS_FULL, thaiDate, todayStr } from '@/lib/format';
import type { DayAvailability } from '@/lib/types';

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

const ymd = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const addDays = (date: string, n: number) => {
  const [y, m, d] = date.split('-').map(Number);
  return ymd(y, m - 1, d + n);
};
const nightsBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

interface Props {
  campsiteId: string;
  checkIn: string | null;
  checkOut: string | null;
  onChange: (checkIn: string | null, checkOut: string | null) => void;
}

// แตะวันไหน = เช็กอินวันนั้น และเช็กเอาต์วันถัดไปให้อัตโนมัติ (1 คืน)
// อยากพักต่อ แตะวันที่จะออกซึ่งอยู่หลังวันเช็กอิน
export function Calendar({ campsiteId, checkIn, checkOut, onChange }: Props) {
  const today = todayStr();
  const [month, setMonth] = useState(() => {
    const [y, m] = today.split('-').map(Number);
    return { y, m: m - 1 };
  });
  const [days, setDays] = useState<Record<string, DayAvailability>>({});

  const from = ymd(month.y, month.m, 1);
  const to = ymd(month.y, month.m + 1, 1);

  useEffect(() => {
    let cancelled = false;
    api<DayAvailability[]>(`/campsites/${campsiteId}/availability?from=${from}&to=${to}`)
      .then((list) => {
        if (!cancelled) setDays((prev) => ({ ...prev, ...Object.fromEntries(list.map((d) => [d.date, d])) }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [campsiteId, from, to]);

  const firstWeekday = new Date(`${from}T00:00:00Z`).getUTCDay();
  const daysInMonth = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => ymd(month.y, month.m, i + 1)),
  ];
  const canGoBack = from > today.slice(0, 8) + '01';

  const isFull = (date: string) => {
    const info = days[date];
    return info ? !info.available : false;
  };

  // ขยายวันเช็กเอาต์ไปถึง date ได้ ถ้าทุกคืนในช่วงนั้นยังว่าง
  function canExtendTo(date: string) {
    if (!checkIn || date <= checkIn) return false;
    for (let d = checkIn; d < date; d = addDays(d, 1)) if (isFull(d)) return false;
    return true;
  }

  function pick(date: string) {
    if (checkIn && date !== checkOut && canExtendTo(date)) onChange(checkIn, date);
    else onChange(date, addDays(date, 1));
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoBack}
          onClick={() => setMonth(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))}
          className="rounded-lg px-3 py-1 text-lg disabled:opacity-30"
          aria-label="เดือนก่อน"
        >
          ‹
        </button>
        <p className="font-semibold">
          {TH_MONTHS_FULL[month.m]} {month.y + 543}
        </p>
        <button
          type="button"
          onClick={() => setMonth(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))}
          className="rounded-lg px-3 py-1 text-lg"
          aria-label="เดือนถัดไป"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-stone-500">
        {WEEKDAYS.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) return <div key={`e${i}`} />;
          const info = days[date];
          const past = date < today;
          const full = isFull(date);
          // วันเช็กเอาต์เลือกได้แม้คืนนั้นเต็ม เพราะไม่ได้พักคืนนั้น
          const disabled = past || (full && !canExtendTo(date));
          const isStart = date === checkIn;
          const isEnd = date === checkOut;
          const inRange = checkIn && checkOut && date > checkIn && date < checkOut;
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              onClick={() => pick(date)}
              className={[
                'flex aspect-square flex-col items-center justify-center rounded-lg text-sm',
                isStart || isEnd ? 'bg-forest text-white' : inRange ? 'bg-forest/15' : 'hover:bg-stone-100',
                disabled ? 'cursor-not-allowed text-stone-300' : '',
              ].join(' ')}
            >
              <span>{Number(date.slice(8))}</span>
              {info && !past && (
                <span className={`text-[10px] leading-none ${isStart || isEnd ? 'text-white/80' : full ? 'text-rose-400' : 'text-stone-400'}`}>
                  {info.closed ? 'ปิด' : info.booked ? 'เต็ม' : 'ว่าง'}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {checkIn && checkOut ? (
        <div className="mt-3 rounded-xl bg-forest/10 p-3 text-center text-sm">
          <p className="font-semibold text-forest-dark">
            เข้า {thaiDate(checkIn)} → ออก {thaiDate(checkOut)} · {nightsBetween(checkIn, checkOut)} คืน
          </p>
          <p className="mt-1 text-xs text-stone-500">
            อยากพักต่อ แตะวันที่จะเช็กเอาต์ ·{' '}
            <button type="button" onClick={() => onChange(null, null)} className="font-semibold text-forest underline">
              เลือกวันใหม่
            </button>
          </p>
        </div>
      ) : (
        <p className="mt-2 text-center text-xs text-stone-500">แตะวันที่จะเข้าพัก</p>
      )}
    </div>
  );
}
