import { Suspense } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { SettingsContent } from '@/components/main/settings/settings-content';

export default function SettingsPage() {
  return (
    <div className="container -mx-4">
      <Suspense>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
