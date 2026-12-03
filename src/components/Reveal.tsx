import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useMotionPrefs } from '../hooks/useMotionPrefs';

interface Props {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'header';
}

/** Revela o conteúdo ao entrar na tela (uma única vez). */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: Props) {
  const { reduce } = useMotionPrefs();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ delay, duration: reduce ? 0.3 : 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  );
}
