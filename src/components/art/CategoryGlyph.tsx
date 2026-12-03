import type { Product } from '../../types';

/** Desenhos de traço usados como espaço reservado quando não há foto autorizada. */
const glyphs = {
  temaki: (
    <>
      <path d="M18 20 L32 54 L46 20" />
      <path d="M16 20c4 4 28 4 32 0" />
      <path d="M20 19c2-6 6-9 10-8 2-4 8-4 10 0 4-1 7 2 8 7" />
      <path d="M33 54 L44 26" opacity=".5" />
    </>
  ),
  maki: (
    <>
      <circle cx="32" cy="32" r="16" />
      <circle cx="32" cy="32" r="11" />
      <circle cx="30" cy="31" r="4" />
      <path d="M35 34l3 2" />
    </>
  ),
  nigiri: (
    <>
      <path d="M14 38c0-6 8-9 18-9s18 3 18 9-8 8-18 8-18-2-18-8Z" />
      <path d="M12 32c2-7 12-11 22-10 10 1 18 5 18 10" />
      <path d="M22 26c4-2 8-3 12-3M30 30c4-2 9-3 14-2" opacity=".5" />
    </>
  ),
  bowl: (
    <>
      <path d="M12 32h40c0 11-9 18-20 18S12 43 12 32Z" />
      <path d="M18 32c1-5 6-8 10-6 2-4 9-4 11 0 4-1 8 2 8 6" />
      <path d="M40 12 30 30M47 15 34 31" />
    </>
  ),
  combo: (
    <>
      <rect x="12" y="18" width="40" height="28" rx="3" />
      <path d="M32 18v28M12 32h20" />
      <circle cx="22" cy="25" r="3" />
      <circle cx="42" cy="32" r="6" />
      <circle cx="42" cy="32" r="2" />
      <path d="M17 39h10" />
    </>
  ),
  sashimi: (
    <>
      <path d="M12 40c6-10 14-14 22-14" />
      <path d="M18 44c6-10 14-14 22-14" />
      <path d="M24 48c6-10 14-14 22-14" />
      <path d="M14 46h38" opacity=".5" />
    </>
  ),
  burger: (
    <>
      <path d="M14 28c0-8 8-12 18-12s18 4 18 12H14Z" />
      <path d="M13 34h38M15 40h34" />
      <path d="M14 44c0 3 4 5 18 5s18-2 18-5" />
    </>
  ),
  drink: (
    <>
      <path d="M22 16h20l-3 34H25l-3-34Z" />
      <path d="M23 26h18" />
      <path d="M36 16l4-6h6" />
    </>
  ),
  wine: (
    <>
      <path d="M28 10h8v10c5 3 7 7 7 12v20H21V32c0-5 2-9 7-12V10Z" />
      <path d="M21 36h22" />
    </>
  ),
  dessert: (
    <>
      <path d="M16 36h32l-4 12H20l-4-12Z" />
      <path d="M18 36c0-8 6-14 14-14s14 6 14 14" />
      <circle cx="32" cy="18" r="3" />
    </>
  ),
  extras: (
    <>
      <path d="M18 50 40 12M26 52 46 14" />
      <ellipse cx="22" cy="40" rx="8" ry="4" />
    </>
  ),
  enso: <path d="M44 16a18 18 0 1 0 6 12" />,
};

export type GlyphName = keyof typeof glyphs;

/** Escolhe o desenho pelo nome do produto; depois pela descrição e, por fim, pela categoria. */
export function glyphFor(product: Pick<Product, 'name' | 'description' | 'categoryIds'>): GlyphName {
  const sources = [product.name, product.description.split(/[.,\n]/)[0] ?? '', product.categoryIds.join(' ').replace(/-/g, ' ')];
  for (const s of sources) {
    const g = match(s.toLowerCase());
    if (g !== 'enso') return g;
  }
  return 'enso';
}

function match(t: string): GlyphName {
  if (/vinho|espumante/.test(t)) return 'wine';
  if (/bebida|coca|refrigerante|suco|agua|água|cerveja|lata/.test(t) && !/combo|combinado|prato/.test(t)) return 'drink';
  if (/sobremesa|nutella|goiabinha/.test(t)) return 'dessert';
  if (/hamburguer|hambúrguer/.test(t)) return 'burger';
  if (/temaki/.test(t)) return 'temaki';
  if (/sashimi|ceviche|carpaccio|marinado/.test(t)) return 'sashimi';
  if (/niguiri|gunka|sushi/.test(t)) return 'nigiri';
  if (/yakissoba|chinesa|yakimeshi|poke|massa|teppan|shimeji|sunomono|guioza/.test(t)) return 'bowl';
  if (/combo|combinado|rodizio|rodízio|promo/.test(t)) return 'combo';
  if (/hot|roll|maki|enrolado|uramaki/.test(t)) return 'maki';
  if (/hashi|shoyu|sach|wassabi|gengibre|tar[eê]|salm[aã]o/.test(t)) return 'extras';
  return 'enso';
}

/** Folha de símbolos renderizada uma vez; os cards só referenciam com <use> (DOM menor). */
export function GlyphSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      {(Object.keys(glyphs) as GlyphName[]).map((name) => (
        <symbol key={name} id={`glyph-${name}`} viewBox="0 0 64 64">
          {glyphs[name]}
        </symbol>
      ))}
    </svg>
  );
}

export function CategoryGlyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#glyph-${name}`} />
    </svg>
  );
}
