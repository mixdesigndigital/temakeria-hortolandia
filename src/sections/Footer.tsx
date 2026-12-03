import { siteConfig } from '../config/site';
import { restaurant } from '../data/restaurant';
import { NAV } from '../components/Header';
import { Wordmark } from '../components/Wordmark';
import { Seal } from '../components/art/Ornaments';
import { formatPhone, groupHours } from '../utils/format';
import { scrollToHash } from '../utils/scroll';

export function Footer() {
  const { address, phones, social, hours } = restaurant;
  const rows = groupHours(hours);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Wordmark size="lg" />
            <p className="site-footer__tag">O sabor do Japão, enrolado à mão.</p>
          </div>

          <nav aria-label="Rodapé" className="site-footer__col">
            <h2 className="site-footer__heading">Navegação</h2>
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHash(n.href);
                    }}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {(address || phones.length > 0 || social.length > 0) && (
            <div className="site-footer__col">
              <h2 className="site-footer__heading">Contato</h2>
              <ul>
                {address && (
                  <li>
                    {address.street}, {address.number} — {address.neighborhood}, {address.city}/{address.state}
                  </li>
                )}
                {phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+55${p}`}>{formatPhone(p)}</a>
                  </li>
                ))}
                {social.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {rows.length > 0 && (
            <div className="site-footer__col">
              <h2 className="site-footer__heading">Horários</h2>
              <ul>
                {rows.map((r) => (
                  <li key={r.label}>
                    <span className="site-footer__day">{r.label}</span> {r.value}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="site-footer__bottom">
          <p>
            © {year} {siteConfig.businessFullName}. Os pedidos feitos pelo site são enviados pelo WhatsApp e confirmados pelo restaurante.
          </p>
          {siteConfig.credits.show &&
            (siteConfig.credits.url ? (
              <a className="site-footer__credit" href={siteConfig.credits.url} target="_blank" rel="noopener noreferrer">
                {siteConfig.credits.label}
              </a>
            ) : (
              <p className="site-footer__credit">{siteConfig.credits.label}</p>
            ))}
          <Seal />
        </div>
      </div>
      <svg className="site-footer__fuji" viewBox="0 0 400 120" aria-hidden="true" focusable="false">
        <path d="M0 120 L150 22 Q 170 10 190 14 Q 205 8 222 18 L 400 120 Z" fill="currentColor" />
        <path d="M150 22 Q 170 10 190 14 Q 205 8 222 18 L 238 30 L 220 26 L 206 36 L 190 24 L 174 34 L 162 28 L 140 30 Z" fill="#2a2a2a" />
      </svg>
    </footer>
  );
}
