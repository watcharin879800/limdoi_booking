import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Thai } from 'next/font/google';
import { Suspense } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { BottomNav } from '@/components/BottomNav';
import './globals.css';

const thai = Noto_Sans_Thai({ variable: '--font-thai', subsets: ['thai', 'latin'] });

export const metadata: Metadata = {
  title: 'จองลานกางเต็นท์ | Limdoi Camping',
  description: 'จองลานกางเต็นท์และเช่าอุปกรณ์ Limdoi Camping',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2f6b3a',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="th" className={`${thai.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <AuthProvider>
          <main className="mx-auto max-w-lg pb-24">{children}</main>
          <Suspense>
            <BottomNav />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
