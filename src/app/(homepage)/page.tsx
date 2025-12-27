import { Banner } from '@/components/banner/banner';
import { Features } from '@/components/banner/features';

export default function Home() {
  return (
    <main className="bg-background">
      <Banner />
      <Features />
    </main>
  );
}
