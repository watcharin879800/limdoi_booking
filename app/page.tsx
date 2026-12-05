import Link from 'next/link';
import { Suspense } from 'react';
import { CampsiteCard, CardSkeleton, PostCard } from '@/components/Cards';
import { ArrowRightIcon, ClockIcon, FacebookIcon, LineIcon, PhoneIcon, PinIcon } from '@/components/Icons';
import { Landscape, Ridge } from '@/components/Landscape';
import { DEFAULT_SITE, getCampsites, getPosts, getSite } from '@/lib/server';
import type { SiteInfo } from '@/lib/types';

export default function Home() {
  return (
    <>
      <Suspense fallback={<Hero site={DEFAULT_SITE} />}>
        <HeroSection />
      </Suspense>
      <Suspense>
        <Highlights />
      </Suspense>

      <section id="campsites" className="container-page py-16 md:py-24">
        <SectionTitle eyebrow="ลานกางเต็นท์" title="เลือกลานที่ใช่ แล้วออกไปพักกัน" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Suspense fallback={<CardSkeleton />}>
            <Campsites />
          </Suspense>
        </div>
      </section>

      <Suspense>
        <Activities />
      </Suspense>
      <Suspense>
        <AboutAndContact />
      </Suspense>

      <section className="container-page pt-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-dark px-6 py-14 text-center text-white md:py-20">
          <Landscape className="absolute inset-0 h-full w-full opacity-40" />
          <div className="relative space-y-5">
            <h2 className="font-display text-3xl font-semibold md:text-4xl">พร้อมออกไปกางเต็นท์แล้วหรือยัง?</h2>
            <p className="text-white/85">ดูวันว่าง เลือกอุปกรณ์ และจองผ่าน LINE ได้ในไม่กี่นาที</p>
            <Link
              href="/campsites"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-semibold text-forest-dark hover:bg-white/90"
            >
              จองเลย <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm font-semibold tracking-wide text-ember">{eyebrow}</p>
        <h2 className="mt-1 font-display text-3xl font-semibold md:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

async function HeroSection() {
  return <Hero site={await getSite()} />;
}

function Hero({ site }: { site: SiteInfo }) {
  return (
    <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-pine text-white md:min-h-[92vh]">
      {site.heroImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={site.heroImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Landscape className="absolute inset-0 h-full w-full" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />
      <div className="container-page relative pb-24 md:pb-32">
        <p className="mb-3 inline-block rounded-full bg-white/15 px-4 py-1 text-sm backdrop-blur">ลานกางเต็นท์</p>
        <h1 className="font-display text-5xl leading-tight font-semibold drop-shadow md:text-7xl">{site.name}</h1>
        <p className="mt-4 max-w-xl text-lg text-white/90 md:text-xl">{site.tagline}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="#campsites"
            className="inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3.5 font-semibold text-white shadow-lg hover:bg-ember/90"
          >
            ดูลานและจอง <ArrowRightIcon />
          </Link>
          <Link
            href="/activities"
            className="rounded-full border border-white/60 px-7 py-3.5 font-semibold backdrop-blur hover:bg-white/10"
          >
            กิจกรรม
          </Link>
        </div>
        {(site.checkInTime || site.checkOutTime) && (
          <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/80">
            <ClockIcon className="h-4 w-4" />
            {site.checkInTime && <span>เช็กอิน {site.checkInTime}</span>}
            {site.checkOutTime && <span>เช็กเอาต์ {site.checkOutTime}</span>}
          </p>
        )}
      </div>
      <Ridge className="absolute inset-x-0 -bottom-px h-10 w-full text-sand md:h-16" />
    </section>
  );
}

async function Highlights() {
  const { highlights } = await getSite();
  if (!highlights.length) return null;
  return (
    <section className="container-page pt-12 md:pt-16">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {highlights.map((h, i) => (
          <div key={i} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-2xl">{h.icon || '⭐'}</span>
            <p className="mt-3 font-semibold">{h.title}</p>
            {h.detail && <p className="mt-1 text-sm text-stone-600">{h.detail}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

async function Campsites() {
  const list = await getCampsites();
  if (!list.length)
    return <p className="col-span-full rounded-3xl bg-white p-10 text-center text-stone-500">ยังไม่มีลานเปิดให้จอง</p>;
  return list.map((c) => <CampsiteCard key={c.id} campsite={c} />);
}

async function Activities() {
  const posts = await getPosts(4);
  if (!posts.length) return null;
  const [first, ...rest] = posts;
  return (
    <section className="bg-cream py-16 md:py-24">
      <div className="container-page">
        <SectionTitle
          eyebrow="กิจกรรมและข่าวสาร"
          title="มีอะไรเกิดขึ้นที่ลานบ้าง"
          action={
            <Link href="/activities" className="inline-flex items-center gap-1 font-semibold text-forest hover:underline">
              ดูทั้งหมด <ArrowRightIcon />
            </Link>
          }
        />
        {/* มือถือ: เลื่อนซ้ายขวา · จอใหญ่: โพสต์แรกใหญ่ ที่เหลือเรียงข้าง */}
        <div className="scrollbar-none -mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          <div className="w-[85%] shrink-0 snap-start md:col-span-2 md:row-span-2 md:w-auto">
            <PostCard post={first} large />
          </div>
          {rest.slice(0, 2).map((p) => (
            <div key={p.id} className="w-[85%] shrink-0 snap-start md:w-auto">
              <PostCard post={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function AboutAndContact() {
  const site = await getSite();
  const hasContact = site.address || site.phone || site.lineUrl || site.lineId || site.facebookUrl || site.mapUrl;
  if (!site.about && !hasContact) return null;
  return (
    <section className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-2 lg:items-center lg:gap-16">
      <div className="relative">
        <div className="aspect-[4/3] overflow-hidden rounded-[2rem] bg-pine shadow-xl">
          {site.aboutImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={site.aboutImageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <Landscape className="h-full w-full" />
          )}
        </div>
        <div className="absolute -right-3 -bottom-5 hidden h-24 w-24 rounded-full bg-ember/90 md:block" aria-hidden />
      </div>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold tracking-wide text-ember">เกี่ยวกับเรา</p>
          <h2 className="mt-1 font-display text-3xl font-semibold md:text-4xl">{site.name}</h2>
        </div>
        {site.about && <p className="whitespace-pre-line leading-relaxed text-stone-700">{site.about}</p>}
        {hasContact && (
          <div className="space-y-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/60">
            {site.address && (
              <p className="flex gap-3">
                <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <span className="whitespace-pre-line">{site.address}</span>
              </p>
            )}
            {site.phone && (
              <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 hover:text-forest">
                <PhoneIcon className="h-5 w-5 text-forest" />
                {site.phone}
              </a>
            )}
            {site.lineId && (
              <p className="flex items-center gap-3">
                <LineIcon className="h-5 w-5 text-[#06c755]" />
                {site.lineId}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              {site.mapUrl && (
                <a href={site.mapUrl} target="_blank" rel="noreferrer" className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">
                  นำทางด้วย Google Maps
                </a>
              )}
              {site.lineUrl && (
                <a href={site.lineUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#06c755] px-5 py-2.5 text-sm font-semibold text-white">
                  <LineIcon className="h-4 w-4" /> แชท LINE
                </a>
              )}
              {site.facebookUrl && (
                <a href={site.facebookUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#1877f2] px-5 py-2.5 text-sm font-semibold text-white">
                  <FacebookIcon className="h-4 w-4" /> Facebook
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
