import type { CheckoutData, RestaurantInfo } from '../types';
import { formatBRL, parseBRLInput } from './currency';

export const LIMITS = {
  name: 80,
  street: 120,
  number: 12,
  neighborhood: 80,
  complement: 160,
  changeFor: 14,
  notes: 400,
  itemNotes: 200,
} as const;

/**
 * Limpa texto digitado pelo cliente antes de usá-lo na mensagem:
 * remove caracteres de controle e invisíveis, normaliza espaços e corta no limite.
 * (O React já escapa o conteúdo na tela; não usamos HTML do usuário.)
 */
export function sanitizeText(value: string, maxLength: number, multiline = false): string {
  let text = value.normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, '');
  text = multiline
    ? text.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n')
    : text.replace(/\s+/g, ' ');
  return text.trim().slice(0, maxLength);
}

export type CheckoutErrors = Partial<Record<keyof CheckoutData | 'order', string>>;

export function availableModes(r: RestaurantInfo): ('delivery' | 'pickup')[] {
  const modes: ('delivery' | 'pickup')[] = [];
  if (r.fulfillment.delivery) modes.push('delivery');
  if (r.fulfillment.pickup) modes.push('pickup');
  return modes;
}

export function validateCheckout(data: CheckoutData, r: RestaurantInfo, subtotalInCents: number): CheckoutErrors {
  const e: CheckoutErrors = {};
  const name = sanitizeText(data.name, LIMITS.name);
  if (name.length < 2) e.name = 'Informe seu nome.';

  const modes = availableModes(r);
  if (modes.length > 0 && (!data.mode || !modes.includes(data.mode))) e.mode = 'Escolha como deseja receber o pedido.';

  if (data.mode === 'delivery') {
    if (!sanitizeText(data.street, LIMITS.street)) e.street = 'Informe a rua.';
    if (!sanitizeText(data.number, LIMITS.number)) e.number = 'Informe o número (ou "s/n").';
    if (!sanitizeText(data.neighborhood, LIMITS.neighborhood)) e.neighborhood = 'Informe o bairro.';
  }

  const method = r.paymentMethods.find((m) => m.id === data.paymentMethodId);
  if (r.paymentMethods.length > 0 && !method) e.paymentMethodId = 'Escolha a forma de pagamento.';

  if (method?.asksChange && data.changeFor.trim()) {
    const change = parseBRLInput(data.changeFor);
    if (change === null) e.changeFor = 'Digite um valor, ex.: 100,00.';
    else if (change < subtotalInCents) e.changeFor = `O troco deve ser para um valor igual ou maior que ${formatBRL(subtotalInCents)}.`;
  }

  const min = r.fulfillment.minimumOrderInCents;
  if (min && subtotalInCents < min) e.order = `O pedido mínimo é de ${formatBRL(min)}.`;
  if (subtotalInCents <= 0) e.order = 'Sua sacola está vazia.';

  return e;
}

/** Número de WhatsApp em formato internacional, apenas dígitos (ex.: 5519912345678). */
export function isValidWhatsAppNumber(value: string): boolean {
  if (!/^\d+$/.test(value)) return false;
  if (value.startsWith('55')) return /^55\d{10,11}$/.test(value);
  return value.length >= 8 && value.length <= 15;
}
