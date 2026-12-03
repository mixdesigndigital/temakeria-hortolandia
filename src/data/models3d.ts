import type { Product } from '../types';
import realModels from './models.real.json';

/**
 * Modelos 3D dos pratos para a realidade aumentada (AR).
 *
 * HOJE: todos os produtos usam modelos de SIMULAÇÃO em escala real
 * (`public/models/sim-*.glb`, gerados por `scripts/make-sim-models.mjs`), escolhidos
 * pelo tipo do produto. São ilustrativos: dão a noção do tamanho, não do visual real.
 *
 * PARA TROCAR POR UM PRATO REAL:
 *  1. Escaneie/modele o prato em escala real, em metros (veja docs/AR-3D.md).
 *  2. Coloque em `public/models/` (.glb para Android, .usdz opcional para iPhone).
 *  3. Rode: npm run add:model -- "nome do produto" arquivo.glb [--usdz arquivo.usdz] [--largura-cm 26]
 *     (registra em src/data/models.real.json e passa na frente da simulação).
 */
export interface Model3D {
  /** Arquivo .glb — Android (WebXR / Scene Viewer). Medidas em metros. */
  glb: string;
  /** Arquivo .usdz — iPhone/iPad (AR Quick Look). */
  usdz?: string;
  /** Texto de acessibilidade do modelo. */
  alt?: string;
  /** `true` = modelo ilustrativo (simulação). O site avisa o cliente. */
  simulated?: boolean;
  /** Fator de escala (corrige modelos exportados em tamanho errado). */
  scale?: number;
}

/** Modelos REAIS por id de produto (têm prioridade sobre a simulação). Arquivo gerado por `npm run add:model`. */
export const models3d: Record<string, Model3D> = realModels as Record<string, Model3D>;

const SIM = {
  temaki: 'models/sim-temaki.glb',
  combinado: 'models/sim-combinado.glb',
  hot: 'models/sim-hot.glb',
  bebida: 'models/sim-bebida.glb',
  prato: 'models/sim-prato.glb',
} as const;

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Escolhe a simulação pelo nome do produto (o que ele é, não a categoria de promoção). */
export function simulationKind(p: Pick<Product, 'name'>): keyof typeof SIM {
  const n = norm(p.name);
  if (/\b(coca|guarana|fanta|sprite|suco|agua|refri|cerveja|budweiser|heineken|schweppes|schweppers|lata|h2o)\b/.test(n)) return 'bebida';
  if (/temaki/.test(n)) return 'temaki';
  if (/\b(hot|frito|empanad)/.test(n)) return 'hot';
  if (/(combo|combinado|rodizio|sushi|sashimi|niguiri|uramaki|hossomaki|joe|barca|mix|rolo|roll|hashi)/.test(n)) return 'combinado';
  return 'prato';
}

export function modelFor(product: Pick<Product, 'id' | 'name' | 'available'>): Model3D | undefined {
  const own = models3d[product.id];
  if (own) return own;
  return { glb: SIM[simulationKind(product)], alt: `${product.name} (simulação 3D em tamanho real)`, simulated: true };
}
