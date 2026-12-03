import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import type { AddOnGroup, AddOnSelection, Product, ProductAddOnRule } from '../types';
import { catalog, productImage } from '../data/catalog';
import { PhotoViewer } from './PhotoViewer';
import { ArViewer, CubeIcon } from './ArViewer';
import { modelFor } from '../data/models3d';
import { useCart } from '../hooks/useCart';
import { useDialog } from '../hooks/useDialog';
import { useMotionPrefs } from '../hooks/useMotionPrefs';
import { useUI } from '../hooks/useUI';
import { formatBRL } from '../utils/currency';
import { MAX_ITEM_QUANTITY, groupTotal, unitPrice, validateSelections } from '../utils/pricing';
import { LIMITS } from '../utils/validation';
import { flyToCart } from '../utils/flyToCart';
import { CloseIcon } from './Icons';
import { ProductImage } from './ProductImage';
import { QuantityStepper } from './QuantityStepper';
import { priceLabel } from './ProductCard';

export function ProductModal() {
  const { productId, closeProduct } = useUI();
  const product = productId ? catalog.productById.get(productId) : undefined;
  const { reduce } = useMotionPrefs();

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="overlay"
          key="product-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeProduct();
          }}
        >
          <motion.div
            className="modal"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <ProductDetails key={product.id} product={product} onClose={closeProduct} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ruleHint(rule: ProductAddOnRule): string {
  if (rule.min > 0 && rule.min === rule.max) return rule.min === 1 ? 'Escolha 1 opção' : `Escolha ${rule.min} opções`;
  if (rule.min > 0) return `Escolha de ${rule.min} a ${rule.max}`;
  return rule.max === 1 ? 'Escolha até 1' : `Escolha até ${rule.max}`;
}

