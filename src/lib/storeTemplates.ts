import type { StoreConfig } from '@/components/StorePreview';
import { DESIGN_INDUSTRIES, DESIGN_STYLES, STYLE_PROFILES, type DesignStyle } from '../../supabase/functions/_shared/designCatalog';
import fashion from '@/assets/templates/fashion.jpg.asset.json';
import electronics from '@/assets/templates/electronics.jpg.asset.json';
import food from '@/assets/templates/food.jpg.asset.json';
import beauty from '@/assets/templates/beauty.jpg.asset.json';
import services from '@/assets/templates/services.jpg.asset.json';
import portfolio from '@/assets/templates/portfolio.jpg.asset.json';

export { DESIGN_INDUSTRIES, DESIGN_STYLES, STYLE_PROFILES };
const industries = {
  fashion: { name: 'Atelier Form', image: fashion.url, primary: '#263B31', accent: '#C0D8C4', line: 'A considered wardrobe, made for everyday life.', cta: 'Explore the collection', items: ['Tailored outerwear', 'Everyday essentials', 'Seasonal edit'], features: ['Thoughtful materials', 'Independent design', 'Timeless silhouettes'] },
  electronics: { name: 'Circuit Studio', image: electronics.url, primary: '#17574A', accent: '#C4E97D', line: 'Thoughtful technology. Extraordinary everyday.', cta: 'Explore technology', items: ['Studio headphones', 'Connected essentials', 'Home audio'], features: ['Designed for daily use', 'Simple setup', 'Product support'] },
  food: { name: 'Sunday Table', image: food.url, primary: '#9F263D', accent: '#E8BF42', line: 'Freshly baked. Carefully sourced. Shared with love.', cta: 'Explore the menu', items: ['Sourdough loaf', 'Seasonal pastry box', 'Weekend brunch'], features: ['Seasonal ingredients', 'Small batches', 'Made with care'] },
  beauty: { name: 'Petal Ritual', image: beauty.url, primary: '#753E59', accent: '#BDD7B4', line: 'Simple rituals for a more radiant everyday.', cta: 'Find your ritual', items: ['Daily serum', 'Botanical cleanser', 'Essential routine'], features: ['Thoughtful formulas', 'Simple routines', 'Mindful packaging'] },
  services: { name: 'Forma Studio', image: services.url, primary: '#234AC7', accent: '#C2D33F', line: 'Strategy, craft, and spaces that move you forward.', cta: 'Explore our services', items: ['Brand strategy', 'Creative direction', 'Interior design'], features: ['Personal collaboration', 'Clear process', 'Considered outcomes'] },
  portfolio: { name: 'Alex Morgan', image: portfolio.url, primary: '#B32C31', accent: '#C0CDDD', line: 'Independent design. Objects, spaces, and ideas.', cta: 'View selected work', items: ['Object study', 'Spatial identity', 'Editorial collection'], features: ['Art direction', 'Product design', 'Visual identities'] },
};
export interface StoreTemplate { id: string; name: string; industry: string; style: DesignStyle; config: StoreConfig }
export const STORE_TEMPLATES: StoreTemplate[] = DESIGN_INDUSTRIES.flatMap(industry => DESIGN_STYLES.map(style => {
  const brand = industries[industry];
  const profile = STYLE_PROFILES[style];
  const dark = style === 'dark' || style === 'luxury';
  return {
    id: `${industry}-${style}`, name: `${brand.name} / ${style}`, industry, style,
    config: {
      storeName: brand.name, storeType: industry, designStyle: style, heroLayout: profile.layout,
      fontFamily: profile.font, sections: [...profile.sections], heroText: brand.name,
      heroSubtext: brand.line, heroButtonText: brand.cta, heroImage: brand.image,
      description: brand.line, features: [...brand.features], layout: style === 'classic' ? 'list' : 'grid', productColumns: style === 'modern' ? 3 : 2,
      palette: { primary: dark ? brand.accent : brand.primary, accent: brand.accent, background: dark ? '#151819' : '#FAFAF8', foreground: dark ? '#F7F7F2' : '#202323' },
      products: brand.items.map((name, i) => ({ name, price: industry === 'portfolio' ? '' : industry === 'services' ? 'Request a quote' : ['$49', '$89', '$129'][i], image: brand.image, description: `Discover ${name.toLowerCase()} from ${brand.name}.` })),
      testimonials: [], faq: [], borderRadius: style === 'playful' ? 'lg' : style === 'classic' ? 'sm' : 'none',
    } satisfies StoreConfig,
  };
}));

/** Template selection preserves brand facts/catalog; the gallery remains a draft until Apply. */
export function personalizeTemplate(template: StoreTemplate, current: StoreConfig): StoreConfig {
  return {
    ...current, ...template.config,
    storeName: current.storeName || template.config.storeName,
    description: current.description || template.config.description,
    heroText: current.storeName || template.config.heroText,
    heroSubtext: current.heroSubtext || current.description || template.config.heroSubtext,
    heroImage: current.heroImage || template.config.heroImage,
    palette: current.palette ? { ...template.config.palette, ...current.palette } : template.config.palette,
    products: current.products?.length ? current.products : template.config.products,
    testimonials: current.testimonials || [],
    faq: current.faq || [],
  };
}