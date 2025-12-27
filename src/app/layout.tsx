import type { Metadata } from 'next';
import { IBM_Plex_Mono, Inter } from 'next/font/google';
import './globals.css';
import { Theme } from './theme';
import { Header } from '@/components/header/header';
import { Footer } from '@/components/footer/footer';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

const ibm_plex_mono = IBM_Plex_Mono({
  variable: '--font-mono',
  weight: ['100', '200', '300', '400', '500', '600', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'UI',
  description: 'Inspiration for UI Interfaces',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${ibm_plex_mono.variable} antialiased`} suppressHydrationWarning>
      <body>
        <div style={{ display: 'contents' }}>
          <Theme />
          <Header />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
