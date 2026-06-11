import type { Metadata } from 'next';
import { Geist, Noto_Sans_Devanagari } from 'next/font/google';
import { BottomNav } from '@/components/layout/BottomNav';
import { InstallBanner } from '@/components/pwa/InstallBanner';
import { AppProviders } from '@/providers/AppProviders';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: '--font-noto-devanagari',
  subsets: ['devanagari'],
  weight: ['400', '500', '700'],
});

export const metadata: Metadata = {
  title: 'Jhilko — Send love anywhere in Nepal',
  description: 'City-to-city gift delivery. Local partners, same-day fulfillment.',
  manifest: '/manifest.json',
  themeColor: '#FF4D6D',
  appleWebApp: {
    capable: true,
    title: 'Jhilko',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ne" className={`${geistSans.variable} ${notoDevanagari.variable} h-full`}>
      <body className="min-h-full antialiased">
        <AppProviders>
          <div className="pb-24">{children}</div>
          <BottomNav />
          <InstallBanner />
        </AppProviders>
      </body>
    </html>
  );
}
