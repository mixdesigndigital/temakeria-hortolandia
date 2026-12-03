import { siteConfig } from '../config/site';

/** Menos movimento só quando o site respeita a preferência do sistema (siteConfig.motion). */
export function prefersReducedMotion(): boolean {
  return siteConfig.motion.respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const GOTO_CATEGORY_EVENT = 'temakeria:goto-category';

/** Pede ao cardápio para abrir uma categoria (ela pode ainda não estar renderizada). */
export function goToCategory(categoryId: string) {
  window.dispatchEvent(new CustomEvent(GOTO_CATEGORY_EVENT, { detail: categoryId }));
}

/** Rola até uma âncora (#id) respeitando a preferência por movimento reduzido. */
export function scrollToHash(hash: string) {
  const el = document.getElementById(hash.replace(/^#/, ''));
  if (!el) return;
  const reduce = prefersReducedMotion();
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', hash);
  // Leva o foco para a seção (leitores de tela e teclado).
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}
