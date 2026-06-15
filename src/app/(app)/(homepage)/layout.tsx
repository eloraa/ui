import { Footer } from '@/components/homepage/footer/footer';
import { Header } from '@/components/homepage/header/header';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
