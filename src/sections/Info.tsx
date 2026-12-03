import { useState } from 'react';
import { restaurant } from '../data/restaurant';
import { siteConfig } from '../config/site';
import { Reveal } from '../components/Reveal';
import { BikeIcon, ClockIcon, MapIcon, PhoneIcon, PinIcon, WalletIcon } from '../components/Icons';
import { formatBRL } from '../utils/currency';
import { formatPhone, groupHours } from '../utils/format';

/** Mapa carregado só quando o visitante pede (privacidade e desempenho). */
function MapEmbed({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const [load, setLoad] = useState(false);
  // Google Maps em modo satélite (t=k), sem chave de API; marcador nas coordenadas do restaurante.
  const src = `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}&t=k&z=18&hl=pt-BR&output=embed`;
  return (
    <div className="map">
      {load ? (
        <iframe className="map__frame" src={src} title={`Mapa (satélite): ${label}`} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <button type="button" className="map__placeholder" onClick={() => setLoad(true)}>
          <span className="map__grid" aria-hidden="true" />
          <span className="map__pin" aria-hidden="true">
            <PinIcon width={28} height={28} />
          </span>
          <span className="map__cta">
            <MapIcon width={18} height={18} /> Carregar mapa
          </span>
          <span className="map__note">Vista de satélite do Google Maps.</span>
        </button>
      )}
    </div>
  );
}

export function Info() {
  const { address, phones, hours, social, fulfillment, paymentMethods } = restaurant;
  const rows = groupHours(hours);
  const addressLine = address ? `${address.street}, ${address.number} — ${address.neighborhood}` : '';
  const cityLine = address ? `${address.city} — ${address.state}${address.postalCode ? `, CEP ${address.postalCode}` : ''}` : '';
  const coords = address?.coordinates;
  const modes = [fulfillment.delivery && 'Entrega', fulfillment.pickup && 'Retirada no local'].filter(Boolean) as string[];
  const hasAny = address || phones.length || rows.length || modes.length;

  return (
    <section id="informacoes" className="info section" aria-labelledby="info-title">
      <div className="container">
        <header className="info__head">
          <Reveal>
            <p className="eyebrow eyebrow--red">Informações</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 id="info-title" className="title-serif">
              Onde estamos e quando atendemos
            </h2>
          </Reveal>
        </header>

        {!hasAny ? (
          <p className="info__pending">As informações de contato e funcionamento serão publicadas em breve.</p>
        ) : (
          <div className="info__grid">
            {address && (
              <Reveal className="info-card info-card--address">
                <h3 className="info-card__title">
                  <PinIcon /> Endereço
                </h3>
                <address className="info-card__address">
                  {addressLine}
                  <br />
                  {cityLine}
                </address>
                {coords && (
                  <div className="info-card__links">
                    <a
                      className="btn btn--dark btn--sm"
                      href={`https://www.google.com/maps/search/?api=1&query=${coords.lat}%2C${coords.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Google Maps
                    </a>
                    <a
                      className="btn btn--outline-dark btn--sm"
                      href={`https://waze.com/ul?ll=${coords.lat}%2C${coords.lng}&navigate=yes`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Waze
                    </a>
                  </div>
                )}
                {coords && <MapEmbed lat={coords.lat} lng={coords.lng} label={`${siteConfig.businessName}, ${addressLine}`} />}
              </Reveal>
            )}

            {rows.length > 0 && (
              <Reveal className="info-card" delay={0.06}>
                <h3 className="info-card__title">
                  <ClockIcon /> Horários
                </h3>
                <dl className="hours">
                  {rows.map((r) => (
                    <div key={r.label} className="hours__row">
                      <dt>{r.label}</dt>
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="info-card__note">Horários sujeitos a alteração em feriados — confirme com o restaurante.</p>
              </Reveal>
            )}

            {modes.length > 0 && (
              <Reveal className="info-card" delay={0.12}>
                <h3 className="info-card__title">
                  <BikeIcon /> Pedidos
                </h3>
                <ul className="info-list">
                  <li>{modes.join(' e ')}</li>
                  {fulfillment.minimumOrderInCents ? <li>Pedido mínimo de {formatBRL(fulfillment.minimumOrderInCents)}</li> : null}
                  {fulfillment.delivery && fulfillment.deliveryFeeNote && <li>{fulfillment.deliveryFeeNote}</li>}
                  <li>Pedido montado no site e enviado pelo WhatsApp. A confirmação é feita pelo restaurante.</li>
                </ul>
                {paymentMethods.length > 0 && (
                  <>
                    <h4 className="info-card__subtitle">
                      <WalletIcon width={18} height={18} /> Pagamento
                    </h4>
                    <p>{paymentMethods.map((m) => m.label).join(' · ')}</p>
                  </>
                )}
              </Reveal>
            )}

            {(phones.length > 0 || social.length > 0) && (
              <Reveal className="info-card info-card--contact" delay={0.18}>
                <h3 className="info-card__title">
                  <PhoneIcon /> Contato
                </h3>
                <ul className="info-list info-list--links">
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
              </Reveal>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
