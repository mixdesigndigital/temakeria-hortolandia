const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Formata centavos como reais: 4490 → "R$ 44,90". */
export function formatBRL(cents: number): string {
  if (!Number.isFinite(cents)) throw new Error('Valor inválido');
  // Intl usa espaço não separável (U+00A0); normalizamos para espaço comum,
  // o que evita caracteres estranhos na mensagem do WhatsApp.
  return brl.format(cents / 100).replace(/ /g, ' ');
}

/** Um preço é válido para venda se for um inteiro positivo de centavos. */
export function isSellablePrice(cents: number | null | undefined): cents is number {
  return typeof cents === 'number' && Number.isInteger(cents) && cents > 0;
}

/**
 * Converte texto digitado pelo cliente ("50", "50,00", "R$ 1.234,5") em centavos.
 * Retorna `null` se não for um valor válido.
 */
export function parseBRLInput(text: string): number | null {
  const cleaned = text.replace(/[R$\s]/g, '');
  if (!cleaned) return null;
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(cleaned)) return null;
  const [int, dec = ''] = cleaned.replace(/\./g, '').split(',');
  const cents = Number(int) * 100 + Number(dec.padEnd(2, '0'));
  return Number.isFinite(cents) ? cents : null;
}
