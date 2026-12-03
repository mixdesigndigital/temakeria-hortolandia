import { AnimatePresence, MotionConfig } from 'motion/react';
import { useCallback, useState } from 'react';
import { siteConfig } from './config/site';
import { Intro } from './components/Intro';
import { ScrollProgress } from './components/ScrollProgress';
import { useInteractions } from './hooks/useInteractions';
import { CartProvider } from './hooks/useCart';
import { UIProvider } from './hooks/useUI';
import { Header } from './components/Header';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CartBar } from './components/CartBar';
import { ToastHost } from './components/ToastHost';
import { GlyphSprite } from './components/art/CategoryGlyph';
import { Hero } from './sections/Hero';
import { Highlights } from './sections/Highlights';
import { Offers } from './sections/Offers';
import { Craft } from './sections/Craft';
import { Menu } from './sections/Menu';
import { Quote } from './sections/Quote';
import { Info } from './sections/Info';
import { Gallery } from './sections/Gallery';
import { Footer } from './sections/Footer';

export default function App() {
  const [introDone, setIntroDone] = useState(!siteConfig.intro.enabled);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  useInteractions();

  return (
    // Ver siteConfig.motion: com respectReducedMotion, a preferência do sistema desliga transformações.
    <MotionConfig reducedMotion={siteConfig.motion.respectReducedMotion ? 'user' : 'never'}>
      <CartProvider>
        <UIProvider>
          <GlyphSprite />
          <a className="skip-link" href="#cardapio">
            Pular para o cardápio
          </a>
          <ScrollProgress />
          <Header />
          <main id="conteudo">
            {/* A abertura só monta depois da entrada, para suas animações começarem nesse momento. */}
            {introDone ? <Hero /> : <section className="hero" aria-hidden="true" />}
            <Offers />
            <Highlights />
            <Craft />
            <Menu />
            <Quote />
            <Info />
            <Gallery />
          </main>
          <Footer />
          <CartBar />
          <ProductModal />
          <CartDrawer />
          <ToastHost />
          <AnimatePresence>{!introDone && <Intro key="intro" onDone={finishIntro} />}</AnimatePresence>
        </UIProvider>
      </CartProvider>
    </MotionConfig>
  );
}
