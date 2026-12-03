# Temakeria.com Hortolândia — site e cardápio digital

Site da Temakeria.com Hortolândia, desenvolvido pela **MixDesign**: abertura cinematográfica,
cardápio completo com busca e categorias, detalhes de produto com adicionais, sacola e
finalização do pedido pelo **WhatsApp**.

> **Estado atual:** pronto para receber os dados oficiais, em **modo de configuração**.
> O envio pelo WhatsApp está **desativado** até o restaurante confirmar o número.
> Veja tudo o que falta em [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md).

---

## Requisitos

- Node.js **20 ou superior** (testado com Node 24) e npm.
- Nenhum backend, banco de dados ou chave de API.

## Instalação e execução

```bash
npm install
```

```bash
npm run dev
```

Abre em `http://localhost:5173`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos + build de produção em `out/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm test` | Testes unitários (preços, sacola, validação, mensagem do WhatsApp, catálogo) |
| `npm run typecheck` | Somente checagem de TypeScript |
| `npm run import:anota` | Reimporta o cardápio público da Anota AI (veja abaixo) |

## Tecnologia

React 19 + TypeScript + Vite, **Motion** para animações e CSS próprio (sem framework de UI).
Fontes Fraunces e Manrope servidas localmente (`@fontsource`). Sem Three.js: não havia modelo 3D
gastronômico real, então a profundidade vem de ilustração vetorial em camadas + parallax.

## Onde fica cada coisa

```
src/
  config/site.ts         ← WhatsApp, logotipo, imagens, destaques, crédito
  data/restaurant.ts     ← endereço, telefones, horários, entrega, pagamento, texto institucional
  data/categories.ts     ← categorias (gerado pelo importador, editável)
  data/products.ts       ← produtos (gerado pelo importador, editável)
  data/addons.ts         ← grupos de adicionais (gerado pelo importador, editável)
  data/catalog.ts        ← regras de publicação (preço confirmado, disponibilidade)
  types/index.ts         ← tipos de produto, categoria, adicional, sacola, pedido
  utils/currency.ts      ← formatação em reais (centavos → "R$ 44,90")
  utils/pricing.ts       ← preço unitário, adicionais, revalidação da sacola
  utils/validation.ts    ← validação do pedido e limpeza de textos
  utils/whatsapp.ts      ← montagem da mensagem e link wa.me
  hooks/useCart.tsx      ← estado central da sacola + persistência local
  sections/              ← Hero, Apresentação, Cardápio, Informações, Rodapé
  components/            ← cabeçalho, cards, modal, sacola, checkout, ilustrações
  styles/base.css        ← cores (tokens), tipografia, botões, campos
scripts/import-anota.mjs ← importador do cardápio
docs/                    ← pendências e conferência do cardápio
public/images/           ← fotos oficiais (estrutura pronta, vazia)
```

## Configurar o WhatsApp

Em `src/config/site.ts`:

```ts
whatsappNumber: '5519912345678', // 55 + DDD + número, só dígitos
whatsappEnabled: true,
```

- Sem número, com número inválido ou com `whatsappEnabled: false`, o botão de envio não aparece;
  o cliente pode revisar o pedido e ver a mensagem, mas **nada é enviado** e nenhum sucesso é simulado.
- O número que veio da Anota AI já está preenchido, mas **desativado**: confirme com o restaurante
  que ele recebe pedidos em texto livre antes de ativar.

## Cardápio

### Categorias
`src/data/categories.ts` — `id` único, `name`, `order` (menor aparece primeiro) e `description` opcional.
Categorias sem produtos publicados não aparecem.

### Produtos
`src/data/products.ts` — cada produto:

```ts
{
  id: 'temaki-salmao-completo',   // único, sem espaços
  name: 'Temaki salmão completo',
  description: '(com cebolinha, maionese ou cream cheese)',
  categoryIds: ['temakis-220-gr'], // pode estar em mais de uma categoria
  priceInCents: 4490,              // R$ 44,90 — sempre em centavos
  image: '/images/products/temaki-salmao-completo.webp', // opcional
  imageAlt: 'Temaki de salmão',
  available: true,                 // false = oculto do cardápio
  addOns: [{ groupId: 'seja-consciente-precisa-de-shoyu-7187', min: 1, max: 1 }],
  allowNotes: true,                // permite observação do cliente
  order: 1,
}
```

Regras aplicadas automaticamente:
- `priceInCents: null` (preço não confirmado) → o produto **não aparece** e não pode ir para a sacola.
- `priceInCents: 0` só é aceito com `pricedByOptions: true` (preço vem da opção obrigatória, ex.: "Refrigerantes");
  o site mostra "a partir de" e **nunca** exibe R$ 0,00.
- `available: false` → oculto (mude `siteConfig.menu.showUnavailableProducts` para exibir como "Indisponível").

