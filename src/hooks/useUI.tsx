import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

/** Estado de interface compartilhado: produto aberto, sacola aberta e avisos. */
export type CartStep = 'cart' | 'checkout' | 'opened';

export interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface UIApi {
  productId: string | null;
  openProduct: (id: string) => void;
  closeProduct: () => void;
  cartOpen: boolean;
  cartStep: CartStep;
  openCart: (step?: CartStep) => void;
  closeCart: () => void;
  setCartStep: (s: CartStep) => void;
  toast: Toast | null;
  notify: (message: string, tone?: Toast['tone']) => void;
  /** Incrementa a cada item adicionado (para animar o ícone da sacola). */
  addPulse: number;
  pulse: () => void;
}

const UIContext = createContext<UIApi | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [productId, setProductId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartStep, setCartStep] = useState<CartStep>('cart');
  const [toast, setToast] = useState<Toast | null>(null);
  const [addPulse, setAddPulse] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message, tone });
    timer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const value = useMemo<UIApi>(
    () => ({
      productId,
      openProduct: setProductId,
      closeProduct: () => setProductId(null),
      cartOpen,
      cartStep,
      openCart: (step = 'cart') => {
        setCartStep(step);
        setCartOpen(true);
      },
      closeCart: () => setCartOpen(false),
      setCartStep,
      toast,
      notify,
      addPulse,
      pulse: () => setAddPulse((n) => n + 1),
    }),
    [productId, cartOpen, cartStep, toast, notify, addPulse],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI(): UIApi {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI deve ser usado dentro de <UIProvider>');
  return ctx;
}
