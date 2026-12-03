import { useEffect, type DependencyList, type RefObject } from 'react';
import { prefersReducedMotion } from '../utils/scroll';

/**
 * Revela os elementos `[data-reveal]` dentro de `scope` quando entram na tela,
 * em sequência (cascata) para os que aparecem juntos. Usa um único
 * IntersectionObserver e CSS (leve mesmo com muitos cards).
 */
export function useScrollReveal(scope: RefObject<HTMLElement | null>, deps: DependencyList) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)')];
    if (!items.length) return;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.setProperty('--reveal-delay', `${Math.min(i, 8) * 70}ms`);
            el.classList.add('is-visible');
            io.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, deps);
}
