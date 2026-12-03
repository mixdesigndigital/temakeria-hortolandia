/**
 * Peças da imagem da abertura: cada sushi/hashi/molho é uma camada separada que cai no
 * seu lugar. Gerado por scripts/split-hero-pieces.mjs (requer `sharp`) a partir de
 * docs/originais/sushi-abertura.jpg (533×626, fundo preto). Posições em pixels da
 * imagem original; o componente converte para %. Nunca exibida acima de 533 px de largura.
 */
export const heroPieces = {
  width: 533,
  height: 626,
  specks: { src: 'images/hero/pecas/farelos.webp', left: 0, top: 0, width: 533, height: 626 },
  pieces: [
    { src: 'images/hero/pecas/peca-01.webp', left: 106, top: 66, width: 148, height: 201 },
    { src: 'images/hero/pecas/peca-02.webp', left: 250, top: 87, width: 169, height: 96 },
    { src: 'images/hero/pecas/peca-03.webp', left: 157, top: 146, width: 119, height: 124 },
    { src: 'images/hero/pecas/peca-04.webp', left: 261, top: 156, width: 104, height: 118 },
    { src: 'images/hero/pecas/peca-05.webp', left: 172, top: 236, width: 132, height: 135 },
    { src: 'images/hero/pecas/peca-06.webp', left: 327, top: 261, width: 75, height: 30 },
    { src: 'images/hero/pecas/peca-07.webp', left: 82, top: 298, width: 113, height: 88 },
    { src: 'images/hero/pecas/peca-08.webp', left: 221, top: 305, width: 139, height: 132 },
    { src: 'images/hero/pecas/peca-09.webp', left: 325, top: 321, width: 82, height: 41 },
    { src: 'images/hero/pecas/peca-10.webp', left: 78, top: 357, width: 53, height: 46 },
    { src: 'images/hero/pecas/peca-11.webp', left: 124, top: 389, width: 85, height: 38 },
    { src: 'images/hero/pecas/peca-12.webp', left: 318, top: 390, width: 105, height: 119 },
    { src: 'images/hero/pecas/peca-13.webp', left: 165, top: 427, width: 88, height: 56 },
    { src: 'images/hero/pecas/peca-14.webp', left: 210, top: 455, width: 115, height: 111 },
  ],
};
