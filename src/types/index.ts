/**
 * Tipos centrais do site. Todos os valores monetários são inteiros em centavos.
 */

export interface Category {
  id: string;
  name: string;
  /** Ordem de exibição (menor primeiro). */
  order: number;
  /** Texto curto opcional exibido abaixo do título da categoria. */
  description?: string;
}

/** Uma opção dentro de um grupo de adicionais (ex.: "Colocar shoyu"). */
export interface AddOnOption {
  id: string;
  name: string;
  description?: string;
  /** Acréscimo por unidade da opção, em centavos (0 = sem custo). */
  priceInCents: number;
  available: boolean;
  /** Quantas vezes a mesma opção pode ser escolhida. */
  maxQuantity: number;
}

/** Grupo de adicionais reutilizável entre produtos. */
export interface AddOnGroup {
  id: string;
  name: string;
  options: AddOnOption[];
}

/** Vínculo de um grupo a um produto, com regras específicas daquele produto. */
export interface ProductAddOnRule {
  groupId: string;
  /** Quantidade mínima de escolhas (0 = opcional). */
  min: number;
  /** Quantidade máxima de escolhas somadas no grupo. */
  max: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  /** Um produto pode aparecer em mais de uma categoria. */
  categoryIds: string[];
  /**
   * Preço base em centavos.
   * - `null`: preço não confirmado → o produto NÃO aparece no cardápio público.
   * - `0` com `pricedByOptions: true`: o valor vem das opções obrigatórias.
   */
  priceInCents: number | null;
  pricedByOptions?: boolean;
  /** Caminho de uma imagem autorizada em /public (ex.: "images/products/temaki.webp"). */
  image?: string;
  imageAlt?: string;
  /**
   * URL da foto usada no cardápio de referência (Anota AI). Só é exibida se
   * `siteConfig.images.useSourceImages` for `true`, após autorização.
   */
  sourceImage?: string;
  /** `false` mostra o item como indisponível; `undefined` não é aceito. */
  available: boolean;
  addOns: ProductAddOnRule[];
  /** Permite ao cliente escrever observações para este item. */
  allowNotes: boolean;
  order: number;
  /** Identificador do item na plataforma de origem (para conferência). */
  sourceId?: string;
}

/** Seleção de uma opção: quantidade por id de opção, agrupada por grupo. */
export type AddOnSelection = Record<string, Record<string, number>>;

/** Item salvo na sacola. Preços NÃO são salvos: sempre são recalculados do catálogo. */
export interface CartItem {
  /** Chave única: produto + escolhas + observação. */
  key: string;
  productId: string;
  quantity: number;
  selections: AddOnSelection;
  notes: string;
}

export type FulfillmentMode = 'delivery' | 'pickup';

export interface PaymentMethod {
  id: string;
  label: string;
  /** Pergunta "troco para quanto?" quando selecionado. */
  asksChange?: boolean;
}

export interface WeeklyHours {
  /** 0 = domingo … 6 = sábado */
  day: number;
  intervals: { start: string; end: string }[];
}

export interface RestaurantInfo {
  name: string;
  city: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    postalCode: string;
    /** Latitude/longitude confirmadas (apenas se vierem da fonte oficial). */
    coordinates?: { lat: number; lng: number };
  } | null;
  /** Telefones para exibição, somente dígitos com DDD. */
  phones: string[];
  hours: WeeklyHours[];
  social: { label: string; url: string }[];
  fulfillment: {
    delivery: boolean;
    pickup: boolean;
    /** Taxa fixa em centavos. `null` = taxa precisa ser confirmada pelo restaurante. */
    deliveryFeeInCents: number | null;
    deliveryFeeNote?: string;
    minimumOrderInCents: number | null;
  };
  paymentMethods: PaymentMethod[];
  /** Texto institucional oficial (fornecido pelo estabelecimento). */
  about?: { title: string; paragraphs: string[]; source: string };
}

export interface CheckoutData {
  name: string;
  mode: FulfillmentMode | '';
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  paymentMethodId: string;
  changeFor: string;
  notes: string;
}

/** Linha de pedido já validada e precificada. */
export interface PricedLine {
  item: CartItem;
  product: Product;
  unitPriceInCents: number;
  totalInCents: number;
  addOnLines: { groupName: string; optionName: string; quantity: number; unitPriceInCents: number }[];
}

export type CartIssue =
  | { type: 'missing-product'; key: string }
  | { type: 'unavailable'; key: string; name: string }
  | { type: 'invalid-price'; key: string; name: string }
  | { type: 'invalid-selection'; key: string; name: string; message: string };
