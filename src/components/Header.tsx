import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../hooks/useCart';
import { useDialog } from '../hooks/useDialog';
import { useUI } from '../hooks/useUI';
import { useMotionPrefs } from '../hooks/useMotionPrefs';
import { BagIcon, CloseIcon, MenuIcon } from './Icons';
import { Wordmark } from './Wordmark';
import { scrollToHash } from '../utils/scroll';

export const NAV = [
  { href: '#inicio', label: 'Início' },
  { href: '#cardapio', label: 'Cardápio' },
  { href: '#informacoes', label: 'Informações' },
];

export function Header() {
  const { itemCount } = useCart();
  const { openCart, addPulse } = useUI();
  const { reduce } = useMotionPrefs();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(menuOpen, panelRef, () => setMenuOpen(false));

  // Item do menu da seção visível (a última cujo topo passou de 40% da tela).
  const [active, setActive] = useState(NAV[0]!.href);
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      let current = NAV[0]!.href;
      for (const n of NAV) {
        const el = document.getElementById(n.href.slice(1));
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = n.href;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="site-header__inner container">
        <a href="#inicio" className="site-header__brand" aria-label="Temakeria.com — ir para o início">
          <Wordmark />
        </a>

        <nav className="site-nav" aria-label="Principal">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className={active === n.href ? 'is-active' : undefined} aria-current={active === n.href ? 'location' : undefined}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm site-header__cta"
            onClick={() => (itemCount > 0 ? openCart() : scrollToHash('#cardapio'))}
          >
            Fazer pedido
          </button>
          <button
            type="button"
            className="icon-btn cart-btn"
            onClick={() => openCart()}
            aria-label={itemCount ? `Abrir sacola, ${itemCount} ${itemCount === 1 ? 'item' : 'itens'}` : 'Abrir sacola, vazia'}
          >
            <BagIcon />
            <AnimatePresence>
              {itemCount > 0 && (
                <motion.span
                  key={addPulse}
                  className="cart-btn__badge"
                  initial={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                  animate={reduce ? { opacity: 1 } : { scale: [1.5, 1], opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  aria-hidden="true"
                >
                  {itemCount > 99 ? '99+' : itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {/* Portal: o blur do cabeçalho criaria um contexto que prenderia o menu fixo. */}
      {createPortal(
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mobile-menu__top container">
              <Wordmark />
              <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Fechar menu">
                <CloseIcon />
              </button>
            </div>
            <nav className="mobile-menu__nav container" aria-label="Principal (celular)">
              <ul>
                {NAV.map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.06, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    <a
                      href={n.href}
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                        // Espera o menu liberar o scroll antes de navegar.
                        requestAnimationFrame(() => scrollToHash(n.href));
                      }}
                    >
                      <span className="mobile-menu__index">0{i + 1}</span>
                      {n.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={() => {
                  setMenuOpen(false);
                  openCart();
                }}
              >
                <BagIcon width={20} height={20} /> Ver sacola{itemCount ? ` (${itemCount})` : ''}
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}
