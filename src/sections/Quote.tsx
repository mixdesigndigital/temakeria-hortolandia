import { restaurant } from '../data/restaurant';
import { photos } from '../data/media';
import { catalog } from '../data/catalog';
import { Photo } from '../components/Photo';
import { Reveal } from '../components/Reveal';

/** Citação com o texto institucional publicado pelo próprio restaurante (não é depoimento de cliente). */
export function Quote() {
  const about = restaurant.about;
  if (!about) return null;
  // A última frase do texto vira a citação principal.
  const lead = about.paragraphs[about.paragraphs.length - 1];
  const rest = about.paragraphs.slice(0, -1);

  return (
    <section className="quote section--light" aria-labelledby="quote-title">
      <div className="quote__body container">
        <Reveal className="quote__copy">
          <h2 id="quote-title" className="sr-only">
            {about.title}
          </h2>
          <span className="quote__mark" aria-hidden="true">
            “
          </span>
          <blockquote>
            <p className="quote__lead">{lead}</p>
            {rest.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </blockquote>
          <p className="quote__cite">— {about.title}, Temakeria.com</p>
          <dl className="quote__facts">
            <div>
              <dt>opções no cardápio</dt>
              <dd>{catalog.products.length}</dd>
            </div>
            <div>
              <dt>categorias</dt>
              <dd>{catalog.categories.length}</dd>
            </div>
          </dl>
        </Reveal>
      </div>
      <div className="quote__media">
        <Photo photo={photos.plateDark} sizes="(min-width: 900px) 38vw, 100vw" />
      </div>
    </section>
  );
}
