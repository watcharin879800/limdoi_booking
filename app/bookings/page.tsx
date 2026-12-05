import { RequireLogin } from '@/components/AuthProvider';
import { PageHero } from '@/components/PageHero';
import { BookingHistory } from './BookingHistory';

export default function BookingsPage() {
  return (
    <>
      <PageHero title="การจองของฉัน" subtitle="ดูสถานะ แนบสลิป และรายละเอียดการจองทั้งหมด" />
      <div className="container-page max-w-3xl py-8">
        <RequireLogin message="เข้าสู่ระบบด้วย LINE เพื่อดูประวัติการจองของคุณ">
          <BookingHistory />
        </RequireLogin>
      </div>
    </>
  );
}
