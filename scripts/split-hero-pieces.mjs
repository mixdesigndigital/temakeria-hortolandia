// Separa uma imagem de fundo preto em peças (componentes conectados) + uma camada de farelos.
// Uso: node split-pieces.mjs entrada.jpg pastaSaida arquivoTs previa.jpg
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [input, outDir, tsFile, preview] = process.argv.slice(2);
const MIN_AREA = 700; // abaixo disso é farelo/gergelim
const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const lum = (i) => 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2];

// Máscara do que não é fundo.
const fg = new Uint8Array(N);
for (let i = 0; i < N; i++) fg[i] = lum(i) > 7 ? 1 : 0;

// 1) Miolos: só o que é bem claro (lum > CORE), erodido, para separar peças que se tocam.
const CORE = Number(process.env.CORE) || 45;
let core = new Uint8Array(N);
for (let i = 0; i < N; i++) core[i] = lum(i) > CORE ? 1 : 0;
for (let pass = 0; pass < (Number(process.env.ERODE) || 2); pass++) {
  const next = new Uint8Array(N);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      next[i] = core[i] && core[i - 1] && core[i + 1] && core[i - W] && core[i + W] ? 1 : 0;
    }
  core = next;
}
// 2) Cada miolo grande vira uma "semente"; depois cresce sobre os pixels não-fundo vizinhos.
const seedLabel = new Int32Array(N).fill(-1);
let seeds = 0;
for (let s = 0; s < N; s++) {
  if (!core[s] || seedLabel[s] >= 0) continue;
  const stack = [s], pix = [s];
  seedLabel[s] = seeds;
  while (stack.length) {
    const i = stack.pop(), x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (core[j] && seedLabel[j] < 0) { seedLabel[j] = seeds; stack.push(j); pix.push(j); }
    }
  }
  if (pix.length < 250) pix.forEach((i) => (seedLabel[i] = -2)); // miolo pequeno demais: vira farelo
  else seeds++;
}
// Crescimento simultâneo (BFS) sobre o primeiro plano, até GROW px de distância.
const GROW = Number(process.env.GROW) || 16;
const label = new Int32Array(N).fill(-1);
const dist = new Int16Array(N);
let frontier = [];
for (let i = 0; i < N; i++) if (seedLabel[i] >= 0) { label[i] = seedLabel[i]; frontier.push(i); }
for (let d = 1; d <= GROW && frontier.length; d++) {
  const next = [];
  for (const i of frontier) {
    const x = i % W, y = (i / W) | 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (fg[j] && label[j] < 0) { label[j] = label[i]; dist[j] = d; next.push(j); }
      }
  }
  frontier = next;
}
const comps = [];
for (let k = 0; k < seeds; k++) comps.push({ id: k, area: 0, x0: W, y0: H, x1: 0, y1: 0, pixels: [] });
// Divisão manual de peças grudadas: SPLIT="x1,y1;x2,y2" → os pixels do rótulo que contém
// esses pontos são repartidos pelo ponto mais próximo.
if (process.env.SPLIT) {
  const pts = process.env.SPLIT.split(';').map((p) => p.split(',').map(Number));
  const owner = label[pts[0][1] * W + pts[0][0]];
  if (owner >= 0) {
    const ids = pts.map((_, k) => (k === 0 ? owner : seeds++));
    for (let i = 0; i < N; i++) {
      if (label[i] !== owner) continue;
      const x = i % W, y = (i / W) | 0;
      let best = 0, bd = Infinity;
      pts.forEach(([px, py], k) => { const d = (x - px) ** 2 + (y - py) ** 2; if (d < bd) { bd = d; best = k; } });
      label[i] = ids[best];
    }
    for (let k = comps.length; k < seeds; k++) comps.push({ id: k, area: 0, x0: W, y0: H, x1: 0, y1: 0, pixels: [] });
  }
}
const specksList = [];
// Objetos finos que a erosão eliminou (ex.: espetinho): componentes grandes do que sobrou viram peças.
const seen = new Uint8Array(N);
for (let s = 0; s < N; s++) {
  if (!fg[s] || label[s] >= 0 || seen[s]) continue;
  const stack = [s], pix = [s];
  seen[s] = 1;
  while (stack.length) {
    const i = stack.pop(), x = i % W, y = (i / W) | 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (fg[j] && label[j] < 0 && !seen[j]) { seen[j] = 1; stack.push(j); pix.push(j); }
      }
  }
  if (pix.length >= 700) {
    const id = comps.length;
    comps.push({ id, area: 0, x0: W, y0: H, x1: 0, y1: 0, pixels: [] });
    pix.forEach((i) => (label[i] = id));
  }
}
for (let i = 0; i < N; i++) {
  if (!fg[i]) continue;
  const k = label[i];
  if (k < 0) { specksList.push(i); continue; }
  const c = comps[k], x = i % W, y = (i / W) | 0;
  c.area++; c.pixels.push(i);
  c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y);
}
const pieces = comps.filter((c) => c.area >= MIN_AREA).sort((a, b) => a.y0 - b.y0);
const pieceIds = new Set(pieces.map((p) => p.id));
console.log('componentes', comps.length, 'peças', pieces.length);

