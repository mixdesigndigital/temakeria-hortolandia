import { useMemo } from 'react';
import { siteConfig } from '../config/site';
import { catalog } from '../data/catalog';
import type { Product } from '../types';
import { useUI } from '../hooks/useUI';
import { Reveal } from '../components/Reveal';
import { CategoryGlyph, glyphFor } from '../components/art/CategoryGlyph';
import { priceLabel } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

/** Destaques da casa (produtos reais definidos em siteConfig.menu.featuredProductIds). */
export function Highlights() {
  const { openProduct } = useUI();
  const items = useMemo(
    () =>
      siteConfig.menu.featuredProductIds
        .map((id) => catalog.products.find((p) => p.id === id))
        .filter((p): p is Product => !!p && p.available)
        .slice(0, 3),
    [],
  );
  if (!items.length) return null;

  return (
    <section id="apresentacao" className="highlights section--light" aria-labelledby="highlights-title">
      <div className="container highlights__grid">
        <div className="highlights__intro">
          <Reveal>
            <h2 id="highlights-title" className="title-serif">
              Destaques
              <br />
              da semana
            </h2>
            <span className="rule" aria-hidden="true" />
          </Reveal>
          <Reveal delay={0.1} className="highlights__photo">
            <img
              src="images/destaques/pratos-temakeria.webp"
              alt="Pratos da Temakeria.com: uramaki de salmão, ceviche com manga e sashimi"
              width={1119}
              height={1405}
              loading="lazy"
              decoding="async"
            />
          </Reveal>
        </div>
        <ul className="highlights__list">
          {items.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 0.08} className="highlights__item">
              {/* div interna: o Reveal anima o li; o card pode inclinar em 3D sem conflito */}
              <div className="tasting-card">
                <button type="button" className="tasting-card__media" onClick={() => openProduct(p.id)} tabIndex={-1} aria-hidden="true">
                  <ProductImage product={p} />
                </button>
                <CategoryGlyph name={glyphFor(p)} className="tasting-card__icon" />
                <h3 className="tasting-card__name">{p.name}</h3>
                <p className="tasting-card__desc">{p.description}</p>
                <p className="tasting-card__price">{priceLabel(p)}</p>
                <button type="button" className="btn btn--dark btn--sm" onClick={() => openProduct(p.id)}>
                  Ver detalhes
                  <span className="sr-only"> de {p.name}</span>
                </button>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
