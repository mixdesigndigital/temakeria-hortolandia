import { describe, expect, it } from 'vitest';
import type { AddOnGroup, CartItem, CheckoutData, Product } from '../types';
import { formatBRL, isSellablePrice, parseBRLInput } from './currency';
import { cartItemKey, priceCart, startingPrice, unitPrice, validateSelections } from './pricing';
import { sanitizeText, validateCheckout, isValidWhatsAppNumber } from './validation';
import { buildOrderMessage, buildWhatsAppUrl, whatsappStatus } from './whatsapp';
import { formatPhone, groupHours } from './format';
import { buildCatalog } from '../data/catalog';
import { categories } from '../data/categories';
import { products } from '../data/products';
import { addOnGroups } from '../data/addons';
import { restaurant } from '../data/restaurant';

// ---------- Dados de teste (não representam produtos reais) ----------
const groups: AddOnGroup[] = [
  {
    id: 'molho',
    name: 'Molho',
    options: [
      { id: 'com', name: 'Com molho', priceInCents: 0, available: true, maxQuantity: 1 },
      { id: 'sem', name: 'Sem molho', priceInCents: 0, available: true, maxQuantity: 1 },
    ],
  },
  {
    id: 'extras',
    name: 'Extras',
    options: [
      { id: 'queijo', name: 'Cream cheese', priceInCents: 300, available: true, maxQuantity: 3 },
      { id: 'esgotado', name: 'Esgotado', priceInCents: 500, available: false, maxQuantity: 1 },
    ],
  },
  {
    id: 'tamanho',
    name: 'Tamanho',
    options: [
      { id: 'p', name: 'Lata', priceInCents: 650, available: true, maxQuantity: 1 },
      { id: 'g', name: 'Pet 2L', priceInCents: 1400, available: true, maxQuantity: 1 },
    ],
  },
];
const gmap = new Map(groups.map((g) => [g.id, g]));
const base: Product = {
  id: 'teste',
  name: 'Produto teste',
  description: '',
  categoryIds: ['c'],
  priceInCents: 4490,
  available: true,
  addOns: [
    { groupId: 'molho', min: 1, max: 1 },
    { groupId: 'extras', min: 0, max: 5 },
  ],
  allowNotes: true,
  order: 1,
};
const byOptions: Product = { ...base, id: 'bebida', priceInCents: 0, pricedByOptions: true, addOns: [{ groupId: 'tamanho', min: 1, max: 1 }] };
const noPrice: Product = { ...base, id: 'sem-preco', priceInCents: null, addOns: [] };
const off: Product = { ...base, id: 'off', available: false, addOns: [] };
const byId = new Map([base, byOptions, noPrice, off].map((p) => [p.id, p]));

const checkout: CheckoutData = {
  name: 'Ana Souza',
  mode: 'delivery',
  street: 'Rua das Flores',
  number: '10',
  neighborhood: 'Centro',
  complement: 'Apto 2 — próximo à praça',
  paymentMethodId: 'dinheiro',
  changeFor: '100',
  notes: 'Sem cebolinha, por favor.\nTocar a campainha & aguardar "2 min".',
};

describe('currency', () => {
  it('formata centavos em reais', () => {
    expect(formatBRL(4490)).toBe('R$ 44,90');
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
    expect(formatBRL(5)).toBe('R$ 0,05');
  });
  it('valida preços vendáveis', () => {
    expect(isSellablePrice(100)).toBe(true);
    expect(isSellablePrice(0)).toBe(false);
    expect(isSellablePrice(null)).toBe(false);
    expect(isSellablePrice(10.5)).toBe(false);
  });
  it('interpreta valores digitados', () => {
    expect(parseBRLInput('100')).toBe(10000);
    expect(parseBRLInput('R$ 1.234,5')).toBe(123450);
    expect(parseBRLInput('50,00')).toBe(5000);
    expect(parseBRLInput('abc')).toBeNull();
    expect(parseBRLInput('')).toBeNull();
  });
});

