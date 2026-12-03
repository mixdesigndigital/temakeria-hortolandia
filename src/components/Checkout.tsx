import { useMemo, useState, type ReactNode } from 'react';
import type { CheckoutData } from '../types';
import { restaurant } from '../data/restaurant';
import { siteConfig } from '../config/site';
import { useCart } from '../hooks/useCart';
import { formatBRL } from '../utils/currency';
import { LIMITS, availableModes, validateCheckout, type CheckoutErrors } from '../utils/validation';
import { buildOrderMessage, buildWhatsAppUrl, whatsappStatus } from '../utils/whatsapp';
import { AlertIcon, ArrowLeftIcon, BikeIcon, CheckIcon, InfoIcon, StoreIcon, WhatsAppIcon } from './Icons';

interface Props {
  data: CheckoutData;
  onChange: (d: CheckoutData) => void;
  opened: boolean;
  onOpened: () => void;
  onEdit: () => void;
  onBackToMenu: () => void;
  onFinish: () => void;
}

function Field({
  id,
  label,
  error,
  optional,
  children,
  className = '',
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`field ${className}${error ? ' has-error' : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label} {optional && <span className="field__optional">(opcional)</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function Checkout({ data, onChange, opened, onOpened, onEdit, onBackToMenu, onFinish }: Props) {
  const cart = useCart();
  const [attempted, setAttempted] = useState(false);
  const [preview, setPreview] = useState(false);
  const [blockedUrl, setBlockedUrl] = useState<string | null>(null);

  const status = whatsappStatus(siteConfig);
  const modes = availableModes(restaurant);
  const errors: CheckoutErrors = validateCheckout(data, restaurant, cart.subtotalInCents);
  const shown = attempted ? errors : {};
  const isDelivery = data.mode === 'delivery';
  const fee = restaurant.fulfillment.deliveryFeeInCents;
  const method = restaurant.paymentMethods.find((m) => m.id === data.paymentMethodId);

  const message = useMemo(
    () =>
      buildOrderMessage({
        lines: cart.lines,
        subtotalInCents: cart.subtotalInCents,
        checkout: data,
        restaurant,
        businessFullName: siteConfig.businessFullName,
      }),
    [cart.lines, cart.subtotalInCents, data],
  );
  const url = buildWhatsAppUrl(siteConfig, message);

  const set = <K extends keyof CheckoutData>(key: K, value: CheckoutData[K]) => onChange({ ...data, [key]: value });
  const inputProps = (key: keyof CheckoutData) => ({
    id: `co-${key}`,
    'aria-invalid': shown[key] ? true : undefined,
    'aria-describedby': shown[key] ? `co-${key}-error` : undefined,
  });

  const send = () => {
    setAttempted(true);
    if (Object.keys(errors).length || cart.issues.length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.checkout [aria-invalid="true"], .checkout .notice--error')?.focus());
      return;
    }
    if (!url) {
      setPreview(true);
      requestAnimationFrame(() => document.getElementById('msg-preview')?.focus());
      return;
    }
    const win = window.open(url, '_blank');
    if (win) {
      win.opener = null;
      setBlockedUrl(null);
    } else {
      // Navegador bloqueou a nova aba: oferece o link direto.
      setBlockedUrl(url);
    }
    onOpened();
  };

  if (opened) {
    return (
      <div className="drawer__body checkout checkout--done">
        <div className="done">
          <span className="done__icon" aria-hidden="true">
            <WhatsAppIcon width={32} height={32} />
          </span>
          <h3 className="done__title">Revise e envie a mensagem no WhatsApp</h3>
          <p>
            Abrimos o WhatsApp com o seu pedido já escrito. <strong>O pedido só chega ao restaurante quando você tocar em enviar</strong>{' '}
            dentro do aplicativo. A confirmação, o valor final{isDelivery ? ' com a taxa de entrega' : ''} e o prazo são informados pelo
            próprio restaurante na conversa.
          </p>
          {blockedUrl && (
            <p className="notice notice--warn" role="status">
              <AlertIcon width={20} height={20} />
              <span>O navegador bloqueou a abertura automática. Use o botão abaixo.</span>
            </p>
          )}
          <div className="done__actions">
            {url && (
              <a className="btn btn--whatsapp btn--block" href={url} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon width={20} height={20} /> Abrir WhatsApp novamente
              </a>
            )}
            <button type="button" className="btn btn--outline btn--block" onClick={onEdit}>
              Editar pedido
            </button>
            <button type="button" className="btn btn--ghost btn--block" onClick={onFinish}>
              <CheckIcon width={18} height={18} /> Já enviei — esvaziar sacola
            </button>
            <button type="button" className="link-btn" onClick={onBackToMenu}>
              <ArrowLeftIcon width={16} height={16} /> Voltar ao cardápio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="drawer__body checkout">
        <form
          className="checkout__form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          id="checkout-form"
        >
          <fieldset className="form-section">
            <legend className="form-section__title">Seus dados</legend>
            <Field id="co-name" label="Nome" error={shown.name}>
              <input
                {...inputProps('name')}
                className="field__input"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={data.name}
                onChange={(e) => set('name', e.target.value)}
              />
            </Field>
          </fieldset>

          {modes.length > 0 && (
            <fieldset className={`form-section${shown.mode ? ' has-error' : ''}`} aria-describedby={shown.mode ? 'co-mode-error' : undefined}>
              <legend className="form-section__title">Como deseja receber?</legend>
              <div className="choice-grid">
                {modes.map((m) => (
                  <label key={m} className={`choice${data.mode === m ? ' is-selected' : ''}`}>
                    <input type="radio" name="mode" value={m} checked={data.mode === m} onChange={() => set('mode', m)} />
                    {m === 'delivery' ? <BikeIcon /> : <StoreIcon />}
                    <span>{m === 'delivery' ? 'Entrega' : 'Retirada no local'}</span>
                  </label>
                ))}
              </div>
              {shown.mode && (
                <p className="field-error" id="co-mode-error">
                  {shown.mode}
                </p>
              )}
              {data.mode === 'pickup' && restaurant.address && (
                <p className="form-section__help">
                  Retirada em {restaurant.address.street}, {restaurant.address.number} — {restaurant.address.neighborhood}.
                </p>
              )}
            </fieldset>
          )}

          {isDelivery && (
            <fieldset className="form-section">
              <legend className="form-section__title">Endereço de entrega</legend>
              <div className="field-row">
                <Field id="co-street" label="Rua" error={shown.street} className="field--grow">
                  <input
                    {...inputProps('street')}
                    className="field__input"
                    autoComplete="address-line1"
                    maxLength={LIMITS.street}
                    value={data.street}
                    onChange={(e) => set('street', e.target.value)}
                  />
                </Field>
                <Field id="co-number" label="Número" error={shown.number} className="field--narrow">
                  <input
                    {...inputProps('number')}
                    className="field__input"
                    inputMode="text"
                    maxLength={LIMITS.number}
                    value={data.number}
                    onChange={(e) => set('number', e.target.value)}
                  />
                </Field>
              </div>
              <Field id="co-neighborhood" label="Bairro" error={shown.neighborhood}>
                <input
                  {...inputProps('neighborhood')}
                  className="field__input"
                  autoComplete="address-level3"
                  maxLength={LIMITS.neighborhood}
                  value={data.neighborhood}
                  onChange={(e) => set('neighborhood', e.target.value)}
                />
              </Field>
              <Field id="co-complement" label="Complemento ou referência" optional>
                <input
                  {...inputProps('complement')}
                  className="field__input"
                  autoComplete="address-line2"
                  maxLength={LIMITS.complement}
                  value={data.complement}
                  onChange={(e) => set('complement', e.target.value)}
                />
              </Field>
              {restaurant.fulfillment.deliveryFeeNote && (
                <p className="form-section__help">
                  <InfoIcon width={16} height={16} /> {restaurant.fulfillment.deliveryFeeNote}
                </p>
              )}
            </fieldset>
          )}

          {restaurant.paymentMethods.length > 0 && (
            <fieldset className="form-section" aria-describedby={shown.paymentMethodId ? 'co-pay-error' : undefined}>
              <legend className="form-section__title">Pagamento na {isDelivery ? 'entrega' : data.mode === 'pickup' ? 'retirada' : 'entrega ou retirada'}</legend>
              <div className="choice-grid">
                {restaurant.paymentMethods.map((m) => (
                  <label key={m.id} className={`choice choice--compact${data.paymentMethodId === m.id ? ' is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={m.id}
                      checked={data.paymentMethodId === m.id}
                      onChange={() => set('paymentMethodId', m.id)}
                    />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
              {shown.paymentMethodId && (
                <p className="field-error" id="co-pay-error">
                  {shown.paymentMethodId}
                </p>
              )}
              {method?.asksChange && (
                <Field id="co-changeFor" label="Troco para quanto?" optional error={shown.changeFor}>
                  <input
                    {...inputProps('changeFor')}
                    className="field__input"
                    inputMode="decimal"
                    placeholder="Ex.: 100,00"
                    maxLength={LIMITS.changeFor}
                    value={data.changeFor}
                    onChange={(e) => set('changeFor', e.target.value)}
                  />
                </Field>
              )}
            </fieldset>
          )}

          <fieldset className="form-section">
            <legend className="form-section__title">Observações gerais</legend>
            <Field id="co-notes" label="Algo mais que o restaurante precise saber?" optional>
              <textarea
                {...inputProps('notes')}
                className="field__input"
                rows={3}
                maxLength={LIMITS.notes}
                value={data.notes}
                onChange={(e) => set('notes', e.target.value)}
              />
            </Field>
          </fieldset>

          <section className="form-section summary" aria-labelledby="summary-title">
            <h3 className="form-section__title" id="summary-title">
              Resumo
            </h3>
            <ul className="summary__list">
              {cart.lines.map((l) => (
                <li key={l.item.key}>
                  <span>
                    {l.item.quantity}x {l.product.name}
                    {l.addOnLines.length > 0 && (
                      <small>{l.addOnLines.map((a) => `${a.quantity > 1 ? `${a.quantity}x ` : ''}${a.optionName}`).join(' · ')}</small>
                    )}
                    {l.item.notes && <small>Obs.: {l.item.notes}</small>}
                  </span>
                  <span>{formatBRL(l.totalInCents)}</span>
                </li>
              ))}
            </ul>
            <div className="totals">
              <div className="totals__row">
                <span>Subtotal</span>
                <span>{formatBRL(cart.subtotalInCents)}</span>
              </div>
              {isDelivery && (
                <div className="totals__row">
                  <span>Taxa de entrega</span>
                  <span>{fee === null ? 'a confirmar' : fee === 0 ? 'grátis' : formatBRL(fee)}</span>
                </div>
              )}
              <div className="totals__row totals__row--strong">
                <span>Total</span>
                <span>
                  {isDelivery && fee === null ? `${formatBRL(cart.subtotalInCents)} + entrega` : formatBRL(cart.subtotalInCents + (isDelivery && fee ? fee : 0))}
                </span>
              </div>
            </div>
          </section>

          {attempted && errors.order && (
            <p className="notice notice--error" role="alert" tabIndex={-1}>
              <AlertIcon width={20} height={20} /> <span>{errors.order}</span>
            </p>
          )}
        </form>
      </div>

      <footer className="drawer__foot">
        {!status.ready && (
          <div className="notice notice--info" role="status">
            <InfoIcon width={20} height={20} />
            <div>
              <p className="notice__title">Envio indisponível no momento</p>
              <p>{status.reason} Você pode revisar o pedido e visualizar a mensagem, mas nada será enviado.</p>
            </div>
          </div>
        )}
        {status.ready ? (
          <>
            <button type="submit" form="checkout-form" className="btn btn--whatsapp btn--block btn--lg" aria-describedby="send-help">
              <WhatsAppIcon width={22} height={22} /> Enviar pedido pelo WhatsApp
            </button>
            <p className="totals__note" id="send-help">
              Abre o WhatsApp com a mensagem pronta. Você revisa e envia por lá.
            </p>
          </>
        ) : (
          // Sem WhatsApp configurado: valida o pedido e mostra a mensagem, sem simular envio.
          <button type="submit" form="checkout-form" className="btn btn--outline btn--block btn--lg">
            Revisar mensagem do pedido
          </button>
        )}
        <div className="drawer__links">
          <button type="button" className="link-btn" onClick={() => setPreview((v) => !v)} aria-expanded={preview} aria-controls="msg-preview">
            {preview ? 'Ocultar mensagem' : 'Ver mensagem do pedido'}
          </button>
        </div>
        {preview && (
          <pre className="msg-preview" id="msg-preview" tabIndex={0} aria-label="Prévia da mensagem do pedido">
            {message}
          </pre>
        )}
      </footer>
    </>
  );
}
