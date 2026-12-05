import type { Metadata, Viewport } from 'next';
import { Kanit, Noto_Sans_Thai } from 'next/font/google';
import { Suspense } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { MobileNav } from '@/components/MobileNav';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader, StaticHeader } from '@/components/SiteHeader';
import { DEFAULT_SITE, getSite } from '@/lib/server';
import './globals.css';

const thai = Noto_Sans_Thai({ variable: '--font-thai', subsets: ['thai', 'latin'] });
const display = Kanit({ variable: '--font-display-th', subsets: ['thai', 'latin'], weight: ['500', '600'] });

export const metadata: Metadata = {
  title: 'Limdoi Camping | จองลานกางเต็นท์',
  description: 'จองลานกางเต็นท์ เช่าอุปกรณ์ และติดตามกิจกรรมของ Limdoi Camping',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1d4426',
};

async function Header() {
  const site = await getSite();
  return <SiteHeader name={site.name} />;
}

async function Footer() {
  return <SiteFooter site={await getSite()} />;
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="th" className={`${thai.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <AuthProvider>
          <Suspense fallback={<StaticHeader name={DEFAULT_SITE.name} />}>
            <Header />
          </Suspense>
          <main className="flex-1">{children}</main>
          <div className="mt-16 bg-pine pb-mobile-nav md:pb-0">
            <Suspense fallback={<SiteFooter site={DEFAULT_SITE} />}>
              <Footer />
            </Suspense>
          </div>
          <Suspense>
            <MobileNav />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
