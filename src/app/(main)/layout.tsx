import { Header } from '@/components/main/header/header';
import { QueryProvider } from '@/components/main/query-provider';

export default function RootLayout({
  children,
  settingsModal,
}: Readonly<{
  children: React.ReactNode;
  settingsModal: React.ReactNode;
}>) {
  return (
    <QueryProvider>
      <Header />
      {children}
      {settingsModal}
    </QueryProvider>
  );
}
