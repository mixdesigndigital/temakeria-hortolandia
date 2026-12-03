import type { CheckoutData, PricedLine, RestaurantInfo } from '../types';
import { formatBRL, parseBRLInput } from './currency';
import { LIMITS, isValidWhatsAppNumber, sanitizeText } from './validation';

export interface WhatsAppSettings {
  whatsappNumber: string;
  whatsappEnabled: boolean;
  businessFullName: string;
}

export type WhatsAppStatus = { ready: true } | { ready: false; reason: string };

/** O envio só é liberado com o número configurado, válido e explicitamente ativado. */
export function whatsappStatus(cfg: WhatsAppSettings): WhatsAppStatus {
  if (!cfg.whatsappNumber) return { ready: false, reason: 'O número de WhatsApp do restaurante ainda não foi configurado.' };
  if (!isValidWhatsAppNumber(cfg.whatsappNumber))
    return { ready: false, reason: 'O número de WhatsApp configurado é inválido.' };
  if (!cfg.whatsappEnabled)
    return { ready: false, reason: 'O envio de pedidos pelo WhatsApp ainda não foi ativado pelo restaurante.' };
  return { ready: true };
}

export interface OrderMessageInput {
  lines: PricedLine[];
  subtotalInCents: number;
  checkout: CheckoutData;
  restaurant: RestaurantInfo;
  businessFullName: string;
}

/** Monta o texto do pedido (sem codificação). */
export function buildOrderMessage({ lines, subtotalInCents, checkout, restaurant, businessFullName }: OrderMessageInput): string {
  const out: string[] = [];
  out.push(`*Pedido — ${businessFullName}*`);
  out.push('_Montado pelo site. Aguardo a confirmação do restaurante._');
  out.push('');
  out.push('*Itens*');

  for (const l of lines) {
    const base = l.product.pricedByOptions ? '' : ` (${formatBRL(l.product.priceInCents ?? 0)})`;
    out.push(`${l.item.quantity}x ${l.product.name}${base}`);
    const byGroup = new Map<string, string[]>();
    for (const a of l.addOnLines) {
      const label = `${a.quantity > 1 ? `${a.quantity}x ` : ''}${a.optionName}${a.unitPriceInCents > 0 ? ` (+${formatBRL(a.unitPriceInCents * a.quantity)})` : ''}`;
      byGroup.set(a.groupName, [...(byGroup.get(a.groupName) ?? []), label]);
    }
    for (const [group, labels] of byGroup) out.push(`   • ${group}: ${labels.join(', ')}`);
    const notes = sanitizeText(l.item.notes, LIMITS.itemNotes);
    if (notes) out.push(`   • Obs.: ${notes}`);
    out.push(`   Valor unitário: ${formatBRL(l.unitPriceInCents)} · Total do item: ${formatBRL(l.totalInCents)}`);
  }

  out.push('');
  out.push(`*Subtotal:* ${formatBRL(subtotalInCents)}`);

  const isDelivery = checkout.mode === 'delivery';
  const fee = restaurant.fulfillment.deliveryFeeInCents;
  if (isDelivery) {
    if (fee === null) {
      out.push('*Taxa de entrega:* a confirmar pelo restaurante');
      out.push(`*Total:* ${formatBRL(subtotalInCents)} + taxa de entrega`);
    } else {
      out.push(`*Taxa de entrega:* ${fee === 0 ? 'grátis' : formatBRL(fee)}`);
      out.push(`*Total:* ${formatBRL(subtotalInCents + fee)}`);
    }
  } else {
    out.push(`*Total:* ${formatBRL(subtotalInCents)}`);
  }

  out.push('');
  out.push('*Dados para o pedido*');
  out.push(`Nome: ${sanitizeText(checkout.name, LIMITS.name)}`);
  if (checkout.mode) out.push(`Recebimento: ${isDelivery ? 'Entrega' : 'Retirada no local'}`);
  if (isDelivery) {
    out.push(
      `Endereço: ${sanitizeText(checkout.street, LIMITS.street)}, ${sanitizeText(checkout.number, LIMITS.number)} — ${sanitizeText(checkout.neighborhood, LIMITS.neighborhood)}`,
    );
    const comp = sanitizeText(checkout.complement, LIMITS.complement);
    if (comp) out.push(`Complemento/referência: ${comp}`);
  }

  const method = restaurant.paymentMethods.find((m) => m.id === checkout.paymentMethodId);
  if (method) {
    let pay = `Pagamento: ${method.label}`;
    const change = method.asksChange ? parseBRLInput(checkout.changeFor) : null;
    if (change !== null) pay += ` — troco para ${formatBRL(change)}`;
    out.push(pay);
  }

  const notes = sanitizeText(checkout.notes, LIMITS.notes, true);
  if (notes) {
    out.push('');
    out.push('*Observações*');
    out.push(notes);
  }

  return out.join('\n');
}

/** Link oficial wa.me com a mensagem codificada. Retorna `null` se o envio não estiver liberado. */
export function buildWhatsAppUrl(cfg: WhatsAppSettings, message: string): string | null {
  if (!whatsappStatus(cfg).ready) return null;
  return `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
