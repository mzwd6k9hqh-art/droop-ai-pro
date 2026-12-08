import { Monitor, Smartphone } from 'lucide-react';
import type { StoreConfig } from '@/components/StorePreview';
import { generateTemplateStoreHTML } from '@/lib/templateStoreHTML';

export function DesignPreview({ config }: { config: StoreConfig }) {
  const html = generateTemplateStoreHTML(config);
  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className="min-w-0 space-y-2">
        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Monitor className="size-4" />Desktop</p>
        <iframe title="Desktop design preview" srcDoc={html} sandbox="allow-popups" className="h-[520px] w-full rounded-lg border border-border bg-background" />
      </div>
      <div className="mx-auto w-[240px] space-y-2">
        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Smartphone className="size-4" />Phone</p>
        <iframe title="Phone design preview" srcDoc={html} sandbox="allow-popups" className="h-[520px] w-full rounded-lg border border-border bg-background" />
      </div>
    </div>
  );
}