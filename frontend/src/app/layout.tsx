import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Poppins, JetBrains_Mono, Dancing_Script } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-script',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#15803D',
};

export const metadata: Metadata = {
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Kashi Service',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon.png',
  },
  title: {
    default: 'Kashi Service | Golden Beauty, Events, Plotting, Rent & Software',
    template: '%s | Kashi Service',
  },
  description:
    'Multi-Vertical Service Platform powering Golden Beauty Parlour, Jay Gurudev Events, KashiPlot Real Estate, Commercial Floors & RB Software.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${poppins.variable} ${jetbrains.variable} ${dancingScript.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#1F2937] selection:bg-[#15803D]/15 selection:text-[#15803D]">
        <Providers>
          <Navbar />
          <main className="flex-1 mobile-app-shell-pad">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
