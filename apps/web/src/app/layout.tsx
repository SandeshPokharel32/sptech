import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { Providers } from '@/components/providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'GadgetHub — Tech that keeps up with you',
    template: '%s | GadgetHub',
  },
  description:
    'Smartphones, laptops, audio, wearables and more — genuine gadgets delivered across Nepal. Pay securely with eSewa.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Type system: Bricolage Grotesque (display) · Manrope (body) · IBM Plex Mono (accents).
            Runtime font loading keeps builds network-independent. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <div className="mx-auto flex w-full max-w-[1560px] flex-1 flex-col p-2 sm:p-3">
            <div className="flex flex-1 flex-col overflow-clip rounded-3xl bg-background shadow-sm">
              <Header />
              <div className="flex-1">{children}</div>
              <Footer />
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
