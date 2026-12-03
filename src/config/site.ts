/**
 * Configuração central do site. Edite aqui — os componentes leem tudo deste arquivo.
 */
export interface SiteConfig {
  businessName: string;
  businessFullName: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  logo: string;
  /** Página da loja no iFood. */
  ifoodUrl: string;
  siteUrl: string;
  images: { useSourceImages: boolean };
  menu: { showUnavailableProducts: boolean; featuredProductIds: string[] };
  motion: { respectReducedMotion: boolean };
  intro: { enabled: boolean };
  credits: { show: boolean; label: string; url: string };
}

export const siteConfig: SiteConfig = {
  businessName: 'Temakeria.com',
  businessFullName: 'Temakeria.com Hortolândia',

  /**
   * WhatsApp que recebe os pedidos.
   * Formato internacional, apenas dígitos: 55 + DDD + número (ex.: 5519912345678).
   *
   * O número abaixo é o informado no cardápio da Anota AI. Ele pode estar ligado
   * ao atendimento automático da plataforma — confirme com o restaurante que
   * pedidos em texto livre podem ser recebidos nele e só então troque
   * `whatsappEnabled` para `true`.
   */
  whatsappNumber: '5519983355257',
  whatsappEnabled: false,

  /** Logotipo oficial em /public (ex.: 'images/brand/logo.svg'). Vazio = marca tipográfica. */
  logo: 'images/brand/logo-temakeria-web.webp', // fundo transparente, 640×431

  /** Loja oficial no iFood (botão "Pedir pelo iFood"). */
  ifoodUrl: 'https://www.ifood.com.br/delivery/hortolandia-sp/temakeriacom---comida-japonesa-e-sushi-parque-dos-pinheiros/ef08a0be-0002-4006-9ad3-4d67387a80c2',

  /** URL pública final, usada em canonical/Open Graph. Ex.: 'https://www.temakeria.com.br' */
  siteUrl: '',

  images: {
    /**
     * `true` exibe as fotos que o restaurante cadastrou na Anota AI (campo
     * `sourceImage` dos produtos), carregadas do servidor da plataforma.
     * Mantenha `false` até ter autorização de uso. Fotos próprias em `image`
     * sempre têm prioridade.
     */
    useSourceImages: true, // autorizado pelo restaurante
  },

  menu: {
    /** Produtos marcados como indisponíveis ficam ocultos (mesmo comportamento da origem). */
    showUnavailableProducts: false,
    /** Destaques da abertura do cardápio (ids de src/data/products.ts). */
    featuredProductIds: [
      'temaki-salmao-completo',
      'combinado-prime',
      'mini-temaki-especial',
      'mini-rodizio-1-pessoa-nao-fazemos-trocas-de-pecas-29-pecas',
      'combo-quente',
      'temaki-salmao-completo',
    ],
  },

  motion: {
    /**
     * `true` respeita a preferência do sistema por menos movimento (acessibilidade).
     * Decisão do cliente: `false` — as animações rodam para todos os visitantes.
     */
    respectReducedMotion: false,
  },

  /** Tela de entrada com a logo grande ao abrir o site (`false` desativa). */
  intro: { enabled: true },

  credits: {
    show: true,
    label: 'Desenvolvido por MixDesign',
    url: '',
  },
};
