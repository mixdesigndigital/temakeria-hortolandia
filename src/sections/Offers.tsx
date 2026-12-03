import { useEffect, useMemo, useRef, useState } from 'react';
import { catalog, productImage } from '../data/catalog';
import type { Product } from '../types';
import { useUI } from '../hooks/useUI';
import { Reveal } from '../components/Reveal';
import { ProductImage } from '../components/ProductImage';
import { priceLabel } from '../components/ProductCard';

/** Categorias que viram "ofertas" na vitrine (ordem de prioridade). */
const OFFER_CATEGORIES = [
  'promocao-limitada',
  'promocao-do-dia',
  'promocoes-do-dia',
  'promocao-do-mes',
  'mix-budweiser',
  'combos-para-dividir',
  'novidade-combo-massa',
  'rodizio-em-casa',
];
const MAX_OFFERS = 8;

/** Vitrine de ofertas: fotos grandes, preço em destaque e quase nenhum texto. */
export function Offers() {
  const { openProduct } = useUI();
  const items = useMemo(() => {
    const out: Product[] = [];
    const seen = new Set<string>();
    for (const cat of OFFER_CATEGORIES) {
      for (const p of catalog.products) {
        if (out.length >= MAX_OFFERS) break;
        if (!p.categoryIds.includes(cat) || seen.has(p.id) || !p.available || !productImage(p)) continue;
        seen.add(p.id);
        out.push(p);
        // no máximo 2 por categoria, para variar a vitrine
        if (out.filter((x) => x.categoryIds.includes(cat)).length >= 2) break;
      }
    }
    return out;
  }, []);
  const [spinning, setSpinning] = useState(false);
  const [label, setLabel] = useState('');
  const timer = useRef<number | null>(null);
  useEffect(() => () => void (timer.current && window.clearInterval(timer.current)), []);

  /** "Roleta": embaralha nomes por ~1,5 s e abre um prato sorteado (com foto, disponível). */
  const pickForMe = () => {
    const pool = catalog.products.filter((p) => p.available && productImage(p));
    if (!pool.length || spinning) return;
    const winner = pool[Math.floor(Math.random() * pool.length)]!;
    setSpinning(true);
    let ticks = 0;
    timer.current = window.setInterval(() => {
      ticks++;
      setLabel(pool[Math.floor(Math.random() * pool.length)]!.name);
      if (ticks >= 12) {
        if (timer.current) window.clearInterval(timer.current);
        setLabel(winner.name);
        window.setTimeout(() => {
          setSpinning(false);
          openProduct(winner.id);
        }, 450);
      }
    }, 125);
  };

  if (!items.length) return null;

  return (
    <section id="ofertas" className="offers" aria-labelledby="offers-title">
      <div className="container">
        <Reveal>
          <p className="eyebrow eyebrow--red">Aproveite</p>
          <h2 id="offers-title" className="title-serif title-serif--light">
            Ofertas
          </h2>
          <span className="rule" aria-hidden="true" />
          <button type="button" className="surprise" onClick={pickForMe} disabled={spinning} aria-live="polite">
            <span className="surprise__dice" aria-hidden="true">
              🎲
            </span>
            <span className="surprise__label">{spinning ? label : 'Não sei o que pedir — escolha por mim'}</span>
          </button>
        </Reveal>
      </div>
      <ul className="offers__rail" aria-label="Ofertas em destaque">
        {items.map((p, i) => (
          <li key={p.id} className="offers__item">
            <button type="button" className="offer-card" onClick={() => openProduct(p.id)}>
              <ProductImage product={p} className="offer-card__img" eager={i < 2} />
              <span className="offer-card__shade" aria-hidden="true" />
              <span className="offer-card__price">{priceLabel(p)}</span>
              <span className="offer-card__name">{p.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
