import { siteConfig } from '../config/site';
import type { PricedLine } from '../types';
import { formatBRL } from './currency';

/**
 * Texto do pedido para consulta/cópia. O iFood NÃO oferece link nem API pública
 * que preencha a sacola de um cliente, então o site abre a loja no iFood e copia
 * este resumo para o cliente conferir enquanto adiciona os itens por lá.
 */
export function orderSummary(lines: PricedLine[], subtotalInCents: number): string {
  const rows = lines.map((l) => {
    const opts = l.addOnLines.map((a) => `${a.quantity > 1 ? `${a.quantity}x ` : ''}${a.optionName}`).join(', ');
    const note = l.item.notes ? ` — obs.: ${l.item.notes}` : '';
    return `${l.item.quantity}x ${l.product.name}${opts ? ` (${opts})` : ''}${note} — ${formatBRL(l.totalInCents)}`;
  });
  return [`Meu pedido — ${siteConfig.businessName}`, ...rows, `Subtotal: ${formatBRL(subtotalInCents)}`].join('\n');
}

/** Copia o resumo (se o navegador permitir) e abre a loja no iFood em nova aba. */
export async function openIfood(summary?: string): Promise<boolean> {
  let copied = false;
  if (summary) {
    try {
      await navigator.clipboard.writeText(summary);
      copied = true;
    } catch {
      copied = false;
    }
  }
  window.open(siteConfig.ifoodUrl, '_blank', 'noopener,noreferrer');
  return copied;
}
