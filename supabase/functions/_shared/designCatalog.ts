export const DESIGN_STYLES = ['minimal', 'luxury', 'modern', 'playful', 'bold', 'dark', 'classic'] as const;
export type DesignStyle = typeof DESIGN_STYLES[number];
export const DESIGN_INDUSTRIES = ['fashion', 'electronics', 'food', 'beauty', 'services', 'portfolio'] as const;
export const DESIGN_SECTIONS = ['hero', 'features', 'products', 'about', 'testimonials', 'faq', 'contact'] as const;
export type DesignSection = typeof DESIGN_SECTIONS[number];
export const DESIGN_LAYOUTS = ['editorial', 'spotlight', 'showcase', 'mosaic', 'poster', 'immersive', 'catalog'] as const;
export type DesignLayout = typeof DESIGN_LAYOUTS[number];

export const STYLE_PROFILES: Record<DesignStyle, { layout: DesignLayout; font: string; sections: DesignSection[] }> = {
  minimal: { layout: 'editorial', font: 'Arial', sections: ['hero', 'products', 'about', 'features', 'faq', 'contact'] },
  luxury: { layout: 'spotlight', font: 'Georgia', sections: ['hero', 'about', 'products', 'testimonials', 'contact'] },
  modern: { layout: 'showcase', font: 'Arial', sections: ['hero', 'features', 'products', 'about', 'faq', 'contact'] },
  playful: { layout: 'mosaic', font: 'Trebuchet MS', sections: ['hero', 'products', 'features', 'testimonials', 'faq', 'contact'] },
  bold: { layout: 'poster', font: 'Arial Black', sections: ['hero', 'products', 'features', 'about', 'contact'] },
  dark: { layout: 'immersive', font: 'Arial', sections: ['hero', 'features', 'about', 'products', 'faq', 'contact'] },
  classic: { layout: 'catalog', font: 'Georgia', sections: ['hero', 'features', 'products', 'testimonials', 'about', 'faq', 'contact'] },
};

export const DESIGN_GENERATION_POLICY = `
Design proposals MUST use generate_design_variants; do not modify the active store until the user chooses an option.
Offer three genuinely different architectural directions, not recolors of the same layout.
Supported styles: ${DESIGN_STYLES.join(', ')}. Supported industries include ${DESIGN_INDUSTRIES.join(', ')} and sports, books, kids, home.
Every proposal supplies designStyle, heroLayout (${DESIGN_LAYOUTS.join(', ')}), fontFamily, ordered sections (${DESIGN_SECTIONS.join(', ')}), and palette with primary, accent, background, foreground as #RRGGBB.
Vary hero composition, product presentation (grid/list), section order, typography, density, and navigation between proposals. Respect explicit brand colors and brand name across all options; do not impose ZYRA's purple palette on generated sites.
Preserve real products, images, and supplied brand facts. For services, products are service packages; for portfolios, products are projects with empty prices. Never invent customer testimonials or commercial performance; only include testimonials supplied by the user. Use the latest user language for design copy unless explicitly selected otherwise.
For regeneration, avoid the current designStyle/heroLayout/section order and the last proposals. Give short, descriptive option names in the reply language, not always Arabic.
For chat customization, call modify_store: update_design for style/layout/ordered sections/palette; update_font for fontFamily; update_hero, update_features, update_testimonials and update_faq for content. update_layout accepts heroLayout and sections as well as grid/list and productColumns. Use update_sections to hide/show/reorder sections. Preserve fields the user did not ask to change.
Keep section descriptions useful and specific to the actual industry, not generic e-commerce copy. Lead the hero with the actual brand name or literal category. Use supplied media URLs, not invented image URLs.
`;