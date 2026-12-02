import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FloatingWidgets } from '@/components/FloatingWidgets';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#3a034e',
};

export const metadata: Metadata = {
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon.png',
  },
  title: {
    default: 'Kashi Service Ecosystem | Golden Beauty Parlour, Events, Plotting, Rent & RB Software',
    template: '%s | Kashi Service',
  },
  description:
    'Multi-Vertical Service Hub powering Golden Beauty Parlour & Academy, Jay Gurudev Events, KashiPlot Real Estate, Commercial Floors & RB Software Hub.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingWidgets />
        </Providers>
      </body>
    </html>
  );
}
