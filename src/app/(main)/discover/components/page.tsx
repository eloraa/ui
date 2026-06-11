import { InfiniteComponentGrid } from '@/components/main/discover/infinite-component-grid';

export const metadata = {
  title: 'Discover Beautiful Screens from Web Apps | UI',
};

export default function DiscoverComponentsPage() {
  return (
    <div className="container py-8">
      <InfiniteComponentGrid />
    </div>
  );
}
