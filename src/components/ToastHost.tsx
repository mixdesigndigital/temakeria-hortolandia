import { AnimatePresence, motion } from 'motion/react';
import { useUI } from '../hooks/useUI';
import { CheckIcon, InfoIcon } from './Icons';

/** Avisos discretos. A região "status" é anunciada por leitores de tela. */
export function ToastHost() {
  const { toast, openCart, cartOpen } = useUI();
  return (
    <div className="toast-host" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && !cartOpen && (
          <motion.div
            key={toast.id}
            className={`toast toast--${toast.tone}`}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {toast.tone === 'success' ? <CheckIcon width={18} height={18} /> : <InfoIcon width={18} height={18} />}
            <span>{toast.message}</span>
            {toast.tone === 'success' && (
              <button type="button" className="toast__action" onClick={() => openCart()}>
                Ver sacola
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
