import { Brands } from '@/components/dashboard/brands/brands';
import { Components } from '@/components/dashboard/components/components';
import { Keywords } from '@/components/dashboard/keywords/keywords';

export default async function DashboardPage() {
  return (
    <div className="py-4 h-full pl-1 pr-4">
      <div className="grid lg:grid-cols-3 xl:grid-cols-6 h-full gap-4">
        <div className="h-full bg-popover rounded-[24px] border xl:col-span-2">
          <Components />
        </div>
        <div className="h-full bg-popover rounded-[24px] border xl:col-span-2">
          <Brands />
        </div>
        <div className="h-full bg-popover rounded-[24px] border xl:col-span-2">
          <Keywords />
        </div>
      </div>
    </div>
  );
}
