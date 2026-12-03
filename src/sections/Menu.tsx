import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { catalog } from '../data/catalog';
import type { Category, Product } from '../types';
import { GOTO_CATEGORY_EVENT, prefersReducedMotion } from '../utils/scroll';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { CategoryNav } from '../components/CategoryNav';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { CloseIcon, SearchIcon } from '../components/Icons';

const INITIAL_CATEGORIES = 2;
const BATCH = 2;

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

function matches(p: Product, terms: string[]) {
  const hay = normalize(`${p.name} ${p.description}`);
  return terms.every((t) => hay.includes(t));
}

export function Menu() {
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const [activeId, setActiveId] = useState<string | null>(catalog.categories[0]?.id ?? null);

  const terms = useMemo(() => normalize(deferred).split(/\s+/).filter(Boolean), [deferred]);
  const searching = terms.length > 0;

  const sections = useMemo(() => {
    const out: { category: Category; items: Product[] }[] = [];
    for (const category of catalog.categories) {
      const items = catalog.products.filter((p) => p.categoryIds.includes(category.id) && (!searching || matches(p, terms)));
      if (items.length) out.push({ category, items });
    }
    return out;
  }, [terms, searching]);

  // Na busca, cada produto aparece uma única vez; quem tem o termo no nome vem primeiro.
  const results = useMemo(() => {
    if (!searching) return [];
    const inName = (p: Product) => terms.every((t) => normalize(p.name).includes(t));
    const found = catalog.products.filter((p) => matches(p, terms));
    return [...found.filter(inName), ...found.filter((p) => !inName(p))];
  }, [terms, searching]);

  // Renderização progressiva: as primeiras categorias entram já; o restante em
  // pequenos lotes quando o navegador estiver livre (evita travar a abertura).
  const [rendered, setRendered] = useState(INITIAL_CATEGORIES);
  useEffect(() => {
    if (rendered >= sections.length) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 32));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => startTransition(() => setRendered((n) => n + BATCH)));
    return () => cancel(handle);
  }, [rendered, sections.length]);

  // Scrollspy: destaca a categoria visível.
  useEffect(() => {
    if (searching) return;
    const nodes = [...document.querySelectorAll<HTMLElement>('[data-category-section]')];
    if (!nodes.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.getAttribute('data-category-section'));
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [searching, sections, rendered]);

  // Cards e títulos entram em cascata ao rolar.
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, [rendered, searching, results]);

  const goTo = (id: string) => {
    // Garante que a categoria de destino já exista na página antes de rolar.
    if (rendered < sections.length) flushSync(() => setRendered(sections.length));
    setActiveId(id);
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    const reduce = prefersReducedMotion();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  // Links de outras seções ("Ver temakis") pedem uma categoria por evento.
  const goToRef = useRef(goTo);
  goToRef.current = goTo;
  useEffect(() => {
    const onGoto = (e: Event) => {
      setQuery('');
      requestAnimationFrame(() => goToRef.current((e as CustomEvent<string>).detail));
    };
    window.addEventListener(GOTO_CATEGORY_EVENT, onGoto);
    return () => window.removeEventListener(GOTO_CATEGORY_EVENT, onGoto);
  }, []);

  const empty = catalog.products.length === 0;

  return (
    <section id="cardapio" ref={sectionRef} className="menu section" aria-labelledby="menu-title">
      <div className="container">
        <header className="menu__head">
          <Reveal>
            <p className="eyebrow eyebrow--red">Escolha, monte e peça</p>
            <h2 id="menu-title" className="title-serif title-serif--xl">
              Cardápio
            </h2>
          </Reveal>
          {!empty && (
            <Reveal delay={0.1} className="menu__tools">
              <label className="search" htmlFor="menu-search">
                <span className="sr-only">Buscar no cardápio</span>
                <SearchIcon className="search__icon" width={20} height={20} />
                <input
                  id="menu-search"
                  type="search"
                  placeholder="Buscar temaki, hot roll, yakissoba…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                  enterKeyHint="search"
                  maxLength={60}
                />
                {query && (
                  <button type="button" className="search__clear" onClick={() => setQuery('')} aria-label="Limpar busca">
                    <CloseIcon width={18} height={18} />
                  </button>
                )}
              </label>
              <p className="menu__count" aria-live="polite">
                {searching
                  ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`
                  : `${catalog.products.length} opções em ${catalog.categories.length} categorias`}
              </p>
            </Reveal>
          )}
        </header>
      </div>

      {empty ? (
        <div className="container">
          <div className="empty-state">
            <span className="empty-state__mark" aria-hidden="true">
              品
            </span>
            <h3>Cardápio em atualização</h3>
            <p>Estamos preparando o cardápio digital. Volte em breve para conferir os pratos e fazer seu pedido.</p>
          </div>
        </div>
      ) : (
        <>
          {!searching && <CategoryNav categories={sections.map((s) => s.category)} activeId={activeId} onSelect={goTo} />}

          <div className="container">
            {searching ? (
              results.length ? (
                <ul className="product-grid" aria-label="Resultados da busca">
                  {results.map((p) => (
                    <li key={p.id} data-reveal>
                      <ProductCard product={p} context="search" />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state empty-state--sm">
                  <h3>Nada encontrado para “{deferred.trim()}”</h3>
                  <p>Tente outro termo, como “salmão”, “hot” ou “yakissoba”.</p>
                  <button type="button" className="btn btn--outline btn--sm" onClick={() => setQuery('')}>
                    Ver cardápio completo
                  </button>
                </div>
              )
            ) : (
              sections.slice(0, rendered).map(({ category, items }, i) => (
                <section
                  key={category.id}
                  id={`cat-${category.id}`}
                  data-category-section={category.id}
                  className="menu-category"
                  aria-labelledby={`cat-title-${category.id}`}
                  tabIndex={-1}
                >
                  <header className="menu-category__head" data-reveal>
                    <span className="menu-category__index" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 id={`cat-title-${category.id}`} className="menu-category__title">
                      {category.name}
                    </h3>
                    <span className="menu-category__count">
                      {items.length} {items.length === 1 ? 'item' : 'itens'}
                    </span>
                  </header>
                  {category.description && <p className="menu-category__desc">{category.description}</p>}
                  <ul className="product-grid">
                    {items.map((p) => (
                      <li key={p.id} data-reveal>
                        <ProductCard product={p} context={category.id} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}
