import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AddOnSelection, CartItem } from '../types';
import { catalog } from '../data/catalog';
import { MAX_ITEM_QUANTITY, cartItemKey, normalizeSelections, priceCart } from '../utils/pricing';
import { LIMITS, sanitizeText } from '../utils/validation';

/**
 * Sacola: estado centralizado + persistência local.
 * Somente ids, quantidades, escolhas e observações dos itens são salvos no
 * navegador — nenhum dado pessoal e nenhum preço (sempre recalculados).
 */
const STORAGE_KEY = 'temakeria.cart.v1';

type Action =
  | { type: 'add'; productId: string; quantity: number; selections: AddOnSelection; notes: string }
  | { type: 'setQty'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' };

function reducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case 'add': {
      const notes = sanitizeText(action.notes, LIMITS.itemNotes);
      const selections = normalizeSelections(action.selections);
      const key = cartItemKey(action.productId, selections, notes);
      const existing = state.find((i) => i.key === key);
      if (existing) {
        return state.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(MAX_ITEM_QUANTITY, i.quantity + action.quantity) } : i,
        );
      }
      return [...state, { key, productId: action.productId, quantity: Math.min(MAX_ITEM_QUANTITY, action.quantity), selections, notes }];
    }
    case 'setQty':
      if (action.quantity <= 0) return state.filter((i) => i.key !== action.key);
      return state.map((i) => (i.key === action.key ? { ...i, quantity: Math.min(MAX_ITEM_QUANTITY, action.quantity) } : i));
    case 'remove':
      return state.filter((i) => i.key !== action.key);
    case 'clear':
      return [];
  }
}

function isCartItem(v: unknown): v is CartItem {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.key === 'string' &&
    typeof o.productId === 'string' &&
    typeof o.quantity === 'number' &&
    o.quantity > 0 &&
    typeof o.notes === 'string' &&
    !!o.selections &&
    typeof o.selections === 'object'
  );
}

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCartItem).slice(0, 100) : [];
  } catch {
    return [];
  }
}

function useCartState() {
  const [items, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      if (items.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* armazenamento indisponível (modo privado): a sacola segue só na memória */
    }
  }, [items]);

  // A sacola recuperada é sempre revalidada contra o catálogo atual.
  const priced = useMemo(() => priceCart(items, catalog.productById, catalog.groupById), [items]);

  const add = useCallback(
    (productId: string, quantity: number, selections: AddOnSelection, notes: string) =>
      dispatch({ type: 'add', productId, quantity, selections, notes }),
    [],
  );
  const setQty = useCallback((key: string, quantity: number) => dispatch({ type: 'setQty', key, quantity }), []);
  const remove = useCallback((key: string) => dispatch({ type: 'remove', key }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  return { items, ...priced, add, setQty, remove, clear };
}

export type CartApi = ReturnType<typeof useCartState>;
const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const value = useCartState();
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de <CartProvider>');
  return ctx;
}