// Exporta uma camada RGBA recortada para um conjunto de pixels.
async function exportLayer(pixelSet, box, file) {
  const pad = 3;
  const left = Math.max(0, box.x0 - pad), top = Math.max(0, box.y0 - pad);
  const width = Math.min(W, box.x1 + pad + 1) - left, height = Math.min(H, box.y1 + pad + 1) - top;
  const mask = Buffer.alloc(width * height);
  for (const i of pixelSet) mask[((i / W) | 0) - top < 0 ? 0 : (((i / W) | 0) - top) * width + (i % W) - left] = 255;
  const soft = await sharp(mask, { raw: { width, height, channels: 1 } }).blur(0.6).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const o = y * width + x, i = (y + top) * W + (x + left);
      // alfa: máscara suave combinada com o brilho (bordas escuras ficam translúcidas, sem halo preto)
      const a = Math.min(soft[o] / 255, Math.min(1, lum(i) / 26 + (soft[o] > 250 ? 0.6 : 0)));
      for (let c = 0; c < 3; c++) out[o * 4 + c] = a > 0 ? Math.min(255, Math.round(data[i * 3 + c] / Math.max(a, 0.3))) : 0;
      out[o * 4 + 3] = Math.round(a * 255);
    }
  await sharp(out, { raw: { width, height, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(outDir, file));
  return { left, top, width, height };
}

fs.mkdirSync(outDir, { recursive: true });
const meta = [];
for (const [k, p] of pieces.entries()) {
  const file = `peca-${String(k + 1).padStart(2, '0')}.webp`;
  const box = await exportLayer(p.pixels, p, file);
  meta.push({ file, ...box, area: p.area });
}
// Farelos: todos os componentes pequenos numa camada só (imagem inteira).
const specks = [];
for (const c of comps) if (!pieceIds.has(c.id)) specks.push(...c.pixels);
specks.push(...specksList);
const sb = await exportLayer(specks, { x0: 0, y0: 0, x1: W - 1, y1: H - 1 }, 'farelos.webp');

const ts = `/**
 * Peças da imagem da abertura (gerado por split-pieces.mjs a partir de sushi-abertura.jpg, ${W}×${H}).
 * Posições em pixels da imagem original; o componente converte para %.
 */
export const heroPieces = {
  width: ${W},
  height: ${H},
  specks: { src: '/images/hero/pecas/farelos.webp', left: ${sb.left}, top: ${sb.top}, width: ${sb.width}, height: ${sb.height} },
  pieces: [
${meta.map((m) => `    { src: '/images/hero/pecas/${m.file}', left: ${m.left}, top: ${m.top}, width: ${m.width}, height: ${m.height} },`).join('\n')}
  ],
};
`;
fs.writeFileSync(tsFile, ts);
console.log(meta.map((m) => `${m.file} ${m.width}x${m.height} @${m.left},${m.top} área ${m.area}`).join('\n'));

// Prévia: peças coloridas por cima da imagem.
const colors = [[255, 60, 60], [60, 200, 255], [255, 210, 40], [120, 255, 120], [255, 120, 255], [255, 150, 60], [140, 140, 255], [60, 255, 210]];
const vis = Buffer.from(data);
for (const [k, p] of pieces.entries()) {
  const c = colors[k % colors.length];
  for (const i of p.pixels) for (let ch = 0; ch < 3; ch++) vis[i * 3 + ch] = Math.round(vis[i * 3 + ch] * 0.45 + c[ch] * 0.55);
}
await sharp(vis, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 75 }).toFile(preview);