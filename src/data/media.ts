/**
 * Fotos ilustrativas do site (não são fotos dos pratos da casa).
 *
 * Origem: Unsplash (https://unsplash.com/license) — uso comercial gratuito, sem
 * necessidade de atribuição. Servidas pelo CDN do Unsplash em tamanho responsivo.
 * Para trocar por fotos oficiais, substitua `src` por um caminho em /public/images
 * (ex.: 'images/hero/temaki.webp').
 */
export interface Photo {
  src: string;
  alt: string;
}

const UNSPLASH = 'https://images.unsplash.com/';


export const photos = {
  temakiPair: { src: `${UNSPLASH}photo-1791386809517-60f40f5372dd`, alt: 'Dois temakis de salmão sobre prato branco' },
  // Fotos enviadas pelo cliente, recortadas (só o prato, fundo transparente).
  // Alternam na faixa "A arte do Temaki", começando pelo temaki.
  craftSlides: [
    { src: 'images/arte/temaki-recorte.webp', alt: 'Temaki de salmão com cebolinha e gergelim em prato branco' },
    { src: 'images/arte/hot-recorte.webp', alt: 'Hot roll empanado com cream cheese, molho tarê e cebolinha em prato branco' },
  ] as Photo[],
  plateDark: { src: `${UNSPLASH}photo-1617196034796-73dfa7b1fd56`, alt: 'Sushis variados em prato preto' },
  gallery: [
    { src: `${UNSPLASH}photo-1710962169574-d1b52a2670e2`, alt: 'Sushi segurado com hashi sobre fundo escuro' },
    { src: `${UNSPLASH}photo-1730900737657-66c48d35ed3a`, alt: 'Close de uramakis com pepino e gergelim' },
    { src: `${UNSPLASH}photo-1684262728992-f418493709e0`, alt: 'Rolo empanado coberto com molho em prato preto' },
    { src: `${UNSPLASH}photo-1710963049272-eac1c7964e1c`, alt: 'Niguiri de salmão com hashi' },
    { src: `${UNSPLASH}photo-1717353237184-86d9d07c78ea`, alt: 'Prato de sushis de salmão com shoyu' },
  ] as Photo[],
} satisfies Record<string, Photo | Photo[]>;

/** URL otimizada; fotos locais são usadas como estão. */
export function photoUrl(src: string, width: number): string {
  if (!src.startsWith(UNSPLASH)) return src;
  return `${src}?auto=format&fit=crop&w=${width}&q=70`;
}

export function photoSrcSet(src: string, widths: number[]): string | undefined {
  if (!src.startsWith(UNSPLASH)) return undefined;
  return widths.map((w) => `${photoUrl(src, w)} ${w}w`).join(', ');
}
