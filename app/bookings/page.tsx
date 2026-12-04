import { RequireLogin } from '@/components/AuthProvider';
import { BookingHistory } from './BookingHistory';

export default function BookingsPage() {
  return (
    <>
      <header className="bg-forest px-5 pt-8 pb-6 text-white">
        <h1 className="text-2xl font-bold">ประวัติการจอง</h1>
      </header>
      <RequireLogin>
        <BookingHistory />
      </RequireLogin>
    </>
  );
}
