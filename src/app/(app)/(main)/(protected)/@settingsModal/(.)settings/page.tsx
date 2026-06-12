import { Suspense } from 'react';
import { SettingsModalClient } from '@/components/main/settings/settings-modal-client';
import { SettingsContent } from '@/components/main/settings/settings-content';

export default function SettingsInterceptedPage() {
  return (
    <SettingsModalClient>
      <Suspense>
        <SettingsContent />
      </Suspense>
    </SettingsModalClient>
  );
}
