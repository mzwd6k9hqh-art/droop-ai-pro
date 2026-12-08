import { describe, expect, it } from 'vitest';
import { STORE_TEMPLATES, DESIGN_INDUSTRIES, DESIGN_STYLES, personalizeTemplate } from './storeTemplates';
import { templateSectionOrder } from './templateStoreHTML';
import { applyModification } from './storeModifications';
import type { StoreConfig } from '@/components/StorePreview';

describe('store design variety', () => {
  it('offers all seven styles for each of the six requested industries', () => {
    expect(STORE_TEMPLATES).toHaveLength(42);
    expect(DESIGN_STYLES).toEqual(['minimal', 'luxury', 'modern', 'playful', 'bold', 'dark', 'classic']);
    expect(DESIGN_INDUSTRIES).toEqual(['fashion', 'electronics', 'food', 'beauty', 'services', 'portfolio']);
    for (const industry of DESIGN_INDUSTRIES) expect(STORE_TEMPLATES.filter(t => t.industry === industry).map(t => t.style)).toEqual([...DESIGN_STYLES]);
  });
  it('gives each style a distinct layout rather than recoloring the same architecture', () => {
    const options = STORE_TEMPLATES.filter(t => t.industry === 'fashion');
    expect(new Set(options.map(t => t.config.heroLayout)).size).toBe(7);
    expect(new Set(options.map(t => JSON.stringify(t.config.sections))).size).toBe(7);
  });
  it('preserves supplied brand colors and catalog when personalizing a chosen template', () => {
    const brand: StoreConfig = { storeName: 'North Studio', palette: { primary: '#124568', background: '#F5F5F5' }, products: [{ name: 'Original chair', image: '🪑', price: '$25' }] };
    const proposal = personalizeTemplate(STORE_TEMPLATES[0], brand);
    expect(proposal.storeName).toBe('North Studio');
    expect(proposal.palette?.primary).toBe('#124568');
    expect(proposal.palette?.background).toBe('#F5F5F5');
    expect(proposal.products).toEqual(brand.products);
    expect(brand).not.toHaveProperty('designStyle');
  });
  it('does not invent testimonials or prices for portfolio projects', () => {
    expect(STORE_TEMPLATES.every(t => t.config.testimonials?.length === 0)).toBe(true);
    expect(STORE_TEMPLATES.filter(t => t.industry === 'portfolio').every(t => t.config.products?.every(p => p.price === ''))).toBe(true);
  });
});
describe('chat design customization', () => {
  const current: StoreConfig = { storeName: 'North', designStyle: 'minimal', palette: { primary: '#123456' }, sections: ['hero', 'products', 'contact'], fontFamily: 'Arial', products: [{ name: 'A', price: '$10', image: 'A' }] };
  it('changes colors while retaining the layout and catalog', () => {
    const changed = applyModification(current, { action: 'update_color', details: { primary: '#AA2211' } });
    expect(changed.palette?.primary).toBe('#AA2211');
    expect(changed.sections).toEqual(current.sections);
    expect(changed.products).toEqual(current.products);
  });
  it('changes fonts through the existing chat command', () => {
    const changed = applyModification(current, { action: 'update_font', details: { fontFamily: 'Georgia' } });
    expect(changed.fontFamily).toBe('Georgia');
    expect(changed.storeName).toBe('North');
  });
  it('hides and reorders sections without changing products', () => {
    const changed = applyModification(current, { action: 'update_sections', details: { sections: ['contact', 'products', 'contact', 'unsupported'] } });
    expect(templateSectionOrder(changed)).toEqual(['contact', 'products']);
    expect(changed.products).toEqual(current.products);
  });
  it('changes the hero layout independently of branding', () => {
    const changed = applyModification(current, { action: 'update_design', details: { heroLayout: 'poster', designStyle: 'bold' } });
    expect(changed.heroLayout).toBe('poster');
    expect(changed.designStyle).toBe('bold');
    expect(changed.palette).toEqual(current.palette);
    expect(changed.storeName).toBe('North');
  });
});