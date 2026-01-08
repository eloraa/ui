import { Banner } from '@/components/homepage/banner/banner';
import { Features } from '@/components/homepage/banner/features';

export default function Home() {
  return (
    <main className="bg-background">
      <Banner />
      <Features />
    </main>
  );
}
