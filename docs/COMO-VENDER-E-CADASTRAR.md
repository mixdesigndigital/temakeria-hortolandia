# Cardápio 3D / AR: como vender e como cadastrar os pratos reais

## 1. O que você vende (a proposta em uma frase)
> "O cliente vê o prato **em 3D, no tamanho real, em cima da própria mesa**, antes de pedir —
> e faz o pedido pelo celular, com o visual da sua marca."

Diferenciais que o restaurante entende na hora:
- **Menos dúvida, menos reclamação** ("era menor do que eu pensei"): o tamanho real aparece na câmera.
- **Ticket maior**: quem vê o combinado de 40 cm na mesa tende a pedir o maior.
- **Pedido direto** (WhatsApp/site), sem a comissão do marketplace.
- **Marca própria**: cores, logo e fonte do restaurante (este projeto já é feito assim).

## 2. Como transformar em produto profissional
**Pacotes sugeridos** (valores são sugestão de partida — ajuste ao seu mercado):

| Pacote | Entrega | Cobrança sugerida |
|---|---|---|
| Essencial | Cardápio digital com a marca + fotos grandes + pedido por WhatsApp + QR Code das mesas | Implantação + mensalidade |
| Visual 3D | Essencial + 3D/AR dos pratos-chave (5 a 10 pratos) | + valor por prato modelado |
| Completo | Visual 3D + todo o cardápio + atualizações mensais | Mensalidade maior |

Pontos que dão ar de empresa séria:
1. **QR Code em cada mesa/balcão/embalagem** ("Veja o prato na sua mesa") — é o gatilho do uso no salão.
2. **Domínio próprio** do restaurante (ex.: `cardapio.nomedorestaurante.com.br`) e hospedagem estável (HTTPS é obrigatório para a câmera). Hospedagens estáticas como Netlify, Vercel ou Cloudflare Pages atendem.
3. **Contrato simples**: escopo, prazo, quem é dono das fotos/modelos 3D, manutenção mensal, cancelamento. Peça autorização de uso de imagem e marca (já consta em `docs/PENDENCIAS.md`).
4. **Relatório mensal** (pedidos, pratos mais vistos em 3D) — hoje o site não coleta isso; é uma evolução (ex.: Plausible/Google Analytics com consentimento).
5. **Uma pasta/cópia por cliente** (este projeto é um modelo): trocar `src/config/site.ts`, `src/data/restaurant.ts`, cores em `src/styles/base.css`, produtos e modelos.
6. **Demo pronta**: tenha sempre um link público de demonstração para mostrar no celular do dono.
7. **Honestidade comercial**: informe que o 3D é uma representação fiel de forma e tamanho; sauces/brilho podem variar. Mantenha o aviso "simulação" enquanto o modelo for ilustrativo.

## 3. Como cadastrar os produtos reais (passo a passo)

### 3.1. Dados do cardápio (nome, preço, foto, adicionais)
- Hoje vêm da Anota AI: `npm run import:anota` (gera `src/data/products.ts`, `categories.ts`, `addons.ts`).
- Para outro cliente sem Anota AI: edite os arquivos de `src/data/` à mão (preços em **centavos**) ou crie um importador a partir de uma planilha.
- Fotos próprias: coloque em `public/images/products/` e preencha o campo `image` do produto.

### 3.2. Modelos 3D reais (o mais importante)
Cada prato precisa de um arquivo **.glb** (Android) e, para iPhone, um **.usdz**.

**Como produzir (do mais simples ao mais profissional):**
1. **Escaneamento com o celular** — apps Polycam, Luma AI, Scaniverse, KIRI Engine. Bom para testes e para pratos "duráveis" (embalagens, bebidas, pratos de acrílico/réplica).
2. **Fotogrametria com câmera** (RealityCapture, Meshroom, Apple Object Capture no Mac) — 60 a 120 fotos em volta do prato, luz difusa, fundo neutro, mesa giratória. Melhor qualidade.
3. **Estúdio/profissional de 3D para alimentos** — para o cardápio de destaque do cliente. Costuma ser o que dá o melhor visual.
4. **Modelagem manual (Blender)** — mais controle, mais caro por prato.

**Cuidados com comida (importante):**
- Alimento perde viço em minutos: monte o prato com **toda a luz pronta**, fotografe rápido, ou use **réplica de comida** para pratos que precisam de muitas fotos.
- Salmão, molhos e peças brilhantes refletem luz e confundem o escaneamento: use luz suave e, se possível, luz polarizada.
- Capture **o prato como é servido** (prato/travessa/embalagem incluídos) e meça com régua.

**Escala = a parte "fiel ao tamanho real":**
- Meça o prato real (maior lado, em cm) e anote.
- O modelo deve estar em **metros** (1 unidade = 1 m). Ao exportar do Blender/Polycam, confira "Escala/Unidades".
- Reduza o arquivo (alvo: até ~5 MB por prato): ferramentas como `gltf-transform` ou o Blender (decimate + texturas 1024–2048 px) resolvem.
- Para iPhone, converta para `.usdz` (Reality Converter, da Apple, ou exporte direto do app de escaneamento).

### 3.3. Colocar no site (comando pronto)
```bash
npm run add:model -- "temaki salmão completo" caminho\temaki.glb --usdz caminho\temaki.usdz --largura-cm 22
```
O comando:
- acha o produto pelo nome (ou use o id exato);
- copia os arquivos para `public/models/`;
- **lê as medidas do arquivo e avisa se a escala parece errada**;
- registra em `src/data/models.real.json` (o modelo real passa na frente da simulação e o aviso "simulação" some).

`--largura-cm` corrige a escala informando o maior lado real do prato. Vale na tela 3D e no AR do Android; para o iPhone o ideal é o arquivo já estar na escala certa.

Depois: `npm run build` e publique a pasta `out/`.

### 3.4. Checklist de qualidade antes de entregar ao cliente
- [ ] Medidas na tela 3D batem com a régua no prato real.
- [ ] Testado em Android (Chrome) **e** iPhone (Safari), em HTTPS.
- [ ] Foto, nome, preço e descrição revisados com o restaurante.
- [ ] Número de WhatsApp confirmado; horários e endereço conferidos.
- [ ] QR Code das mesas testado.

## 4. Limitações a informar ao cliente
- A câmera/AR exige celular compatível (Chrome/Android com ARCore; Safari/iPhone para `.usdz`) e site em HTTPS.
- O iFood não permite preencher a sacola por link; pedido direto pelo site/WhatsApp é a melhor experiência.
