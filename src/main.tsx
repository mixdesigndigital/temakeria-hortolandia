import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource-variable/manrope';
import './styles/base.css';
import './styles/layout.css';
import './styles/menu.css';
import './styles/overlays.css';
import './styles/effects.css';
import './styles/oriental.css';
import './styles/visual.css';
import App from './App';
import { restaurant } from './data/restaurant';
import { siteConfig } from './config/site';

/**
 * Dados estruturados do estabelecimento (schema.org), gerados apenas com os
 * campos cadastrados em src/data/restaurant.ts. Sem avaliações ou produtos.
 */
function injectStructuredData() {
  const { address, phones, hours } = restaurant;
  if (!address) return;
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: siteConfig.businessFullName,
    ...(siteConfig.siteUrl ? { url: siteConfig.siteUrl } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${address.street}, ${address.number}`,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.postalCode,
      addressCountry: 'BR',
    },
    ...(address.coordinates
      ? { geo: { '@type': 'GeoCoordinates', latitude: address.coordinates.lat, longitude: address.coordinates.lng } }
      : {}),
    ...(phones[0] ? { telephone: `+55${phones[0]}` } : {}),
    openingHoursSpecification: hours.flatMap((h) =>
      h.intervals.map((i) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days[h.day], opens: i.start, closes: i.end })),
    ),
  };
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(data);
  document.head.appendChild(s);
}

injectStructuredData();
document.documentElement.classList.toggle('respect-reduced-motion', siteConfig.motion.respectReducedMotion);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
