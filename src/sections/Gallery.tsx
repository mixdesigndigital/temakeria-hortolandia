import { useRef } from 'react';
import { photos } from '../data/media';
import { Photo } from '../components/Photo';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function Gallery() {
  const ref = useRef<HTMLElement>(null);
  useScrollReveal(ref, []);

  return (
    <section ref={ref} className="gallery section--light" aria-labelledby="gallery-title">
      <div className="container">
        <h2 id="gallery-title" className="eyebrow eyebrow--red gallery__title">
          Galeria <span className="gallery__note">· imagens ilustrativas</span>
        </h2>
        <ul className="gallery__list">
          {photos.gallery.map((p) => (
            <li key={p.src} data-reveal>
              <Photo photo={p} sizes="(min-width: 900px) 20vw, 60vw" widths={[400, 700]} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
