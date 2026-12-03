import { memo, type MouseEvent, type PointerEvent } from 'react';
import { flyToCart } from '../utils/flyToCart';
import type { Product } from '../types';
import { catalog } from '../data/catalog';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';
import { formatBRL } from '../utils/currency';
import { requiresChoices, startingPrice } from '../utils/pricing';
import { ProductImage } from './ProductImage';
import { PlusIcon } from './Icons';

export function priceLabel(product: Product): string {
  if (product.pricedByOptions) return `a partir de ${formatBRL(startingPrice(product, catalog.groupById))}`;
  return formatBRL(product.priceInCents ?? 0);
}

/** Efeito de luz que acompanha o cursor (apenas variáveis CSS, sem re-render). */
function spotlight(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

interface Props {
  product: Product;
  variant?: 'grid' | 'feature';
  eager?: boolean;
  /** Contexto do card (ex.: id da categoria) — o mesmo produto pode aparecer em várias listas. */
  context?: string;
}

export const ProductCard = memo(function ProductCard({ product, variant = 'grid', eager, context = variant }: Props) {
  const { add } = useCart();
  const { openProduct, notify, pulse } = useUI();
  const needsChoices = requiresChoices(product);
  const titleId = `p-${context}-${product.id}`;

  const quickAdd = (e: MouseEvent<HTMLButtonElement>) => {
    if (!product.available) return;
    if (needsChoices) {
      openProduct(product.id);
      return;
    }
    add(product.id, 1, {}, '');
    flyToCart(e.currentTarget.closest('.product-card')?.querySelector('.product-image'));
    pulse();
    notify(`${product.name} adicionado à sacola.`);
  };

  return (
    <article
      className={`product-card product-card--${variant}${product.available ? '' : ' is-unavailable'}`}
      onPointerMove={spotlight}
      aria-labelledby={titleId}
    >
      <ProductImage product={product} eager={eager} className="product-card__media" />
      {product.available && (
        <span className="product-card__chip3d" aria-hidden="true">
          3D
        </span>
      )}
      <div className="product-card__body">
        <h3 className="product-card__title" id={titleId}>
          <button type="button" className="product-card__open" onClick={() => openProduct(product.id)}>
            {product.name}
          </button>
        </h3>
        {product.description && <p className="product-card__desc">{product.description}</p>}
        <div className="product-card__footer">
          <p className="product-card__price">
            {product.available ? priceLabel(product) : <span className="tag tag--muted">Indisponível no momento</span>}
          </p>
          <button
            type="button"
            className="add-btn"
            onClick={quickAdd}
            disabled={!product.available}
            aria-label={needsChoices ? `Escolher opções de ${product.name}` : `Adicionar ${product.name} à sacola`}
          >
            <PlusIcon width={18} height={18} />
            <span className="add-btn__label">{needsChoices ? 'Escolher' : 'Adicionar'}</span>
          </button>
        </div>
      </div>
    </article>
  );
});