describe('pricing', () => {
  it('exige escolhas obrigatórias', () => {
    expect(validateSelections(base, {}, gmap).molho).toBe('Escolha uma opção.');
    expect(validateSelections(base, { molho: { com: 1 } }, gmap)).toEqual({});
  });
  it('bloqueia opção indisponível e excesso de quantidade', () => {
    expect(validateSelections(base, { molho: { com: 1 }, extras: { esgotado: 1 } }, gmap).extras).toMatch(/indisponível/);
    expect(validateSelections(base, { molho: { com: 1 }, extras: { queijo: 4 } }, gmap).extras).toMatch(/no máximo 3/);
    expect(validateSelections(base, { molho: { com: 1, sem: 1 } }, gmap).molho).toMatch(/no máximo 1/);
  });
  it('soma adicionais ao preço unitário', () => {
    expect(unitPrice(base, { molho: { com: 1 }, extras: { queijo: 2 } }, gmap)).toBe(4490 + 600);
    expect(startingPrice(byOptions, gmap)).toBe(650);
  });
  it('gera a mesma chave para seleções equivalentes', () => {
    expect(cartItemKey('a', { x: { b: 1, a: 2 } }, ' Obs ')).toBe(cartItemKey('a', { x: { a: 2, b: 1 }, y: {} }, 'obs'));
  });
  it('calcula subtotal e rejeita itens inválidos', () => {
    const items: CartItem[] = [
      { key: '1', productId: 'teste', quantity: 2, selections: { molho: { com: 1 }, extras: { queijo: 1 } }, notes: '' },
      { key: '2', productId: 'bebida', quantity: 1, selections: { tamanho: { g: 1 } }, notes: '' },
      { key: '3', productId: 'sem-preco', quantity: 1, selections: {}, notes: '' },
      { key: '4', productId: 'off', quantity: 1, selections: {}, notes: '' },
      { key: '5', productId: 'removido', quantity: 1, selections: {}, notes: '' },
      { key: '6', productId: 'teste', quantity: 1, selections: {}, notes: '' },
    ];
    const r = priceCart(items, byId, gmap);
    expect(r.subtotalInCents).toBe((4490 + 300) * 2 + 1400);
    expect(r.itemCount).toBe(3);
    expect(r.issues.map((i) => i.type)).toEqual(['invalid-price', 'unavailable', 'missing-product', 'invalid-selection']);
  });
});

describe('validation', () => {
  it('limpa texto do cliente', () => {
    expect(sanitizeText('  Ana\u0000  ​Souza  ', 80)).toBe('Ana Souza');
    expect(sanitizeText('a\r\n\r\n\r\n\r\nb', 80, true)).toBe('a\n\nb');
    expect(sanitizeText('x'.repeat(100), 10)).toHaveLength(10);
  });
  it('valida o checkout conforme o fluxo', () => {
    expect(validateCheckout(checkout, restaurant, 5000)).toEqual({});
    const pickup = validateCheckout({ ...checkout, mode: 'pickup', street: '', number: '', neighborhood: '' }, restaurant, 5000);
    expect(pickup).toEqual({});
    const bad = validateCheckout({ ...checkout, name: ' ', street: '', changeFor: '10' }, restaurant, 5000);
    expect(Object.keys(bad).sort()).toEqual(['changeFor', 'name', 'street']);
    expect(validateCheckout(checkout, restaurant, 1500).order).toMatch(/mínimo/);
  });
  it('valida número de WhatsApp', () => {
    expect(isValidWhatsAppNumber('5519912345678')).toBe(true);
    expect(isValidWhatsAppNumber('551991234')).toBe(false);
    expect(isValidWhatsAppNumber('+55 19 9')).toBe(false);
    expect(isValidWhatsAppNumber('')).toBe(false);
  });
});

