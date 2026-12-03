import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site';

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Aparelho com poucos recursos ou economia de dados ativada. */
function isLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const n = navigator as Navigator & NavigatorHints;
  return (
    (n.hardwareConcurrency !== undefined && n.hardwareConcurrency <= 2) ||
    (n.deviceMemory !== undefined && n.deviceMemory <= 2) ||
    n.connection?.saveData === true
  );
}

/**
 * - `reduce`: usuário pediu menos movimento → só transições de opacidade.
 * - `rich`: efeitos contínuos (parallax por ponteiro) liberados.
 */
export function useMotionPrefs() {
  const systemReduce = useReducedMotion() ?? false;
  const reduce = siteConfig.motion.respectReducedMotion && systemReduce;
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 900px)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const lowPower = isLowPowerDevice();
  return { reduce, rich: !reduce && !lowPower && finePointer, lowPower };
}
