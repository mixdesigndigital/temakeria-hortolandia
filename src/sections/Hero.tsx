import { motion, useScroll, useSpring, useTransform, type Variants } from 'motion/react';
import { useEffect, useRef } from 'react';
import { siteConfig } from '../config/site';
import { restaurant } from '../data/restaurant';
import { heroPieces } from '../data/heroPieces';
import { useCart } from '../hooks/useCart';
import { useMotionPrefs } from '../hooks/useMotionPrefs';
import { useUI } from '../hooks/useUI';
import { Seal } from '../components/art/Ornaments';
import { formatBRL } from '../utils/currency';
import { scrollToHash } from '../utils/scroll';

const ease = [0.16, 1, 0.3, 1] as const;

const { width: W, height: H } = heroPieces;
/** Posição/tamanho de uma peça em % do quadro da imagem original. */
const pieceBox = (p: { left: number; top: number; width: number; height: number }) => ({
  left: `${(p.left / W) * 100}%`,
  top: `${(p.top / H) * 100}%`,
  width: `${(p.width / W) * 100}%`,
  height: `${(p.height / H) * 100}%`,
});
/** Atraso (s) e giro inicial de cada peça na queda — ordem embaralhada para parecer natural. */
const FALL = [
  { d: 0.0, r: -18 }, { d: 0.32, r: 14 }, { d: 0.14, r: -10 }, { d: 0.46, r: 22 }, { d: 0.24, r: -24 },
  { d: 0.6, r: 12 }, { d: 0.08, r: 16 }, { d: 0.52, r: -14 }, { d: 0.36, r: 20 }, { d: 0.72, r: -8 },
  { d: 0.18, r: 10 }, { d: 0.66, r: -20 }, { d: 0.4, r: 18 }, { d: 0.82, r: -12 },
];

export function Hero() {
  const { reduce, rich } = useMotionPrefs();
  const { itemCount } = useCart();
  const { openCart } = useUI();
  const ref = useRef<HTMLElement>(null);

  // Parallax: a imagem desce mais devagar que o texto…
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scrollY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 90]);
  // …e acompanha o mouse de leve (só computador).
  const px = useSpring(0, { stiffness: 50, damping: 16 });
  const py = useSpring(0, { stiffness: 50, damping: 16 });
  const artX = useTransform(px, (v) => v * 16);
  const artY = useTransform([scrollY, py], ([s, p]) => (s as number) + (p as number) * 12);
  useEffect(() => {
    const el = ref.current;
    if (!rich || !el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      py.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const onLeave = () => {
      px.set(0);
      py.set(0);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [rich, px, py]);
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -50]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.15]);

  const line: Variants = reduce
    ? { hidden: { opacity: 0 }, show: (i: number) => ({ opacity: 1, transition: { delay: 0.1 + i * 0.08, duration: 0.4 } }) }
    : { hidden: { y: '110%' }, show: (i: number) => ({ y: '0%', transition: { delay: 0.35 + i * 0.12, duration: 1, ease } }) };
  const fadeUp = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: delay * 0.4, duration: 0.4 } }
      : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.8, ease } };

  const min = restaurant.fulfillment.minimumOrderInCents;
  const modes = [restaurant.fulfillment.delivery && 'Entrega', restaurant.fulfillment.pickup && 'Retirada'].filter(Boolean).join(' e ');
  return (
    <section id="inicio" ref={ref} className="hero" aria-labelledby="hero-title">
      {/* Imagem no canto: aparece com fade, flutua devagar (CSS) e segue o mouse. */}
      <motion.div
        className="hero__art"
        aria-hidden="true"
        style={{ x: artX, y: artY }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      >
        <div className="hero__pieces" style={{ aspectRatio: `${W} / ${H}` }}>
          {/* Cada peça cai do alto e pousa no seu lugar, uma depois da outra. */}
          {heroPieces.pieces.map((p, i) => (
            <motion.div
              key={p.src}
              className="hero__piece"
              style={pieceBox(p)}
              initial={{ y: '-110vh', rotate: FALL[i % FALL.length]!.r, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              transition={{
                delay: 0.2 + FALL[i % FALL.length]!.d,
                y: { type: 'spring', stiffness: 170, damping: 15, mass: 0.9, delay: 0.2 + FALL[i % FALL.length]!.d },
                rotate: { type: 'spring', stiffness: 120, damping: 12, delay: 0.2 + FALL[i % FALL.length]!.d },
                opacity: { duration: 0.2, delay: 0.2 + FALL[i % FALL.length]!.d },
              }}
            >
              {/* depois de pousar, cada peça flutua no seu próprio ritmo */}
              <img
                src={p.src}
                alt=""
                width={p.width}
                height={p.height}
                draggable={false}
                style={{ animationDelay: `${(i * 0.37) % 2.6}s`, animationDuration: `${5.5 + (i % 4) * 0.8}s` }}
              />
            </motion.div>
          ))}
          {/* farelos e gergelim aparecem depois que tudo pousou */}
          <motion.img
            className="hero__piece hero__specks"
            src={heroPieces.specks.src}
            alt=""
            style={pieceBox(heroPieces.specks)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1, duration: 1.2 }}
          />
        </div>
      </motion.div>

      <div className="hero__side" aria-hidden="true">
        <span className="hero__kanji" lang="ja">
          手巻寿司
        </span>
        <Seal />
      </div>

      <div className="hero__inner container">
        <motion.div className="hero__copy" style={{ y: textY, opacity: fade }}>
          <motion.p className="eyebrow" {...fadeUp(0.2)}>
            {restaurant.city}
            {restaurant.address ? ` · ${restaurant.address.state}` : ''}
          </motion.p>

          <h1 id="hero-title" className="hero__title">
            <span className="sr-only">{siteConfig.businessFullName} — </span>
            {['O sabor do Japão.', 'Enrolado à mão.'].map((t, i) => (
              <span className="hero__line" key={t}>
                <motion.span className="hero__line-inner" variants={line} initial="hidden" animate="show" custom={i}>
                  {t}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p className="hero__lead" {...fadeUp(0.7)}>
            Temakis, combinados, hot rolls, pokes, yakissobas e muito mais. Monte sua sacola no cardápio da{' '}
            {siteConfig.businessName} e envie o pedido pelo WhatsApp.
          </motion.p>

          <motion.div className="hero__actions" {...fadeUp(0.85)}>
            <a
              href="#cardapio"
              className="btn btn--primary"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash('#cardapio');
              }}
            >
              Ver cardápio
            </a>
            <button type="button" className="text-link" onClick={() => (itemCount > 0 ? openCart() : scrollToHash('#cardapio'))}>
              Fazer pedido
            </button>
          </motion.div>

          {(modes || min) && (
            <motion.ul className="hero__meta" {...fadeUp(1)} aria-label="Informações do pedido">
              {modes && <li>{modes}</li>}
              {min ? <li>Pedido mínimo {formatBRL(min)}</li> : null}
              <li>Finalização pelo WhatsApp</li>
            </motion.ul>
          )}
        </motion.div>

      </div>

    </section>
  );
}
