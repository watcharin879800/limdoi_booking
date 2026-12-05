import { Suspense } from 'react';
import { CampsiteCard, CardSkeleton } from '@/components/Cards';
import { PageHero } from '@/components/PageHero';
import { getCampsites } from '@/lib/server';

export default function CampsitesPage() {
  return (
    <>
      <PageHero title="ลานกางเต็นท์" subtitle="เลือกลาน ดูวันว่าง แล้วจองได้ทันที" />
      <div className="container-page grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <Suspense fallback={<CardSkeleton />}>
          <List />
        </Suspense>
      </div>
    </>
  );
}

async function List() {
  const list = await getCampsites();
  if (!list.length)
    return <p className="col-span-full rounded-3xl bg-white p-10 text-center text-stone-500">ยังไม่มีลานเปิดให้จอง</p>;
  return list.map((c) => <CampsiteCard key={c.id} campsite={c} />);
}
