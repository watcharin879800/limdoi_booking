import { Suspense } from 'react';
import { CardSkeleton, PostCard } from '@/components/Cards';
import { PageHero } from '@/components/PageHero';
import { getPosts } from '@/lib/server';

export default function ActivitiesPage() {
  return (
    <>
      <PageHero title="กิจกรรมและข่าวสาร" subtitle="อัปเดตกิจกรรม เทศกาล และข่าวจากลาน" />
      <div className="container-page grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <Suspense fallback={<CardSkeleton />}>
          <List />
        </Suspense>
      </div>
    </>
  );
}

async function List() {
  const posts = await getPosts(50);
  if (!posts.length)
    return <p className="col-span-full rounded-3xl bg-white p-10 text-center text-stone-500">ยังไม่มีกิจกรรม แวะมาดูใหม่เร็ว ๆ นี้</p>;
  return posts.map((p) => <PostCard key={p.id} post={p} />);
}
