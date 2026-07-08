import { Suspense } from 'react';
import { OpenClawAgentList } from '@/components/settings/OpenClawAgentList';

export default function OpenClawSettingsPage() {
  return (
    <div className="container mx-auto p-4 min-h-screen">
      <Suspense fallback={<div>Loading OpenClaw Agents...</div>}>
        <OpenClawAgentList />
      </Suspense>
    </div>
  );
}
