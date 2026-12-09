import { useState } from 'react';
import { ArrowLeft, Check, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { StoreConfig } from '@/components/StorePreview';
import { STORE_TEMPLATES, DESIGN_INDUSTRIES, DESIGN_STYLES, personalizeTemplate, type StoreTemplate } from '@/lib/storeTemplates';
import { generateTemplateStoreHTML } from '@/lib/templateStoreHTML';
import { DesignPreview } from './DesignPreview';
import { translateUiText } from '@/lib/uiLanguage';

export function TemplateGallery({ open, onOpenChange, config, onApply }: { open: boolean; onOpenChange: (open: boolean) => void; config: StoreConfig; onApply: (config: StoreConfig) => void }) {
  const [industry, setIndustry] = useState(config.storeType && DESIGN_INDUSTRIES.some(i => i === config.storeType) ? config.storeType : 'fashion');
  const [style, setStyle] = useState('all');
  const [selected, setSelected] = useState<StoreTemplate | null>(null);
  const options = STORE_TEMPLATES.filter(t => t.industry === industry && (style === 'all' || style === t.style));
  return (
    <Dialog open={open} onOpenChange={value => { onOpenChange(value); if (!value) setSelected(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-32px)] max-w-6xl overflow-y-auto p-4 sm:p-6">
        <div className="pr-8">
          <DialogTitle className="text-xl">{selected ? selected.name : 'Design library'}</DialogTitle>
          <DialogDescription>{selected ? 'Design preview' : '42 ready-made starting points'}</DialogDescription>
        </div>
        {selected ? <>
          <div className="flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={() => setSelected(null)}><ArrowLeft className="size-4" /> All designs</Button>
            <Button variant="premium" size="sm" onClick={() => { onApply(personalizeTemplate(selected, config)); onOpenChange(false); setSelected(null); }}><Check className="size-4" /> Apply this design</Button>
          </div>
          <DesignPreview config={personalizeTemplate(selected, config)} />
        </> : <>
          <div className="flex flex-wrap gap-3">
            <Select value={industry} onValueChange={setIndustry}><SelectTrigger aria-label="Industry" className="w-40"><SelectValue /></SelectTrigger><SelectContent>{DESIGN_INDUSTRIES.map(value => <SelectItem key={value} value={value}>{translateUiText(value.charAt(0).toUpperCase() + value.slice(1))}</SelectItem>)}</SelectContent></Select>
            <Select value={style} onValueChange={setStyle}><SelectTrigger aria-label="Design style" className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All styles</SelectItem>{DESIGN_STYLES.map(value => <SelectItem key={value} value={value}>{translateUiText(value.charAt(0).toUpperCase() + value.slice(1))}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {options.map(template => <article key={template.id} className="min-w-0 overflow-hidden rounded-lg border border-border bg-card">
              <div className="h-56 overflow-hidden bg-muted"><iframe title={`${template.name} thumbnail`} srcDoc={generateTemplateStoreHTML(personalizeTemplate(template, config))} sandbox="" loading="lazy" tabIndex={-1} className="pointer-events-none h-[800px] w-[1280px] origin-top-left scale-[0.28] border-0" /></div>
              <div className="space-y-3 border-t border-border p-4">
                <div className="flex items-center justify-between gap-2"><h3 className="min-w-0 truncate text-sm font-semibold">{translateUiText(template.style.charAt(0).toUpperCase() + template.style.slice(1))} {translateUiText(template.industry)}</h3><span className="text-xs capitalize text-muted-foreground">{template.config.heroLayout}</span></div>
                <Button variant="outline" className="w-full" size="sm" onClick={() => setSelected(template)}><Eye className="size-4" /> Preview design</Button>
              </div>
            </article>)}
          </div>
        </>}
      </DialogContent>
    </Dialog>
  );
}