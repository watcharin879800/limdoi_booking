import { Suspense } from 'react';
import { RequireLogin } from '@/components/AuthProvider';
import { BookingDetail } from './BookingDetail';

export default function BookingPage() {
  return (
    <RequireLogin>
      <Suspense fallback={<p className="p-6 text-center text-stone-500">กำลังโหลด…</p>}>
        <BookingDetail />
      </Suspense>
    </RequireLogin>
  );
}
