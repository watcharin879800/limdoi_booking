import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PostCard } from '@/components/Cards';
import { ArrowRightIcon, CalendarIcon, ChevronLeftIcon } from '@/components/Icons';
import { Landscape, Ridge } from '@/components/Landscape';
import { eventRange, thaiDate } from '@/lib/format';
import { getPost, getPosts } from '@/lib/server';

export default function ActivityPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-[50vh] animate-pulse bg-pine" />}>
      <Activity params={params} />
    </Suspense>
  );
}

async function Activity({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, others] = await Promise.all([getPost(id), getPosts(4)]);
  if (!post) notFound();
  const when = eventRange(post.eventStart, post.eventEnd);
  const more = others.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article>
      <header className="relative flex min-h-[55svh] items-end overflow-hidden bg-pine text-white md:min-h-[65vh]">
        {post.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Landscape className="absolute inset-0 h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30" />
        <div className="container-page relative pt-24 pb-16 md:pb-24">
          <Link href="/activities" className="mb-4 inline-flex items-center gap-1 text-sm text-white/80 hover:text-white">
            <ChevronLeftIcon className="h-4 w-4" /> กิจกรรมทั้งหมด
          </Link>
          {when && (
            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-ember px-3 py-1 text-sm font-semibold">
              <CalendarIcon className="h-4 w-4" /> {when}
            </p>
          )}
          <h1 className="max-w-4xl font-display text-4xl leading-tight font-semibold md:text-6xl">{post.title}</h1>
          {post.excerpt && <p className="mt-3 max-w-2xl text-lg text-white/90">{post.excerpt}</p>}
        </div>
        <Ridge className="absolute inset-x-0 -bottom-px h-8 w-full text-sand md:h-12" />
      </header>

      <div className="container-page py-10 md:py-14">
        <div className="mx-auto max-w-2xl">
          {post.publishedAt && <p className="text-sm text-stone-500">โพสต์เมื่อ {thaiDate(post.publishedAt)}</p>}
          <div className="mt-4 text-lg leading-relaxed whitespace-pre-line text-stone-800">{post.content}</div>
          <Link
            href="/campsites"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 font-semibold text-white hover:bg-forest-dark"
          >
            จองลานเพื่อร่วมกิจกรรม <ArrowRightIcon />
          </Link>
        </div>
      </div>

      {more.length > 0 && (
        <section className="container-page pb-6">
          <h2 className="font-display text-2xl font-semibold">กิจกรรมอื่น ๆ</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
