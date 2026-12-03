# Pendências antes de publicar

Dados que precisam ser **confirmados ou fornecidos pela Temakeria.com Hortolândia**.
Enquanto não forem confirmados, o site funciona em modo de configuração.

## Bloqueia o envio de pedidos

| Item | Situação | Onde alterar |
|---|---|---|
| Número de WhatsApp para pedidos | O número `55 19 98335-5257` aparece no cardápio da Anota AI, mas pode estar ligado ao atendimento automático da plataforma. **Envio desativado** (`whatsappEnabled: false`) até o restaurante confirmar que pedidos em texto livre podem chegar nele. | `src/config/site.ts` |

## Confirmar com o restaurante

| Item | Valor atual (copiado da Anota AI em 20/10/2026) | Onde alterar |
|---|---|---|
| Endereço | **Confirmado pelo cliente:** Rua Pinheiros, 246 — Parque dos Pinheiros, Hortolândia/SP, CEP 13184-640. As coordenadas do mapa vieram da Anota AI (que mostra 249); confira se o marcador cai na porta certa. | `src/data/restaurant.ts` |
| Telefones | **Confirmados pelo cliente:** (19) 3504-2577 e (19) 97401-7119. Confirmar se algum deles é o WhatsApp de pedidos. | `src/data/restaurant.ts` |
| Horários | Seg–Sex 11h–15h e 18h–23h · Sáb–Dom 12h–15h e 18h–23h | `src/data/restaurant.ts` |
| Entrega e retirada | Ambas ativas na origem | `src/data/restaurant.ts` |
| Pedido mínimo | R$ 20,00 | `src/data/restaurant.ts` |
| Taxa de entrega | Varia por região na origem (R$ 0,00 a R$ 14,90), sem mapa das regiões. O site informa que a taxa será confirmada pelo restaurante. Se houver taxa fixa, preencha `deliveryFeeInCents`. | `src/data/restaurant.ts` |
| Formas de pagamento | Dinheiro (com troco) e cartão na maquininha. Pix aparece desativado na origem. | `src/data/restaurant.ts` |
| Texto "Nosso diferencial" | Copiado da seção "Sobre nós" da Anota AI | `src/data/restaurant.ts` |
| Observações por item | Liberadas em todos os produtos (`allowNotes: true`). Desative onde não forem aceitas. | `src/data/products.ts` |

## Fornecer

- ~~Logotipo oficial~~ — **resolvido**: `public/images/brand/` — original (`logo-temakeria.webp`, fundo preto), versão com fundo transparente em alta (`logo-temakeria-transparente.png`) e a usada no site (`logo-temakeria-web.webp`). As letras brancas fora do círculo exigem fundo escuro.
  Se houver versão vetorial (SVG) ou PNG com fundo transparente, ela fica mais nítida em telas grandes.
- ~~Fotos dos produtos~~ — **resolvido**: o restaurante autorizou o uso das fotos cadastradas na Anota AI
  (`siteConfig.images.useSourceImages = true`). Elas são carregadas do servidor da Anota AI; se a plataforma
  mudar os endereços, as fotos somem e os cards voltam às placas ilustradas. Para não depender disso, copie os
  arquivos para `public/images/products/` e preencha o campo `image` de cada produto. Três itens não têm foto
  na origem (Combinado Super, Tarê da casa 80 ml e Cervejas).
- **Foto principal da abertura** (opcional; hoje é uma ilustração vetorial) → `siteConfig.images.hero`.
- **Imagem de compartilhamento** (1200×630, JPG/PNG) para `og:image` em `index.html`.
- **Instagram e outras redes oficiais** → `restaurant.social`.
- **Domínio final** → `siteConfig.siteUrl` (canonical/dados estruturados).
- **Autorização do crédito** "Desenvolvido por MixDesign" no rodapé (`siteConfig.credits.show`).

## Inconsistências encontradas no cardápio de origem

Mantidas exatamente como estão na Anota AI; revise com o restaurante:

- "Hashi 1 Unid" custa **R$ 2,00** em "Promoção Limitada !!" e **R$ 1,00** em "Filé de salmão e adicionais".
- "Coca cola Lata" avulsa custa **R$ 9,50**, mas dentro de "Refrigerantes" a opção "Coca Cola lata" custa **R$ 6,00**.
- Há duas categorias quase iguais: "Hambúrguer de Sushi!" e "Hambúrguer de Sushi", cada uma com 4 itens de mesmo nome, preço e descrição (cadastros separados na origem; alguns adicionais diferem).
- "Promocões do Dia" e "Promoção Do Dia" são categorias diferentes. "Combo Quente"/"Combo quente" e "Combinado mix"/"Combinado Mix" estão cadastrados duas vezes, em categorias distintas e com pequenas diferenças de descrição ou adicionais.
- Erros de digitação na origem (ex.: "crean cheese", "Hot holl", "Schweppers") foram preservados.
- Categoria "Novidade !! Hot holl Doce" está vazia na origem (não aparece no site).
- 33 itens estão marcados como esgotados na origem e ficam ocultos (`available: false`). Lista completa em `docs/CONFERENCIA-CARDAPIO.md`.

Os preços, nomes e adicionais foram capturados em 20/10/2026. Antes de publicar, rode
`npm run import:anota` novamente (ou compare com `docs/CONFERENCIA-CARDAPIO.md`).
