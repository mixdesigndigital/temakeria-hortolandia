/**
 * Cadastra um modelo 3D REAL de um produto.
 *
 * Uso:
 *   npm run add:model -- "<nome ou id do produto>" <arquivo.glb> [--usdz arquivo.usdz] [--largura-cm 26]
 *
 * O que faz:
 *  - acha o produto pelo nome/id (src/data/products.ts);
 *  - copia o arquivo para public/models/<id>.glb (e .usdz);
 *  - LÊ as medidas do modelo e avisa se parecem erradas (escala);
 *  - registra em src/data/models.real.json (passa na frente da simulação).
 *
 * --largura-cm: corrige a escala informando o maior lado real do prato (em cm).
 * (A correção vale na tela 3D e no AR do Android/WebXR. Para iPhone/Scene Viewer,
 *  o ideal é exportar o arquivo já na escala certa.)
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const usdz = flag('--usdz');
const larguraCm = flag('--largura-cm');
const [query, glbPath] = args;
const die = (m) => {
  console.error('\n✖ ' + m + '\n');
  process.exit(1);
};
if (!query || !glbPath) die('Uso: npm run add:model -- "<produto>" <arquivo.glb> [--usdz arq.usdz] [--largura-cm 26]');
if (!fs.existsSync(glbPath)) die('Arquivo não encontrado: ' + glbPath);
if (usdz && !fs.existsSync(usdz)) die('Arquivo .usdz não encontrado: ' + usdz);

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const src = fs.readFileSync('src/data/products.ts', 'utf8');
const products = [...src.matchAll(/"id":\s*"([^"]+)",\s*"name":\s*"([^"]*)"/g)].map((m) => ({ id: m[1], name: m[2] }));
const q = norm(query);
let found = products.filter((p) => p.id === query);
if (!found.length) found = products.filter((p) => norm(p.name).includes(q) || p.id.includes(q));
if (!found.length) die(`Nenhum produto encontrado para "${query}".`);
if (found.length > 1) {
  console.log(`Mais de um produto combina com "${query}". Use o id exato:\n`);
  found.slice(0, 15).forEach((p) => console.log(`  ${p.id}   (${p.name})`));
  process.exit(1);
}
const product = found[0];

/* ---- lê as medidas do GLB (caixa que envolve o modelo, em metros) ---- */
const buf = fs.readFileSync(glbPath);
if (buf.readUInt32LE(0) !== 0x46546c67) die('Isso não é um arquivo .glb válido (exporte como "glTF Binary").');
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity], scaledNodes = false;
for (const n of gltf.nodes ?? []) if (n.scale || n.matrix) scaledNodes = true;
for (const mesh of gltf.meshes ?? []) for (const prim of mesh.primitives) {
  const acc = gltf.accessors?.[prim.attributes?.POSITION];
  if (!acc?.min || !acc?.max) continue;
  for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], acc.min[k]); max[k] = Math.max(max[k], acc.max[k]); }
}
const dim = min.map((v, k) => max[k] - v);
const hasDims = dim.every(Number.isFinite);

/* ---- copia e registra ---- */
fs.mkdirSync('public/models', { recursive: true });
const glbOut = `models/${product.id}.glb`;
fs.copyFileSync(glbPath, path.join('public', glbOut));
const entry = { glb: glbOut };
if (usdz) {
  entry.usdz = `models/${product.id}.usdz`;
  fs.copyFileSync(usdz, path.join('public', entry.usdz));
}

console.log(`\n✔ Produto: ${product.name}  (${product.id})`);
if (hasDims) {
  const [x, y, z] = dim.map((v) => v * 100);
  console.log(`  Medidas do arquivo: ${x.toFixed(1)} x ${z.toFixed(1)} cm de base, ${y.toFixed(1)} cm de altura`);
  const biggest = Math.max(x, z);
  if (larguraCm) {
    const s = Number(larguraCm) / biggest;
    if (!(s > 0) || !Number.isFinite(s)) die('--largura-cm inválido.');
    entry.scale = Number(s.toFixed(5));
    console.log(`  Escala ajustada x${entry.scale} para o maior lado ter ${larguraCm} cm.`);
  } else if (biggest < 3 || biggest > 120) {
    console.log(`  ⚠ ATENÇÃO: um prato com ${biggest.toFixed(1)} cm de lado parece estar na escala errada.`);
    console.log('    Refaça com --largura-cm <tamanho real do prato em cm>, ex.: --largura-cm 26');
  } else {
    console.log('  Escala parece plausível. Confira se bate com o prato real!');
  }
} else {
  console.log('  ⚠ Não consegui ler as medidas do arquivo. Confira o tamanho na tela do 3D.');
}
if (scaledNodes) console.log('  ⚠ O modelo tem escala embutida nos objetos; confira o tamanho na tela do 3D.');
if (!usdz) console.log('  ℹ Sem .usdz: no iPhone o cliente vê o 3D na tela, mas não a câmera em AR.');

const jsonPath = 'src/data/models.real.json';
const db = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : {};
db[product.id] = entry;
fs.writeFileSync(jsonPath, JSON.stringify(db, null, 2) + '\n');
console.log(`  Registrado em ${jsonPath}. Abra o produto no site e toque em "Veja este prato na sua mesa".\n`);
