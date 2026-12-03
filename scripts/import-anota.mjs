#!/usr/bin/env node
/**
 * Importa o cardápio público da Temakeria.com na Anota AI e gera os arquivos
 * de dados do site (src/data/categories.ts, addons.ts, products.ts) e o
 * relatório de conferência (docs/CONFERENCIA-CARDAPIO.md).
 *
 * Uso:
 *   node scripts/import-anota.mjs                 → baixa da página pública
 *   node scripts/import-anota.mjs caminho/menu.json → usa um arquivo salvo
 *
 * O site NÃO depende da Anota AI em tempo de execução: este script apenas
 * gera arquivos estáticos, que podem ser revisados e editados à mão depois.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLUG = 'temakeriacom-hortolandia';
const SOURCE_URL = `https://pedido.anota.ai/loja/${SLUG}`;

/** Correções de texto pedidas pelo cliente (aplicadas aos nomes dos grupos de adicionais). */
const NAME_FIXES = { 'Para viagens': 'Para viagem' };

/** Categorias informativas da plataforma que não são produtos. */
const INFO_CATEGORIES = ['sobre nos', 'atencao'];

const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
const clean = (s) => String(s ?? '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
const slugify = (s) =>
  norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';
const cents = (v) => Math.round(Number(v || 0) * 100);
const brl = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

async function load() {
  const file = process.argv[2];
  if (file) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const headers = { Origin: 'https://pedido.anota.ai', Referer: 'https://pedido.anota.ai/' };
  const tokenRes = await fetch(`https://api.anota.ai/noauth/access//get-token/${SLUG}`, { headers });
  if (!tokenRes.ok) throw new Error(`Falha ao obter token público (${tokenRes.status})`);
  const { token } = await tokenRes.json();
  const res = await fetch('https://api.anota.ai/clientauth/nm-category/menu-merchant?displaySources=DIGITAL_MENU', {
    headers: { ...headers, Authorization: token },
  });
  if (!res.ok) throw new Error(`Falha ao baixar cardápio (${res.status})`);
  return res.json();
}

function uniqueId(base, used) {
  let id = base;
  let n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

const raw = await load();
const menu = raw.data?.menu ?? raw.menu;
if (!menu?.menu) throw new Error('Formato de cardápio não reconhecido.');
const capturedAt = new Date().toISOString();

// ---------- Grupos de adicionais ----------
const auxById = new Map(Object.values(menu.menu_aux ?? {}).map((g) => [g.category_id, g]));
const groupIds = new Map(); // id na origem → id local
const usedGroupIds = new Set();
const groups = [];
function ensureGroup(sourceId) {
  if (groupIds.has(sourceId)) return groupIds.get(sourceId);
  const g = auxById.get(sourceId);
  if (!g) return null;
  const id = uniqueId(`${slugify(g.title)}-${sourceId.slice(-4)}`, usedGroupIds);
  groupIds.set(sourceId, id);
  const usedOpt = new Set();
  groups.push({
    id,
    name: NAME_FIXES[clean(g.title)] ?? clean(g.title),
    options: g.itens.map((o) => ({
      id: uniqueId(slugify(o.title), usedOpt),
      name: clean(o.title),
      ...(o.description ? { description: clean(o.description) } : {}),
      priceInCents: cents(o.price),
      available: !o.out && !(o.out_of_stock_units?.length),
      maxQuantity: Math.max(1, Number(o.max) || 1),
    })),
  });
  return id;
}

// ---------- Categorias e produtos ----------
const categories = [];
const products = [];
const bySignature = new Map();
const usedCatIds = new Set();
const usedProductIds = new Set();
const excluded = [];
const warnings = [];

const sortedCats = [...menu.menu].sort((a, b) => a.order - b.order);
for (const c of sortedCats) {
  if (INFO_CATEGORIES.includes(norm(c.title).replace(/[^a-z ]/g, '').trim())) {
    excluded.push({ name: clean(c.title), reason: 'categoria informativa (não contém produtos)' });
    continue;
  }
  const catId = uniqueId(slugify(c.title), usedCatIds);
  categories.push({ id: catId, name: clean(c.title), order: categories.length + 1 });

  c.itens.forEach((it, index) => {
    const steps = (it.next_steps ?? []).map((s) => ({ groupId: ensureGroup(s.category), min: s.min, max: s.max }));
    if (steps.some((s) => !s.groupId)) warnings.push(`"${it.title}": grupo de adicionais não encontrado na origem.`);
    const addOns = steps.filter((s) => s.groupId);
    const signature = [it.item_id, it.price, it.title, it.description, JSON.stringify(addOns)].join('|');
    const existing = bySignature.get(signature);
    if (existing) {
      existing.categoryIds.push(catId);
      return;
    }

    let priceInCents = cents(it.price);
    let pricedByOptions = false;
    if (priceInCents === 0) {
      const required = addOns.filter((s) => s.min > 0).map((s) => groups.find((g) => g.id === s.groupId));
      if (required.length && required.every((g) => g.options.every((o) => o.priceInCents > 0))) {
        pricedByOptions = true;
      } else {
        priceInCents = null;
        warnings.push(`"${clean(it.title)}" (${clean(c.title)}): preço R$ 0,00 na origem — mantido fora do cardápio público.`);
      }
    }

    const product = {
      id: uniqueId(slugify(it.title), usedProductIds),
      name: clean(it.title),
      description: clean(it.description),
      categoryIds: [catId],
      priceInCents,
      ...(pricedByOptions ? { pricedByOptions: true } : {}),
      image: '',
      imageAlt: clean(it.title),
      ...(it.image ? { sourceImage: it.image } : {}),
      available: !it.out && !(it.out_of_stock_units?.length),
      addOns,
      allowNotes: true,
      order: index + 1,
      sourceId: it.item_id,
    };
    bySignature.set(signature, product);
    products.push(product);
  });
}

// Mesmo item com dados diferentes em categorias distintas → avisa para revisão.
const byName = new Map();
for (const p of products) {
  const k = norm(p.name);
  if (!byName.has(k)) byName.set(k, []);
  byName.get(k).push(p);
}
for (const [, list] of byName) {
  const prices = new Set(list.map((p) => p.priceInCents));
  if (list.length > 1 && prices.size > 1) {
    warnings.push(
      `"${list[0].name}" aparece com preços diferentes: ${list.map((p) => `${brl(p.priceInCents ?? 0)} em ${p.categoryIds.join(', ')}`).join(' / ')}.`,
    );
  }
}

// ---------- Escrita dos arquivos ----------
const header = (what) => `/**
 * ${what}
 *
 * Gerado por scripts/import-anota.mjs a partir do cardápio público:
 * ${SOURCE_URL}
 * Capturado em: ${capturedAt} (última atualização na origem: ${menu.updated_at ?? 'desconhecida'})
 *
 * Pode ser editado à mão. Preços em CENTAVOS (ex.: 4490 = R$ 44,90).
 * Se rodar o importador de novo, este arquivo será sobrescrito.
 */
`;
const write = (rel, content) => {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
  console.log('✔', rel);
};

write(
  'src/data/categories.ts',
  `${header('Categorias do cardápio.')}import type { Category } from '../types';

export const categories: Category[] = ${JSON.stringify(categories, null, 2)};
`,
);
write(
  'src/data/addons.ts',
  `${header('Grupos de adicionais/complementos. Cada produto define min/max por grupo em `addOns`.')}import type { AddOnGroup } from '../types';

export const addOnGroups: AddOnGroup[] = ${JSON.stringify(groups, null, 2)};
`,
);
write(
  'src/data/products.ts',
  `${header('Produtos do cardápio.')}import type { Product } from '../types';

export const products: Product[] = ${JSON.stringify(products, null, 2)};
`,
);

// Relatório de conferência
const groupName = Object.fromEntries(groups.map((g) => [g.id, g.name]));
let md = `# Conferência do cardápio importado

- Fonte: ${SOURCE_URL}
- Capturado em: ${capturedAt}
- Última atualização informada pela origem: ${menu.updated_at ?? 'desconhecida'}
- Categorias: ${categories.length} · Produtos únicos: ${products.length} · Grupos de adicionais: ${groups.length}

> Compare esta lista com o cardápio de referência antes de publicar. As fotos listadas
> pertencem à conta do restaurante na Anota AI e **não** são exibidas no site até que
> o uso seja autorizado (veja o README, seção "Imagens").

## Avisos para revisão

${warnings.length ? warnings.map((w) => `- ${w}`).join('\n') : '- Nenhum aviso.'}

## Itens não importados

${excluded.map((e) => `- ${e.name}: ${e.reason}`).join('\n') || '- Nenhum.'}

## Produtos por categoria
`;
for (const c of categories) {
  md += `\n### ${c.name}\n\n| Produto | Preço | Disponível | Adicionais | Foto de referência |\n|---|---|---|---|---|\n`;
  for (const p of products.filter((p) => p.categoryIds.includes(c.id))) {
    const price = p.priceInCents === null ? 'PENDENTE' : p.pricedByOptions ? 'conforme opção' : brl(p.priceInCents);
    const adds = p.addOns.map((a) => `${groupName[a.groupId]} (${a.min}–${a.max})`).join('; ') || '—';
    md += `| ${p.name.replace(/\|/g, '/')} | ${price} | ${p.available ? 'sim' : 'não'} | ${adds.replace(/\|/g, '/')} | ${p.sourceImage ? `[ver](${p.sourceImage})` : 'sem foto'} |\n`;
  }
}
md += `\n## Grupos de adicionais\n`;
for (const g of groups) {
  md += `\n**${g.name}** (\`${g.id}\`)\n\n${g.options.map((o) => `- ${o.name}${o.priceInCents ? ` — +${brl(o.priceInCents)}` : ''}${o.available ? '' : ' (indisponível)'}${o.maxQuantity > 1 ? ` · até ${o.maxQuantity}x` : ''}`).join('\n')}\n`;
}
write('docs/CONFERENCIA-CARDAPIO.md', md);

console.log(`\n${categories.length} categorias, ${products.length} produtos, ${groups.length} grupos.`);
if (warnings.length) console.log(`\nAvisos:\n- ${warnings.join('\n- ')}`);
