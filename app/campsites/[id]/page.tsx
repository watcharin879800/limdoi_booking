import { Suspense } from 'react';
import { CampsiteBooking } from './CampsiteBooking';

export default function CampsitePage() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-stone-500">กำลังโหลด…</p>}>
      <CampsiteBooking />
    </Suspense>
  );
}
