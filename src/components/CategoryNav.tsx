import { useCallback, useEffect, useRef, useState } from 'react';
import type { Category } from '../types';
import { prefersReducedMotion } from '../utils/scroll';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';

interface Props {
  categories: Category[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

/**
 * Barra fixa de categorias com rolagem horizontal; a ativa fica sempre visível.
 * Setas nas pontas rolam a barra e só aparecem quando há mais categorias daquele lado.
 */
export function CategoryNav({ categories, activeId, onSelect }: Props) {
  const barRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = useCallback(() => {
    const bar = barRef.current;
    if (!bar) return;
    setCanLeft(bar.scrollLeft > 4);
    setCanRight(bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    updateArrows();
    bar.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      bar.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, [updateArrows, categories.length]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || !activeId) return;
    const chip = bar.querySelector<HTMLElement>(`[data-cat="${activeId}"]`);
    if (!chip) return;
    // Rola apenas a barra (não a página) para centralizar a categoria ativa.
    const left = chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2;
    bar.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [activeId]);

  const scrollByPage = (dir: 1 | -1) => {
    const bar = barRef.current;
    if (!bar) return;
    bar.scrollBy({ left: dir * bar.clientWidth * 0.7, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <nav className="cat-nav" aria-label="Categorias do cardápio">
      <div className="cat-nav__inner">
        <button
          type="button"
          className={`cat-nav__arrow cat-nav__arrow--left${canLeft ? ' is-visible' : ''}`}
          onClick={() => scrollByPage(-1)}
          aria-label="Ver categorias anteriores"
          tabIndex={canLeft ? 0 : -1}
          aria-hidden={!canLeft}
        >
          <ArrowLeftIcon width={18} height={18} />
        </button>
        <div className="cat-nav__bar" ref={barRef}>
          <ul className="cat-nav__list">
            {categories.map((c) => (
              <li key={c.id}>
                <a
                  href={`#cat-${c.id}`}
                  data-cat={c.id}
                  className={`chip${activeId === c.id ? ' is-active' : ''}`}
                  aria-current={activeId === c.id ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelect(c.id);
                  }}
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          className={`cat-nav__arrow cat-nav__arrow--right${canRight ? ' is-visible' : ''}`}
          onClick={() => scrollByPage(1)}
          aria-label="Ver mais categorias"
          tabIndex={canRight ? 0 : -1}
          aria-hidden={!canRight}
        >
          <ArrowRightIcon width={18} height={18} />
        </button>
      </div>
    </nav>
  );
}
