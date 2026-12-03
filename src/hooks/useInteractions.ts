import { useEffect } from 'react';
import { prefersReducedMotion } from '../utils/scroll';

/** Elementos que inclinam em 3D seguindo o mouse. */
const TILT = '.product-card, .tasting-card, .gallery__list li';
/** Botões "magnéticos". */
const MAGNET = '.btn--primary, .btn--dark, .btn--whatsapp, .site-header__cta';
/** Elementos com onda ao clicar. */
const RIPPLE = '.btn, .add-btn, .chip, .stepper__btn';
/** O anel do cursor cresce sobre estes. */
const HOVERABLE = 'a, button, [role="button"], label, input, textarea, select, .product-card';

/**
 * Efeitos interativos globais com delegação de eventos (um único conjunto de
 * listeners para o site inteiro). Efeitos de mouse só em dispositivos com
 * ponteiro fino; a onda do clique vale também para toque.
 */
export function useInteractions() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const cleanups: (() => void)[] = [];

    // ---------- Onda ao clicar ----------
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(RIPPLE);
      if (!el || (el as HTMLButtonElement).disabled) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      el.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove(), { once: true });
    };
    document.addEventListener('pointerdown', onDown);
    cleanups.push(() => document.removeEventListener('pointerdown', onDown));

    if (fine) {
      // ---------- Cursor (anel que acompanha o mouse) ----------
      const ring = document.createElement('div');
      ring.className = 'cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ring);
      let tx = -100, ty = -100, x = tx, y = ty, raf = 0;
      const loop = () => {
        x += (tx - x) * 0.22;
        y += (ty - y) * 0.22;
        ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
      };

      let tiltEl: HTMLElement | null = null;
      let magnetEl: HTMLElement | null = null;
      const resetTilt = () => {
        if (!tiltEl) return;
        tiltEl.style.removeProperty('--rx');
        tiltEl.style.removeProperty('--ry');
        tiltEl = null;
      };
      const resetMagnet = () => {
        if (!magnetEl) return;
        magnetEl.style.removeProperty('--mag-x');
        magnetEl.style.removeProperty('--mag-y');
        magnetEl = null;
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX;
        ty = e.clientY;
        ring.classList.add('is-visible');
        if (!raf) raf = requestAnimationFrame(loop);
        const target = e.target as Element;
        ring.classList.toggle('is-hover', !!target.closest(HOVERABLE));

        // Inclinação 3D
        const t = target.closest<HTMLElement>(TILT);
        if (t !== tiltEl) resetTilt();
        if (t) {
          tiltEl = t;
          const r = t.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          t.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
          t.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
        }

        // Botões magnéticos
        const m = target.closest<HTMLElement>(MAGNET);
        if (m !== magnetEl) resetMagnet();
        if (m) {
          magnetEl = m;
          const r = m.getBoundingClientRect();
          m.style.setProperty('--mag-x', `${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px`);
          m.style.setProperty('--mag-y', `${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`);
        }
      };
      const onLeaveWindow = () => {
        ring.classList.remove('is-visible');
        resetTilt();
        resetMagnet();
      };
      const onPress = () => ring.classList.add('is-press');
      const onRelease = () => ring.classList.remove('is-press');

      document.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeaveWindow);
      document.addEventListener('pointerdown', onPress);
      document.addEventListener('pointerup', onRelease);
      document.documentElement.classList.add('has-cursor');
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        document.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
        document.removeEventListener('pointerdown', onPress);
        document.removeEventListener('pointerup', onRelease);
        document.documentElement.classList.remove('has-cursor');
        ring.remove();
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);
}