describe('whatsapp', () => {
  const cfgOn = { whatsappNumber: '5519912345678', whatsappEnabled: true, businessFullName: 'Temakeria.com Hortolândia' };
  const priced = priceCart(
    [{ key: '1', productId: 'teste', quantity: 2, selections: { molho: { sem: 1 }, extras: { queijo: 2 } }, notes: 'bem gelado' }],
    byId,
    gmap,
  );
  const message = buildOrderMessage({ lines: priced.lines, subtotalInCents: priced.subtotalInCents, checkout, restaurant, businessFullName: cfgOn.businessFullName });

  it('monta a mensagem com itens, adicionais, valores e dados', () => {
    expect(message).toContain('*Pedido — Temakeria.com Hortolândia*');
    expect(message).toContain('2x Produto teste (R$ 44,90)');
    expect(message).toContain('• Molho: Sem molho');
    expect(message).toContain('• Extras: 2x Cream cheese (+R$ 6,00)');
    expect(message).toContain('• Obs.: bem gelado');
    expect(message).toContain('Valor unitário: R$ 50,90 · Total do item: R$ 101,80');
    expect(message).toContain('*Subtotal:* R$ 101,80');
    expect(message).toContain('*Taxa de entrega:* a confirmar pelo restaurante');
    expect(message).toContain('*Total:* R$ 101,80 + taxa de entrega');
    expect(message).toContain('Endereço: Rua das Flores, 10 — Centro');
    expect(message).toContain('Pagamento: Dinheiro — troco para R$ 100,00');
    expect(message).toContain('Tocar a campainha & aguardar "2 min".');
    expect(message).not.toMatch(/ /);
  });

  it('retirada não mostra endereço nem taxa', () => {
    const m = buildOrderMessage({ lines: priced.lines, subtotalInCents: priced.subtotalInCents, checkout: { ...checkout, mode: 'pickup' }, restaurant, businessFullName: 'X' });
    expect(m).toContain('Recebimento: Retirada no local');
    expect(m).not.toContain('Endereço');
    expect(m).not.toContain('Taxa de entrega');
    expect(m).toContain('*Total:* R$ 101,80');
  });

  it('codifica acentos, quebras de linha e símbolos na URL', () => {
    const url = buildWhatsAppUrl(cfgOn, message)!;
    expect(url.startsWith('https://wa.me/5519912345678?text=')).toBe(true);
    const encoded = url.split('?text=')[1]!;
    expect(encoded).not.toMatch(/[\s&"#]/);
    expect(encoded).toContain('%0A');
    expect(encoded).toContain('%C3%A2'); // "â" de Hortolândia
    expect(decodeURIComponent(encoded)).toBe(message);
  });

  it('bloqueia o envio sem número ou desativado', () => {
    expect(buildWhatsAppUrl({ ...cfgOn, whatsappNumber: '' }, message)).toBeNull();
    expect(buildWhatsAppUrl({ ...cfgOn, whatsappEnabled: false }, message)).toBeNull();
    expect(buildWhatsAppUrl({ ...cfgOn, whatsappNumber: '123' }, message)).toBeNull();
    expect(whatsappStatus({ ...cfgOn, whatsappNumber: '' })).toEqual({ ready: false, reason: expect.stringMatching(/não foi configurado/) });
  });
});

describe('format', () => {
  it('formata telefones', () => {
    expect(formatPhone('1935042577')).toBe('(19) 3504-2577');
    expect(formatPhone('5519983355257')).toBe('(19) 98335-5257');
  });
  it('agrupa horários iguais', () => {
    const rows = groupHours(restaurant.hours);
    expect(rows[0]).toEqual({ label: 'Segunda a Sexta', value: '11h – 15h · 18h – 23h' });
    expect(rows[1]).toEqual({ label: 'Sábado e Domingo', value: '12h – 15h · 18h – 23h' });
  });
});

describe('catálogo real', () => {
  const cat = buildCatalog(categories, products, addOnGroups);
  it('só publica produtos com preço confirmado e disponíveis', () => {
    expect(cat.products.length).toBeGreaterThan(0);
    for (const p of cat.products) {
      expect(p.available).toBe(true);
      if (p.pricedByOptions) expect(p.priceInCents).toBe(0);
      else expect(p.priceInCents).toBeGreaterThan(0);
    }
  });
  it('não tem categorias vazias e todos os grupos referenciados existem', () => {
    for (const c of cat.categories) expect(cat.products.some((p) => p.categoryIds.includes(c.id))).toBe(true);
    for (const p of products) for (const r of p.addOns) expect(cat.groupById.has(r.groupId)).toBe(true);
  });
  it('ids de produtos são únicos', () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });
  it('preços conferidos com a origem', () => {
    const price = (id: string) => products.find((p) => p.id === id)?.priceInCents;
    expect(price('combinado-prime')).toBe(8590);
    expect(price('temaki-salmao-completo')).toBe(4490);
    expect(price('combo-familia-102-pcs')).toBe(31990);
  });
});
