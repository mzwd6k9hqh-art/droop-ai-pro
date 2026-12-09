import { useState } from 'react';
import { Check, Eye, Palette, RefreshCw, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { StoreConfig } from '@/components/StorePreview';
import { generateTemplateStoreHTML } from '@/lib/templateStoreHTML';
import { DesignPreview } from './DesignPreview';
import { cn } from '@/lib/utils';

export interface DesignVariant extends StoreConfig {
  name: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
}
interface DesignVariantsProps {
  variants: DesignVariant[];
  appliedIndex?: number | null;
  onApply: (variant: DesignVariant, index: number) => void;
  onRegenerate?: () => void;
  onCustomize?: () => void;
}
export function DesignVariants({ variants, appliedIndex, onApply, onRegenerate, onCustomize }: DesignVariantsProps) {
  const [preview, setPreview] = useState<number | null>(null);
  const selected = preview === null ? undefined : variants[preview];
  if (!variants.length) return null;
  return <div className="mt-4 space-y-3">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {variants.map((variant, index) => <article key={`${variant.name}-${index}`} className={cn('min-w-0 overflow-hidden rounded-lg border bg-card', appliedIndex === index ? 'border-primary ring-1 ring-primary/20' : 'border-border')}>
        <div className="h-56 overflow-hidden bg-muted"><iframe title={`${variant.name} preview`} srcDoc={generateTemplateStoreHTML(variant)} sandbox="" loading="lazy" tabIndex={-1} className="pointer-events-none h-[800px] w-[1280px] origin-top-left scale-[0.28] border-0" /></div>
        <div className="space-y-3 border-t border-border p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold"><Palette className="size-4 shrink-0 text-primary" /><span className="min-w-0 truncate">{variant.name}</span></h4>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{variant.description}</p>
          <Button variant="outline" size="sm" className="w-full" onClick={() => setPreview(index)}><Eye className="size-4" /> Preview design</Button>
          <Button variant="premium" size="sm" className="w-full" disabled={appliedIndex === index} onClick={() => onApply(variant, index)}><Check className="size-4" />{appliedIndex === index ? 'Applied' : 'Apply this design'}</Button>
        </div>
      </article>)}
    </div>
    <div className="flex flex-wrap gap-2">
      {onRegenerate && <Button variant="outline" size="sm" onClick={onRegenerate}><RefreshCw className="size-4" /> Regenerate</Button>}
      {onCustomize && <Button variant="outline" size="sm" onClick={onCustomize}><Settings2 className="size-4" /> Customize manually</Button>}
    </div>
    <Dialog open={selected !== undefined} onOpenChange={open => { if (!open) setPreview(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-32px)] max-w-6xl overflow-y-auto p-4 sm:p-6">
        <DialogTitle className="pr-8">{selected?.name}</DialogTitle>
        <DialogDescription>{selected?.description}</DialogDescription>
        {selected && <><DesignPreview config={selected} /><Button variant="premium" disabled={appliedIndex === preview} onClick={() => { if (preview !== null) onApply(selected, preview); setPreview(null); }}><Check className="size-4" /> Apply this design</Button></>}
      </DialogContent>
    </Dialog>
  </div>;
}
