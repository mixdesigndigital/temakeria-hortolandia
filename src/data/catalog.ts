import type { AddOnGroup, Category, Product } from '../types';
import { siteConfig } from '../config/site';
import { categories } from './categories';
import { products } from './products';
import { addOnGroups } from './addons';

/**
 * Catálogo pronto para consulta. Reúne categorias, produtos e adicionais e
 * aplica as regras de publicação (preço confirmado, disponibilidade).
 */
export interface Catalog {
  categories: Category[];
  /** Produtos exibidos no cardápio público. */
  products: Product[];
  /** Todos os produtos cadastrados (usado para revalidar a sacola salva). */
  productById: Map<string, Product>;
  groupById: Map<string, AddOnGroup>;
}

/** Um produto só vai para o cardápio público com preço confirmado. */
export function isPublishable(p: Product, showUnavailable: boolean): boolean {
  const priced = p.pricedByOptions ? p.priceInCents === 0 : typeof p.priceInCents === 'number' && p.priceInCents > 0;
  return priced && (showUnavailable || p.available === true);
}

export function buildCatalog(
  cats: Category[],
  prods: Product[],
  groups: AddOnGroup[],
  showUnavailable = false,
): Catalog {
  const publicProducts = prods
    .filter((p) => isPublishable(p, showUnavailable))
    .sort((a, b) => a.order - b.order);
  const used = new Set(publicProducts.flatMap((p) => p.categoryIds));
  return {
    categories: cats.filter((c) => used.has(c.id)).sort((a, b) => a.order - b.order),
    products: publicProducts,
    productById: new Map(prods.map((p) => [p.id, p])),
    groupById: new Map(groups.map((g) => [g.id, g])),
  };
}

export const catalog = buildCatalog(categories, products, addOnGroups, siteConfig.menu.showUnavailableProducts);

/** Imagem exibível do produto, respeitando a autorização das fotos da origem. */
export function productImage(p: Product): string | undefined {
  if (p.image) return p.image;
  if (siteConfig.images.useSourceImages && p.sourceImage) return p.sourceImage;
  return undefined;
}