function ProductDetails({ product, onClose }: { product: Product; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { add } = useCart();
  const { notify, pulse } = useUI();
  const [qty, setQty] = useState(1);
  const [selections, setSelections] = useState<AddOnSelection>({});
  const [notes, setNotes] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [viewer, setViewer] = useState(false);
  const photo = productImage(product);
  const [ar, setAr] = useState(false);
  const model = modelFor(product);
  useDialog(true, ref, onClose);

  const rules = useMemo(
    () =>
      product.addOns
        .map((rule) => ({ rule, group: catalog.groupById.get(rule.groupId) }))
        .filter((x): x is { rule: ProductAddOnRule; group: AddOnGroup } => !!x.group),
    [product],
  );
  const errors = validateSelections(product, selections, catalog.groupById);
  const unit = unitPrice(product, selections, catalog.groupById);
  const total = unit * qty;
  const titleId = `modal-title-${product.id}`;

  const setOption = (groupId: string, optionId: string, value: number, exclusive: boolean) => {
    setSelections((prev) => {
      const current = exclusive ? {} : { ...(prev[groupId] ?? {}) };
      if (value > 0) current[optionId] = value;
      else delete current[optionId];
      return { ...prev, [groupId]: current };
    });
  };

  const submit = () => {
    if (!product.available) return;
    if (Object.keys(errors).length) {
      setAttempted(true);
      const first = ref.current?.querySelector<HTMLElement>('[data-invalid="true"]');
      first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      first?.focus({ preventScroll: true });
      return;
    }
    add(product.id, qty, selections, notes);
    flyToCart(ref.current?.querySelector('.modal__media .product-image'));
    pulse();
    notify(`${qty}x ${product.name} adicionado à sacola.`);
    onClose();
  };

  return (
    <div ref={ref} className="modal__panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Fechar detalhes do produto">
        <CloseIcon />
      </button>

      <div className="modal__media">
        <ProductImage product={product} eager />
        {photo && (
          <button type="button" className="modal__zoom" onClick={() => setViewer(true)} aria-label={`Ver foto de ${product.name} em tamanho real`}>
            <span aria-hidden="true">⤢</span> Ver foto
          </button>
        )}
        {model && (
          <button type="button" className="modal__ar" onClick={() => setAr(true)} aria-label={`Ver ${product.name} em 3D no seu ambiente`}>
            <CubeIcon /> Ver em 3D · tamanho real
          </button>
        )}
      </div>
      {ar && model && <ArViewer model={model} name={product.name} poster={photo} onClose={() => setAr(false)} />}
      {viewer && photo && <PhotoViewer src={photo} alt={product.imageAlt || product.name} caption={product.name} onClose={() => setViewer(false)} />}

      <div className="modal__content">
        <div className="modal__scroll">
          <h2 id={titleId} className="modal__title" tabIndex={-1} data-autofocus>
            {product.name}
          </h2>
          {product.description && <p className="modal__desc">{product.description}</p>}
          <p className="modal__price">{product.available ? priceLabel(product) : 'Indisponível no momento'}</p>

          {model && (
            <button type="button" className="ar-cta" onClick={() => setAr(true)}>
              <span className="ar-cta__icon" aria-hidden="true">
                <CubeIcon size={30} />
              </span>
              <span className="ar-cta__text">
                <strong>Veja este prato na sua mesa</strong>
                <small>Abra a câmera e veja em 3D, no tamanho real{model.simulated ? ' (simulação)' : ''}</small>
              </span>
              <span className="ar-cta__go" aria-hidden="true">
                →
              </span>
            </button>
          )}

          {rules.map(({ rule, group }) => {
            const total = groupTotal(selections, group.id);
            const exclusive = rule.max === 1 && group.options.every((o) => o.maxQuantity === 1);
            const error = attempted ? errors[group.id] : undefined;
            const hintId = `hint-${group.id}`;
            return (
              <fieldset
                key={group.id}
                className={`addon-group${error ? ' has-error' : ''}`}
                data-invalid={error ? 'true' : undefined}
                tabIndex={-1}
                aria-describedby={hintId}
              >
                <legend className="addon-group__legend">
                  <span className="addon-group__name">{group.name}</span>
                  <span className={`tag ${rule.min > 0 ? 'tag--accent' : 'tag--muted'}`}>{rule.min > 0 ? 'Obrigatório' : 'Opcional'}</span>
                </legend>
                <p className="addon-group__hint" id={hintId}>
                  {ruleHint(rule)}
                  {rule.max > 1 && ` · ${total}/${rule.max}`}
                  {error && (
                    <span className="field-error" role="alert">
                      {' '}
                      — {error}
                    </span>
                  )}
                </p>
                <ul className="addon-list">
                  {group.options.map((opt) => {
                    const value = selections[group.id]?.[opt.id] ?? 0;
                    const full = total >= rule.max && value === 0;
                    const inputId = `opt-${group.id}-${opt.id}`;
                    const price = opt.priceInCents > 0 ? `+ ${formatBRL(opt.priceInCents)}` : '';
                    const disabled = !opt.available || (!exclusive && full);
                    return (
                      <li key={opt.id} className={`addon${value ? ' is-selected' : ''}${!opt.available ? ' is-unavailable' : ''}`}>
                        {opt.maxQuantity > 1 && !exclusive ? (
                          <>
                            <span className="addon__label" id={`${inputId}-label`}>
                              <span className="addon__name">{opt.name}</span>
                              {opt.description && <span className="addon__desc">{opt.description}</span>}
                              {!opt.available && <span className="addon__desc">Indisponível</span>}
                            </span>
                            {price && <span className="addon__price">{price}</span>}
                            <QuantityStepper
                              size="sm"
                              label={opt.name}
                              value={value}
                              max={opt.available ? Math.min(opt.maxQuantity, value + (rule.max - total)) : 0}
                              onChange={(v) => setOption(group.id, opt.id, v, false)}
                            />
                          </>
                        ) : (
                          <label className="addon__label" htmlFor={inputId}>
                            <input
                              id={inputId}
                              type={exclusive && rule.min > 0 ? 'radio' : 'checkbox'}
                              name={group.id}
                              className="addon__input"
                              checked={value > 0}
                              disabled={disabled}
                              onChange={(e) => setOption(group.id, opt.id, e.target.checked ? 1 : 0, exclusive)}
                            />
                            <span className="addon__control" aria-hidden="true" />
                            <span className="addon__text">
                              <span className="addon__name">{opt.name}</span>
                              {opt.description && <span className="addon__desc">{opt.description}</span>}
                              {!opt.available && <span className="addon__desc">Indisponível</span>}
                            </span>
                            {price && <span className="addon__price">{price}</span>}
                          </label>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            );
          })}

          {product.allowNotes && (
            <div className="field">
              <label className="field__label" htmlFor={`notes-${product.id}`}>
                Observações <span className="field__optional">(opcional)</span>
              </label>
              <textarea
                id={`notes-${product.id}`}
                className="field__input"
                rows={2}
                maxLength={LIMITS.itemNotes}
                placeholder="Ex.: sem cebolinha"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <p className="field__help">Pedidos de alteração dependem da confirmação do restaurante.</p>
            </div>
          )}
        </div>

        <div className="modal__footer">
          <QuantityStepper label={product.name} value={qty} min={1} max={MAX_ITEM_QUANTITY} onChange={setQty} />
          <button type="button" className="btn btn--primary btn--grow" onClick={submit} disabled={!product.available}>
            <span>Adicionar</span>
            {/* Nunca mostra R$ 0,00: produtos com preço por opção só exibem valor após a escolha. */}
            {total > 0 && <span className="btn__price">{formatBRL(total)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
