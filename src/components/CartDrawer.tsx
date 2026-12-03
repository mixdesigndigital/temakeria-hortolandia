import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import type { CartIssue, CheckoutData } from '../types';
import { restaurant } from '../data/restaurant';
import { useCart } from '../hooks/useCart';
import { useDialog } from '../hooks/useDialog';
import { useMotionPrefs } from '../hooks/useMotionPrefs';
import { useUI } from '../hooks/useUI';
import { formatBRL } from '../utils/currency';
import { MAX_ITEM_QUANTITY } from '../utils/pricing';
import { availableModes } from '../utils/validation';
import { scrollToHash } from '../utils/scroll';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, BagIcon, CloseIcon, TrashIcon } from './Icons';
import { QuantityStepper } from './QuantityStepper';
import { Checkout } from './Checkout';
import { openIfood, orderSummary } from '../utils/ifood';

const initialCheckout = (): CheckoutData => {
  const modes = availableModes(restaurant);
  return {
    name: '',
    mode: modes.length === 1 ? modes[0]! : '',
    street: '',
    number: '',
    neighborhood: '',
    complement: '',
    paymentMethodId: restaurant.paymentMethods.length === 1 ? restaurant.paymentMethods[0]!.id : '',
    changeFor: '',
    notes: '',
  };
};

function issueText(issue: CartIssue): string {
  switch (issue.type) {
    case 'missing-product':
      return 'Um item salvo não está mais no cardápio.';
    case 'unavailable':
      return `${issue.name} está indisponível no momento.`;
    case 'invalid-price':
      return `${issue.name} está sem preço confirmado.`;
    case 'invalid-selection':
      return `${issue.name}: ${issue.message} Remova e adicione novamente.`;
  }
}

