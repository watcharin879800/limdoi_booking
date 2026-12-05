import { Suspense } from 'react';
import { RequireLogin } from '@/components/AuthProvider';
import { BookingDetail } from './BookingDetail';

export default function BookingPage() {
  return (
    <div className="container-page max-w-2xl pt-20 md:pt-24">
      <RequireLogin message="เข้าสู่ระบบด้วย LINE เพื่อดูการจองนี้">
        <Suspense fallback={<p className="p-6 text-center text-stone-500">กำลังโหลด…</p>}>
          <BookingDetail />
        </Suspense>
      </RequireLogin>
    </div>
  );
}
