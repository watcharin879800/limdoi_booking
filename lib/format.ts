import type { BookingStatus } from './types';

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const TH_MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

export const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`;

// "2026-12-11" หรือ ISO จาก API -> "11 ธ.ค. 2569"
export function thaiDate(value: string) {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  return `${d} ${TH_MONTHS[m - 1]} ${y + 543}`;
}

export function thaiDateTime(iso: string) {
  return new Date(iso).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', dateStyle: 'medium', timeStyle: 'short' });
}

export function todayStr() {
  return new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
}

export const STATUS: Record<BookingStatus, { label: string; className: string }> = {
  PENDING_PAYMENT: { label: 'รอชำระเงิน', className: 'bg-amber-100 text-amber-800' },
  AWAITING_VERIFICATION: { label: 'รอตรวจสลิป', className: 'bg-sky-100 text-sky-800' },
  CONFIRMED: { label: 'ยืนยันแล้ว', className: 'bg-emerald-100 text-emerald-800' },
  CHECKED_IN: { label: 'เช็กอินแล้ว', className: 'bg-emerald-600 text-white' },
  COMPLETED: { label: 'เสร็จสิ้น', className: 'bg-stone-200 text-stone-700' },
  CANCELLED: { label: 'ยกเลิก', className: 'bg-rose-100 text-rose-700' },
  EXPIRED: { label: 'หมดเวลาชำระ', className: 'bg-stone-200 text-stone-500' },
};