export function CartDrawer() {
  const { cartOpen, closeCart, cartStep, setCartStep, notify } = useUI();
  const cart = useCart();
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useMotionPrefs();
  // Dados do cliente ficam apenas na memória (não são salvos no navegador).
  const [checkout, setCheckout] = useState<CheckoutData>(initialCheckout);
  const [confirmClear, setConfirmClear] = useState(false);
  useDialog(cartOpen, ref, closeCart);

  const titles = { cart: 'Sua sacola', checkout: 'Revisar pedido', opened: 'Quase lá' } as const;
  const min = restaurant.fulfillment.minimumOrderInCents;
  const belowMin = !!min && cart.subtotalInCents < min;

  const backToMenu = () => {
    closeCart();
    requestAnimationFrame(() => scrollToHash('#cardapio'));
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          className="overlay overlay--drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeCart();
          }}
        >
          <motion.aside
            ref={ref}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            initial={reduce ? { opacity: 0 } : { x: '100%' }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="drawer__head">
              {cartStep === 'checkout' ? (
                <button type="button" className="icon-btn" onClick={() => setCartStep('cart')} aria-label="Voltar para a sacola">
                  <ArrowLeftIcon />
                </button>
              ) : (
                <span className="drawer__icon" aria-hidden="true">
                  <BagIcon />
                </span>
              )}
              <h2 id="drawer-title" className="drawer__title" tabIndex={-1} data-autofocus>
                {titles[cartStep]}
              </h2>
              <ol className="steps" aria-label="Etapas">
                {(['cart', 'checkout', 'opened'] as const).map((s, i) => (
                  <li key={s} className={s === cartStep ? 'is-current' : ''} aria-current={s === cartStep ? 'step' : undefined}>
                    <span className="sr-only">Etapa {i + 1}: {titles[s]}</span>
                  </li>
                ))}
              </ol>
              <button type="button" className="icon-btn" onClick={closeCart} aria-label="Fechar sacola">
                <CloseIcon />
              </button>
            </header>

            {cartStep === 'cart' && (
              <>
                <div className="drawer__body">
                  {cart.issues.length > 0 && (
                    <div className="notice notice--warn" role="alert">
                      <AlertIcon width={20} height={20} />
                      <div>
                        <p className="notice__title">Alguns itens precisam de atenção</p>
                        <ul>
                          {cart.issues.map((issue) => (
                            <li key={issue.key}>
                              {issueText(issue)}{' '}
                              <button type="button" className="link-btn" onClick={() => cart.remove(issue.key)}>
                                Remover
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {cart.lines.length === 0 && cart.issues.length === 0 ? (
                    <div className="empty-state empty-state--drawer">
                      <span className="empty-state__mark" aria-hidden="true">
                        空
                      </span>
                      <h3>Sua sacola está vazia</h3>
                      <p>Escolha seus pratos no cardápio e eles aparecerão aqui.</p>
                      <button type="button" className="btn btn--primary" onClick={backToMenu}>
                        Ver cardápio
                      </button>
                    </div>
                  ) : (
                    <ul className="cart-list">
                      <AnimatePresence initial={false}>
                        {cart.lines.map((l) => (
                          <motion.li
                            key={l.item.key}
                            className="cart-line"
                            layout={!reduce}
                            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: reduce ? 0 : 40, transition: { duration: 0.2 } }}
                          >
                            <div className="cart-line__main">
                              <p className="cart-line__name">{l.product.name}</p>
                              {l.addOnLines.length > 0 && (
                                <ul className="cart-line__addons">
                                  {l.addOnLines.map((a) => (
                                    <li key={`${a.groupName}-${a.optionName}`}>
                                      {a.quantity > 1 ? `${a.quantity}x ` : ''}
                                      {a.optionName}
                                      {a.unitPriceInCents > 0 && <span> +{formatBRL(a.unitPriceInCents * a.quantity)}</span>}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              {l.item.notes && <p className="cart-line__notes">Obs.: {l.item.notes}</p>}
                              <p className="cart-line__unit">{formatBRL(l.unitPriceInCents)} cada</p>
                            </div>
                            <div className="cart-line__side">
                              <p className="cart-line__total">{formatBRL(l.totalInCents)}</p>
                              <div className="cart-line__actions">
                                <QuantityStepper
                                  size="sm"
                                  label={l.product.name}
                                  value={l.item.quantity}
                                  min={1}
                                  max={MAX_ITEM_QUANTITY}
                                  onChange={(v) => cart.setQty(l.item.key, v)}
                                />
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  onClick={() => cart.remove(l.item.key)}
                                  aria-label={`Remover ${l.product.name}`}
                                >
                                  <TrashIcon width={18} height={18} />
                                </button>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </div>

                {cart.lines.length > 0 && (
                  <footer className="drawer__foot">
                    <div className="totals">
                      {min ? (
                        <div className="min-progress" role="progressbar" aria-valuemin={0} aria-valuemax={min} aria-valuenow={Math.min(min, cart.subtotalInCents)} aria-label="Progresso até o pedido mínimo">
                          <div className="min-progress__bar">
                            <span style={{ width: `${Math.min(100, (cart.subtotalInCents / min) * 100)}%` }} />
                          </div>
                          <small>{belowMin ? `Faltam ${formatBRL(min - cart.subtotalInCents)} para o pedido mínimo` : 'Pedido mínimo atingido ✓'}</small>
                        </div>
                      ) : null}
                      <div className="totals__row totals__row--strong">
                        <span>Subtotal</span>
                        <span>{formatBRL(cart.subtotalInCents)}</span>
                      </div>
                      {restaurant.fulfillment.delivery && restaurant.fulfillment.deliveryFeeInCents === null && (
                        <p className="totals__note">Taxa de entrega (se houver) confirmada pelo restaurante.</p>
                      )}
                      {belowMin && (
                        <p className="totals__warn" role="status">
                          Pedido mínimo de {formatBRL(min!)} — faltam {formatBRL(min! - cart.subtotalInCents)}.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn--primary btn--block btn--lg"
                      disabled={belowMin || cart.issues.length > 0}
                      onClick={() => setCartStep('checkout')}
                    >
                      Continuar para o pedido <ArrowRightIcon width={20} height={20} />
                    </button>
                    {cart.issues.length > 0 && <p className="totals__warn">Resolva os itens destacados para continuar.</p>}
                    <button
                      type="button"
                      className="btn btn--ifood btn--block"
                      onClick={async () => {
                        const copied = await openIfood(orderSummary(cart.lines, cart.subtotalInCents));
                        notify(
                          copied
                            ? 'Resumo do pedido copiado. Adicione os itens na sacola do iFood.'
                            : 'Abrindo o iFood. Adicione os mesmos itens lá.',
                          'info',
                        );
                      }}
                    >
                      <span className="btn--ifood__dot" aria-hidden="true" /> Pedir pelo iFood
                    </button>
                    <p className="totals__note">O iFood não permite enviar a sacola pronta: abrimos a loja e copiamos o resumo para você.</p>
                    <div className="drawer__links">
                      <button type="button" className="link-btn" onClick={backToMenu}>
                        <ArrowLeftIcon width={16} height={16} /> Voltar ao cardápio
                      </button>
                      {confirmClear ? (
                        <span className="confirm-inline" role="group" aria-label="Confirmar limpeza da sacola">
                          Limpar tudo?
                          <button
                            type="button"
                            className="link-btn link-btn--danger"
                            onClick={() => {
                              cart.clear();
                              setConfirmClear(false);
                            }}
                          >
                            Sim
                          </button>
                          <button type="button" className="link-btn" onClick={() => setConfirmClear(false)}>
                            Não
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="link-btn" onClick={() => setConfirmClear(true)}>
                          <TrashIcon width={16} height={16} /> Limpar sacola
                        </button>
                      )}
                    </div>
                  </footer>
                )}
              </>
            )}

            {cartStep !== 'cart' && (
              <Checkout
                data={checkout}
                onChange={setCheckout}
                opened={cartStep === 'opened'}
                onOpened={() => setCartStep('opened')}
                onEdit={() => setCartStep('checkout')}
                onBackToMenu={backToMenu}
                onFinish={() => {
                  cart.clear();
                  setCheckout(initialCheckout());
                  setCartStep('cart');
                  closeCart();
                }}
              />
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