### Preços em centavos
Multiplique o valor em reais por 100: R$ 44,90 → `4490`; R$ 5,50 → `550`; R$ 219,90 → `21990`.

### Adicionais
`src/data/addons.ts` define grupos reutilizáveis (ex.: "Seja consciente, precisa de shoyu??"), cada opção com
`priceInCents` e `maxQuantity`. No produto, `addOns` liga o grupo com `min` (0 = opcional) e `max` (total de escolhas).

### Reimportar da Anota AI
```bash
npm run import:anota
```
Baixa o cardápio público e **sobrescreve** `categories.ts`, `products.ts`, `addons.ts` e o relatório
`docs/CONFERENCIA-CARDAPIO.md`. Edições manuais nesses arquivos serão perdidas — salve-as antes.
O site em si não depende da Anota AI.

## Imagens

Estrutura em [`public/images/README.md`](public/images/README.md). Sem foto, cada produto mostra uma placa
ilustrada (nunca uma imagem quebrada).

A abertura usa a imagem enviada pelo cliente (`public/images/hero/sushi-abertura.jpg`, marcada como "imagem ilustrativa") sem nenhuma alteração, no canto direito, sobre fundo preto puro. Ela nunca é exibida maior que o tamanho original (533×626). Para trocar, substitua o arquivo e ajuste `heroImage` em `src/data/media.ts`.

A faixa "A arte do temaki", a citação e a galeria usam **fotos ilustrativas do Unsplash**
(licença gratuita para uso comercial, https://unsplash.com/license), listadas em `src/data/media.ts` e
marcadas no site como "imagem ilustrativa". Elas **não são fotos dos pratos da casa**. Para usar fotos
oficiais, troque o `src` de cada item em `media.ts` por um caminho em `/public/images` (ou preencha
`siteConfig.images.hero` para a abertura).

Os cards do cardápio usam as **fotos dos produtos cadastradas pelo restaurante na Anota AI** (uso autorizado),
registradas em `sourceImage` e ativadas por `siteConfig.images.useSourceImages = true`. Elas são carregadas do
servidor da Anota AI; para não depender dele, copie os arquivos para `public/images/products/` e preencha
`image` (que tem prioridade). Produtos sem foto mostram uma placa ilustrada.

## Cores e visual

Tokens em `src/styles/base.css` (`:root`): `--ink-0` (#090909), `--ink-1` (#121212), `--gray` (#A5A5A5),
`--red` (#C62828), `--rice` (fundo claro da seção de informações) etc. Essa paleta é uma proposta da MixDesign;
ajuste quando houver identidade oficial. Logotipo oficial: `siteConfig.logo`.

## Endereço, horários e contato

`src/data/restaurant.ts`. Para ocultar um bloco, deixe-o vazio (`address: null`, `phones: []`, `social: []`).
O mapa (OpenStreetMap) só aparece com coordenadas confirmadas e só carrega quando o visitante clica.

## Publicação

O build gera arquivos estáticos em `out/`:

```bash
npm run build
```

O JavaScript e o CSS ficam embutidos em `out/index.html` (plugin `vite-plugin-singlefile`) e as imagens usam
caminhos relativos, então dá para abrir `out/index.html` com dois cliques, sem servidor. A pasta
`out/images` precisa ficar ao lado do `index.html`.

Publique a pasta `out/` em qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages,
hospedagem cPanel). É uma página única — não há rotas para configurar. Antes de publicar:
1. Resolva os itens de [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md).
2. Preencha `siteConfig.siteUrl` e adicione `og:image`/`og:url` em `index.html`.
3. Rode `npm test` e `npm run build`.

## Limitações desta versão (sem backend)

- **O pedido é enviado pelo WhatsApp do próprio cliente.** O site só abre o WhatsApp com a mensagem pronta;
  o pedido existe apenas quando o cliente toca em enviar. O site **não confirma** recebimento, aceite, prazo
  ou valor final — isso é feito pelo restaurante na conversa.
- Nenhum pedido é salvo em servidor. Não há painel administrativo, pagamento online ou integração com a Anota AI.
- A taxa de entrega não é calculada (varia por região na origem).
- A sacola fica salva só no navegador do cliente (sem dados pessoais) e é revalidada contra o cardápio a cada carregamento;
  itens removidos, esgotados ou com opções alteradas são sinalizados antes do envio.
- O cardápio é estático: mudanças de preço/disponibilidade exigem editar os dados (ou reimportar) e publicar de novo.

## Privacidade e segurança

Sem rastreadores, cookies ou chaves no frontend. Nome e endereço do cliente ficam apenas na memória da página
e vão somente na mensagem do WhatsApp. Textos digitados são limpos (caracteres de controle/invisíveis, tamanho
máximo) e nunca inseridos como HTML.
