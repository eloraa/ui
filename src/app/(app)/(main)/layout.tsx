import { Header } from '@/components/main/header/header';
import { QueryProvider } from '@/components/main/query-provider';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <QueryProvider>
      <Header />
      {children}
    </QueryProvider>
  );
}
