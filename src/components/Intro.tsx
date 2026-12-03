import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site';

export const INTRO_LOGO = 'images/brand/logo-temakeria-1100.webp';

/**
 * Tela de entrada: fundo preto com a logo grande, que aparece, segura um
 * instante e some devagar. Clique, toque ou tecla pulam a entrada.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('is-intro');
    // Se a logo demorar a carregar, a animação começa mesmo assim.
    const fallback = window.setTimeout(() => setReady(true), 1200);
    const skip = () => onDone();
    window.addEventListener('keydown', skip);
    window.addEventListener('wheel', skip, { passive: true });
    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
      document.documentElement.classList.remove('is-intro');
    };
  }, [onDone]);

  return (
    <motion.div
      className="intro"
      aria-hidden="true"
      onClick={onDone}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.7, ease: 'easeInOut' } }}
    >
      <motion.img
        className="intro__logo"
        src={INTRO_LOGO}
        alt={siteConfig.businessName}
        width={1107}
        height={746}
        onLoad={() => setReady(true)}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={ready ? { opacity: [0, 1, 1, 0], scale: [0.9, 1, 1.02, 1.08] } : undefined}
        // entra (0,6 s) → segura → some devagar (≈1,2 s)
        transition={{ duration: 2.8, times: [0, 0.22, 0.55, 1], ease: 'easeInOut' }}
        onAnimationComplete={() => ready && onDone()}
      />
    </motion.div>
  );
}
