import { useState } from 'react';
import type { Product } from '../types';
import { productImage } from '../data/catalog';
import { CategoryGlyph, glyphFor } from './art/CategoryGlyph';

interface Props {
  product: Product;
  /** Primeira dobra = carrega com prioridade. */
  eager?: boolean;
  className?: string;
}

/**
 * Foto do produto com carregamento progressivo. Sem foto autorizada (ou se o
 * arquivo falhar), mostra uma placa ilustrada — nunca uma imagem quebrada.
 */
export function ProductImage({ product, eager = false, className = '' }: Props) {
  const src = productImage(product);
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');
  const showPlaceholder = !src || state === 'error';

  return (
    <div className={`product-image ${className}`} data-state={showPlaceholder ? 'placeholder' : state}>
      {showPlaceholder ? (
        <div className="product-image__placeholder">
          <CategoryGlyph name={glyphFor(product)} className="product-image__glyph" />
        </div>
      ) : (
        <img
          src={src}
          alt={product.imageAlt || product.name}
          width={640}
          height={480}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
        />
      )}
    </div>
  );
}
