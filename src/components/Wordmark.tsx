import { siteConfig } from '../config/site';
import { restaurant } from '../data/restaurant';
import { Emblem } from './art/Ornaments';

/**
 * Marca do restaurante. Usa o logotipo oficial quando configurado em
 * `siteConfig.logo`; caso contrário, emblema + marca tipográfica.
 */
export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  if (siteConfig.logo) {
    return <img className={`logo logo--${size}`} src={siteConfig.logo} alt={siteConfig.businessName} width={640} height={431} decoding="async" />;
  }
  const [name, ext] = siteConfig.businessName.split(/(?=\.com)/);
  return (
    <span className={`wordmark wordmark--${size}`}>
      <Emblem size={size === 'lg' ? 56 : 42} />
      <span className="wordmark__text">
        <span className="wordmark__name">
          {name}
          {ext && <span className="wordmark__ext">{ext}</span>}
        </span>
        <span className="wordmark__city">{restaurant.city}</span>
      </span>
    </span>
  );
}
