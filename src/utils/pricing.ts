import type { AddOnGroup, AddOnSelection, CartIssue, CartItem, PricedLine, Product } from '../types';

export type GroupLookup = Map<string, AddOnGroup>;

export const MAX_ITEM_QUANTITY = 50;

/** Remove grupos/opções zerados para comparar e salvar seleções de forma estável. */
export function normalizeSelections(selections: AddOnSelection): AddOnSelection {
  const out: AddOnSelection = {};
  for (const groupId of Object.keys(selections).sort()) {
    const opts = selections[groupId] ?? {};
    const kept: Record<string, number> = {};
    for (const optId of Object.keys(opts).sort()) {
      const q = opts[optId] ?? 0;
      if (q > 0) kept[optId] = q;
    }
    if (Object.keys(kept).length) out[groupId] = kept;
  }
  return out;
}

export function cartItemKey(productId: string, selections: AddOnSelection, notes: string): string {
  return `${productId}::${JSON.stringify(normalizeSelections(selections))}::${notes.trim().toLowerCase()}`;
}

export function groupTotal(selections: AddOnSelection, groupId: string): number {
  return Object.values(selections[groupId] ?? {}).reduce((a, b) => a + b, 0);
}

/**
 * Valida as escolhas de adicionais de um produto.
 * Retorna um mapa groupId → mensagem de erro (vazio = válido).
 */
export function validateSelections(
  product: Product,
  selections: AddOnSelection,
  groups: GroupLookup,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const allowed = new Set(product.addOns.map((r) => r.groupId));

  for (const groupId of Object.keys(normalizeSelections(selections))) {
    if (!allowed.has(groupId)) errors[groupId] = 'Opção não pertence a este produto.';
  }

  for (const rule of product.addOns) {
    const group = groups.get(rule.groupId);
    if (!group) {
      errors[rule.groupId] = 'Grupo de opções não encontrado.';
      continue;
    }
    const chosen = selections[rule.groupId] ?? {};
    for (const [optId, qty] of Object.entries(chosen)) {
      if (qty <= 0) continue;
      const opt = group.options.find((o) => o.id === optId);
      if (!opt) errors[rule.groupId] = 'Uma das opções escolhidas não existe mais.';
      else if (!opt.available) errors[rule.groupId] = `"${opt.name}" está indisponível.`;
      else if (!Number.isInteger(qty) || qty > opt.maxQuantity)
        errors[rule.groupId] = `"${opt.name}" permite no máximo ${opt.maxQuantity}.`;
    }
    if (errors[rule.groupId]) continue;
    const total = groupTotal(selections, rule.groupId);
    if (total < rule.min) {
      errors[rule.groupId] = rule.min === 1 ? 'Escolha uma opção.' : `Escolha pelo menos ${rule.min} opções.`;
    } else if (total > rule.max) {
      errors[rule.groupId] = `Escolha no máximo ${rule.max}.`;
    }
  }
  return errors;
}

/** Preço de uma unidade do produto com as escolhas feitas. */
export function unitPrice(product: Product, selections: AddOnSelection, groups: GroupLookup): number {
  let total = product.priceInCents ?? 0;
  for (const [groupId, opts] of Object.entries(selections)) {
    const group = groups.get(groupId);
    if (!group) continue;
    for (const [optId, qty] of Object.entries(opts)) {
      const opt = group.options.find((o) => o.id === optId);
      if (opt && qty > 0) total += opt.priceInCents * qty;
    }
  }
  return total;
}

/** Menor preço possível respeitando as escolhas obrigatórias (para "a partir de"). */
export function startingPrice(product: Product, groups: GroupLookup): number {
  let total = product.priceInCents ?? 0;
  for (const rule of product.addOns) {
    if (rule.min <= 0) continue;
    const group = groups.get(rule.groupId);
    if (!group) continue;
    const opts = group.options.filter((o) => o.available).sort((a, b) => a.priceInCents - b.priceInCents);
    let remaining = rule.min;
    for (const o of opts) {
      const take = Math.min(remaining, o.maxQuantity);
      total += take * o.priceInCents;
      remaining -= take;
      if (remaining <= 0) break;
    }
  }
  return total;
}

/** O produto exige escolhas antes de ir para a sacola? */
export function requiresChoices(product: Product): boolean {
  return product.addOns.some((r) => r.min > 0);
}

/**
 * Revalida e precifica a sacola com base no catálogo atual.
 * Itens com problema voltam em `issues` e NÃO entram no subtotal.
 */
export function priceCart(
  items: CartItem[],
  productById: Map<string, Product>,
  groups: GroupLookup,
): { lines: PricedLine[]; issues: CartIssue[]; subtotalInCents: number; itemCount: number } {
  const lines: PricedLine[] = [];
  const issues: CartIssue[] = [];

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product) {
      issues.push({ type: 'missing-product', key: item.key });
      continue;
    }
    if (!product.available) {
      issues.push({ type: 'unavailable', key: item.key, name: product.name });
      continue;
    }
    const priceOk = product.pricedByOptions ? product.priceInCents === 0 : (product.priceInCents ?? 0) > 0;
    if (!priceOk) {
      issues.push({ type: 'invalid-price', key: item.key, name: product.name });
      continue;
    }
    const errors = validateSelections(product, item.selections, groups);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      issues.push({ type: 'invalid-selection', key: item.key, name: product.name, message: firstError });
      continue;
    }
    const unit = unitPrice(product, item.selections, groups);
    if (unit <= 0) {
      issues.push({ type: 'invalid-price', key: item.key, name: product.name });
      continue;
    }
    const quantity = Math.min(Math.max(1, Math.floor(item.quantity)), MAX_ITEM_QUANTITY);
    const addOnLines: PricedLine['addOnLines'] = [];
    for (const rule of product.addOns) {
      const group = groups.get(rule.groupId);
      if (!group) continue;
      for (const opt of group.options) {
        const q = item.selections[rule.groupId]?.[opt.id] ?? 0;
        if (q > 0) addOnLines.push({ groupName: group.name, optionName: opt.name, quantity: q, unitPriceInCents: opt.priceInCents });
      }
    }
    lines.push({ item: { ...item, quantity }, product, unitPriceInCents: unit, totalInCents: unit * quantity, addOnLines });
  }

  return {
    lines,
    issues,
    subtotalInCents: lines.reduce((a, l) => a + l.totalInCents, 0),
    itemCount: lines.reduce((a, l) => a + l.item.quantity, 0),
  };
}
