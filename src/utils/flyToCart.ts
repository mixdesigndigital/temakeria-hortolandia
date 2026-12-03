import { prefersReducedMotion } from './scroll';

/**
 * Anima uma miniatura do produto voando da foto até o ícone da sacola (em arco)
 * e faz o ícone dar um pulinho ao "receber" o item. Puramente visual.
 */
export function flyToCart(source: Element | null | undefined) {
  const target = document.querySelector<HTMLElement>('.cart-btn');
  if (!source || !target || prefersReducedMotion()) return;
  const s = source.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  if (!s.width || !s.height) return;

  const size = Math.min(s.width, s.height, 120);
  const ghost = document.createElement('div');
  ghost.className = 'fly-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  const img = source.querySelector('img');
  if (img?.complete && img.naturalWidth) {
    const copy = document.createElement('img');
    copy.src = img.currentSrc || img.src;
    copy.alt = '';
    ghost.appendChild(copy);
  }
  Object.assign(ghost.style, {
    left: `${s.left + s.width / 2 - size / 2}px`,
    top: `${s.top + s.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
  });
  document.body.appendChild(ghost);

  const dx = t.left + t.width / 2 - (s.left + s.width / 2);
  const dy = t.top + t.height / 2 - (s.top + s.height / 2);
  const flight = ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 110}px) scale(0.7)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.14)`, opacity: 0.7 },
    ],
    { duration: 780, easing: 'cubic-bezier(0.45, 0, 0.7, 0.6)' },
  );
  flight.onfinish = flight.oncancel = () => {
    ghost.remove();
    target.classList.remove('is-bump');
    void target.offsetWidth; // reinicia a animação do ícone
    target.classList.add('is-bump');
    window.setTimeout(() => target.classList.remove('is-bump'), 600);
  };
}
