# Pratos em 3D / realidade aumentada (AR)

O cliente abre um prato, toca em **"Ver em 3D / AR"**, gira o prato na tela e toca em
**"Ver no meu ambiente"**: a câmera abre e o prato aparece **em tamanho real** sobre a
mesa que ele apontar.

## O que já está pronto no site
- Botão no produto, visualizador 3D e abertura da câmera (`src/components/ArViewer.tsx`).
- O botão só aparece nos produtos cadastrados em `src/data/models3d.ts`.
- Hoje **nenhum prato tem modelo 3D** — é preciso criá-los (abaixo).

## O que falta: os modelos 3D dos pratos
O site não consegue transformar a foto em 3D. Cada prato precisa de um arquivo:
- `.glb` — Android (obrigatório)
- `.usdz` — iPhone (recomendado; sem ele o iPhone só gira o prato na tela)

Como produzir, do mais simples ao mais profissional:
1. **Escaneamento com o celular** (Polycam, Luma AI, Kiri Engine): fotografar o prato
   real em volta, ~40–80 fotos, e exportar GLB/USDZ. Barato; bom para testar.
2. **Fotogrametria profissional / estúdio 3D de alimentos**: melhor qualidade e brilho
   do salmão, do arroz e do molho. Recomendado para o cardápio final.
3. **Modelagem 3D (Blender)**: mais controle, mas mais caro por prato.

Regras importantes:
- **Escala em metros e igual ao prato real** (um combinado de 40 cm deve medir 0,40 no
  arquivo) — é isso que faz o "tamanho real" na câmera.
- Arquivo leve: até ~5 MB por prato (conexão do restaurante/4G).
- Origem do modelo no centro da base, apoiado no "chão" (Y = 0).

## Como cadastrar
1. Copie os arquivos para `public/models/` (ex.: `temaki-salmao-completo.glb`).
2. Em `src/data/models3d.ts`, descomente/adicione:
   ```ts
   'temaki-salmao-completo': {
     glb: 'models/temaki-salmao-completo.glb',
     usdz: 'models/temaki-salmao-completo.usdz',
   },
   ```
   (o id vem de `src/data/products.ts`).
3. `npm run build` e publique.

## Requisitos para a câmera funcionar
- O site precisa estar em **HTTPS** (domínio publicado). Aberto como arquivo no
  computador (`file://`) ou por `http://` o 3D gira, mas a câmera não abre.
- Android: Chrome com Google Play Services for AR. iPhone: Safari (AR Quick Look).
- Computador: só o visualizador 3D (sem câmera em AR).
- O visualizador usa o `<model-viewer>` do Google, carregado de
  `ajax.googleapis.com` só quando o cliente toca no botão. Precisa de internet.
