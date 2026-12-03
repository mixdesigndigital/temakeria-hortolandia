import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { photos } from '../data/media';
import { useMotionPrefs } from '../hooks/useMotionPrefs';
import { Photo } from '../components/Photo';
import { Reveal } from '../components/Reveal';
import { Seal } from '../components/art/Ornaments';
import { goToCategory } from '../utils/scroll';

/** Tempo de cada foto na tela (ms). */
const SLIDE_MS = 2000;

/** Faixa escura "A arte do temaki". O texto descreve o prato, não a história da casa. */
export function Craft() {
  const ref = useRef<HTMLElement>(null);
  const { reduce } = useMotionPrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%']);

  // Troca de foto a cada 2 s, só enquanto a seção está visível (começa sempre pelo temaki).
  const inView = useInView(ref, { amount: 0.4 });
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (!inView) {
      setSlide(0);
      return;
    }
    const id = window.setInterval(() => setSlide((s) => (s + 1) % photos.craftSlides.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [inView]);

  return (
    <section ref={ref} className="craft" aria-labelledby="craft-title">
      <div className="craft__copy">
        <Reveal>
          <p className="eyebrow eyebrow--red">A arte do</p>
          <h2 id="craft-title" className="title-serif title-serif--light">
            Temaki
          </h2>
          <p className="craft__text">
            Temaki quer dizer “enrolado à mão”. A alga envolve o arroz e o recheio em forma de cone, para ser comido com as mãos,
            ainda crocante.
          </p>
          <button type="button" className="text-link text-link--light" onClick={() => goToCategory('temakis-220-gr')}>
            Ver temakis
          </button>
        </Reveal>
      </div>
      <div className="craft__media">
        <motion.div className="craft__media-inner" style={{ y }}>
          {/* As fotos ficam empilhadas e se alternam com fade (todas já carregadas). */}
          {photos.craftSlides.map((p, i) => (
            <motion.div
              key={p.src}
              className="craft__slide"
              aria-hidden={i !== slide}
              initial={false}
              animate={i === slide ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.94, x: -24 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <Photo photo={p} sizes="(min-width: 900px) 45vw, 100vw" />
            </motion.div>
          ))}
        </motion.div>
      </div>
      <div className="craft__side" aria-hidden="true">
        <span className="craft__kana" lang="ja">
          てまき
        </span>
        <Seal />
      </div>
    </section>
  );
}
