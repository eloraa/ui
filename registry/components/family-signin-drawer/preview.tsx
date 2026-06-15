import { IBM_Plex_Mono, Inter } from 'next/font/google';
import { ThemeResolver } from '@/app/theme-resolver';
import { Toaster } from '@/components/ui/sonner';
import { SignInDrawer } from './family-signin-drawer';
import './_css/globals.css';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

const ibm_plex_mono = IBM_Plex_Mono({
  variable: '--font-mono',
  weight: ['100', '200', '300', '400', '500', '600', '700'],
  subsets: ['latin'],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${ibm_plex_mono.variable} antialiased family-sign-in-drawer`} suppressHydrationWarning>
      <body>
        <div style={{ display: 'contents' }}>
          <ThemeResolver />
          <SignInDrawer />
          <Toaster />
        </div>
      </body>
    </html>
  );
}
