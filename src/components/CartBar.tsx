import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';
import { formatBRL } from '../utils/currency';
import { BagIcon } from './Icons';

/** Barra inferior discreta no celular com quantidade e subtotal. */
export function CartBar() {
  const { itemCount, subtotalInCents } = useCart();
  const { openCart, cartOpen, productId } = useUI();
  const visible = itemCount > 0 && !cartOpen && !productId;

  // Reserva espaço no fim da página para a barra não cobrir conteúdo.
  useEffect(() => {
    document.documentElement.classList.toggle('has-cart-bar', itemCount > 0);
  }, [itemCount]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="cart-bar"
          initial={{ y: '120%' }}
          animate={{ y: 0 }}
          exit={{ y: '120%' }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <button type="button" className="cart-bar__btn" onClick={() => openCart()}>
            <span className="cart-bar__count">
              <BagIcon width={20} height={20} />
              {itemCount} {itemCount === 1 ? 'item' : 'itens'}
            </span>
            <span className="cart-bar__label">Ver sacola</span>
            <span className="cart-bar__total">{formatBRL(subtotalInCents)}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
