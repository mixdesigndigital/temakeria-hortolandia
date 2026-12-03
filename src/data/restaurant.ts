import type { RestaurantInfo } from '../types';

/**
 * Dados comerciais da Temakeria.com Hortolândia.
 *
 * Origem: cardápio público oficial na Anota AI
 * (https://pedido.anota.ai/loja/temakeriacom-hortolandia), consultado em 20/10/2026.
 * Antes de publicar, peça ao restaurante para confirmar cada campo
 * (lista completa em docs/PENDENCIAS.md).
 *
 * Para ocultar uma informação, use `null` (endereço) ou lista vazia (telefones,
 * horários, redes) — a interface esconde automaticamente o bloco correspondente.
 */
export const restaurant: RestaurantInfo = {
  name: 'Temakeria.com',
  city: 'Hortolândia',

  address: {
    street: 'Rua Pinheiros',
    number: '246', // confirmado pelo cliente (material do restaurante); a Anota AI mostra 249
    // Coordenadas vindas da Anota AI (endereço 249, praticamente em frente).
    neighborhood: 'Parque dos Pinheiros',
    city: 'Hortolândia',
    state: 'SP',
    postalCode: '13184-640',
    coordinates: { lat: -22.871283, lng: -47.201824 },
  },

  // Somente dígitos, com DDD.
  phones: ['1935042577', '19974017119'],

  // 0 = domingo … 6 = sábado
  hours: [
    { day: 0, intervals: [{ start: '12:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
    { day: 1, intervals: [{ start: '11:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
    { day: 2, intervals: [{ start: '11:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
    { day: 3, intervals: [{ start: '11:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
    { day: 4, intervals: [{ start: '11:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
    { day: 5, intervals: [{ start: '11:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
    { day: 6, intervals: [{ start: '12:00', end: '15:00' }, { start: '18:00', end: '23:00' }] },
  ],

  // Ex.: { label: 'Instagram', url: 'https://instagram.com/perfil-oficial' }
  // Deixe vazio até receber os perfis oficiais.
  social: [],

  fulfillment: {
    delivery: true,
    pickup: true,
    // A taxa varia por região na plataforma de origem; sem regra fixa confirmada.
    deliveryFeeInCents: null,
    deliveryFeeNote: 'A taxa de entrega varia conforme a região e será informada pelo restaurante.',
    minimumOrderInCents: 2000,
  },

  paymentMethods: [
    { id: 'dinheiro', label: 'Dinheiro', asksChange: true },
    { id: 'cartao', label: 'Cartão (na maquininha)' },
  ],

  about: {
    title: 'Nosso diferencial',
    paragraphs: [
      'Produtos selecionados e de qualidade! Sabor inconfundível, com temperos naturais e verduras fresquinhas para manter a essência do paladar refinado.',
      'Equipe altamente qualificada e preparada para te servir.',
      'O nosso principal ingrediente é o Amor, onde fazemos aquilo que amamos!',
    ],
    source: 'Texto publicado pelo restaurante no cardápio online.',
  },
};
