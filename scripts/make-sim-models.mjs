/**
 * Gera os modelos 3D de SIMULAÇÃO (ilustrativos) em escala real, em metros.
 * Uso: node scripts/make-sim-models.mjs
 * Saída: public/models/sim-*.glb
 *
 * São formas simples (cilindros, esferas, caixas) que representam o tamanho
 * aproximado de cada tipo de prato. Serão substituídos por modelos reais
 * (escaneados) — veja docs/AR-3D.md.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/models');
fs.mkdirSync(OUT, { recursive: true });

const MATS = {
  ceramic: { c: [0.93, 0.93, 0.9], m: 0, r: 0.25 },
  black: { c: [0.015, 0.015, 0.017], m: 0.1, r: 0.28 },
  rice: { c: [0.88, 0.86, 0.78], m: 0, r: 0.7 },
  nori: { c: [0.02, 0.04, 0.03], m: 0, r: 0.5 },
  salmon: { c: [0.95, 0.36, 0.18], m: 0, r: 0.35 },
  tuna: { c: [0.55, 0.04, 0.07], m: 0, r: 0.35 },
  green: { c: [0.1, 0.4, 0.08], m: 0, r: 0.6 },
  wasabi: { c: [0.35, 0.6, 0.15], m: 0, r: 0.6 },
  ginger: { c: [0.9, 0.5, 0.5], m: 0, r: 0.6 },
  fried: { c: [0.7, 0.4, 0.1], m: 0, r: 0.8 },
  sauce: { c: [0.08, 0.03, 0.015], m: 0, r: 0.2 },
  canRed: { c: [0.62, 0.03, 0.04], m: 0.85, r: 0.3 },
  silver: { c: [0.8, 0.8, 0.82], m: 1, r: 0.3 },
  veg: { c: [0.15, 0.45, 0.1], m: 0, r: 0.6 },
  meat: { c: [0.5, 0.25, 0.08], m: 0, r: 0.7 },
};

class Builder {
  constructor() {
    this.parts = {}; // material -> {pos, nor, idx}
  }
  part(mat) {
    return (this.parts[mat] ??= { pos: [], nor: [], idx: [] });
  }
  /** Adiciona uma malha, aplicando rotação Y (ry) e translação. */
  add(mat, mesh, [tx, ty, tz], ry = 0) {
    const p = this.part(mat);
    const base = p.pos.length / 3;
    const c = Math.cos(ry), s = Math.sin(ry);
    const rot = (x, y, z) => [c * x + s * z, y, -s * x + c * z];
    for (let i = 0; i < mesh.pos.length; i += 3) {
      const [x, y, z] = rot(mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]);
      p.pos.push(x + tx, y + ty, z + tz);
      const [nx, ny, nz] = rot(mesh.nor[i], mesh.nor[i + 1], mesh.nor[i + 2]);
      p.nor.push(nx, ny, nz);
    }
    for (const i of mesh.idx) p.idx.push(base + i);
  }
}

/** Cilindro/cone (eixo Y), base em y=0. */
function cyl(rBottom, rTop, h, seg = 40, caps = true) {
  const pos = [], nor = [], idx = [];
  const slope = (rBottom - rTop) / h;
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
    const l = Math.hypot(1, slope);
    pos.push(cx * rBottom, 0, sz * rBottom); nor.push(cx / l, slope / l, sz / l);
    pos.push(cx * rTop, h, sz * rTop); nor.push(cx / l, slope / l, sz / l);
  }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  if (caps) {
    for (const [y, r, ny] of [[h, rTop, 1], [0, rBottom, -1]]) {
      if (r <= 0) continue;
      const c0 = pos.length / 3;
      pos.push(0, y, 0); nor.push(0, ny, 0);
      for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); nor.push(0, ny, 0); }
      for (let i = 0; i < seg; i++) ny > 0 ? idx.push(c0, c0 + 2 + i, c0 + 1 + i) : idx.push(c0, c0 + 1 + i, c0 + 2 + i);
    }
  }
  return { pos, nor, idx };
}

/** Elipsoide centrada na origem. */
function ell(rx, ry, rz, seg = 28, ring = 16) {
  const pos = [], nor = [], idx = [];
  for (let j = 0; j <= ring; j++) {
    const v = (j / ring) * Math.PI, sy = Math.cos(v), sr = Math.sin(v);
    for (let i = 0; i <= seg; i++) {
      const u = (i / seg) * Math.PI * 2, x = Math.cos(u) * sr, z = Math.sin(u) * sr;
      pos.push(x * rx, sy * ry, z * rz);
      const nx = x / rx, ny = sy / ry, nz = z / rz, l = Math.hypot(nx, ny, nz);
      nor.push(nx / l, ny / l, nz / l);
    }
  }
  for (let j = 0; j < ring; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  return { pos, nor, idx };
}

/** Caixa com base em y=0, centrada em x/z. */
function box(w, h, d) {
  const pos = [], nor = [], idx = [];
  const x = w / 2, z = d / 2;
  const faces = [
    [[-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [0, 0, 1]],
    [[x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z], [0, 0, -1]],
    [[x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z], [1, 0, 0]],
    [[-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z], [-1, 0, 0]],
    [[-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z], [0, 1, 0]],
    [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [0, -1, 0]],
  ];
  for (const f of faces) {
    const b = pos.length / 3;
    for (let k = 0; k < 4; k++) { pos.push(...f[k]); nor.push(...f[4]); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return { pos, nor, idx };
}

function writeGlb(name, builder) {
  const mats = Object.keys(builder.parts);
  const bufs = [], views = [], accs = [], prims = [];
  let off = 0;
  const push = (arr, Type, target) => {
    const b = Buffer.from(new Type(arr).buffer);
    const padded = Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
    views.push({ buffer: 0, byteOffset: off, byteLength: b.length, target });
    bufs.push(padded); off += padded.length;
    return views.length - 1;
  };
  for (const m of mats) {
    const p = builder.parts[m];
    const pv = push(p.pos, Float32Array, 34962), nv = push(p.nor, Float32Array, 34962), iv = push(p.idx, Uint32Array, 34963);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.pos.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p.pos[i + k]); max[k] = Math.max(max[k], p.pos[i + k]); }
    const a = accs.length;
    accs.push({ bufferView: pv, componentType: 5126, count: p.pos.length / 3, type: 'VEC3', min, max });
    accs.push({ bufferView: nv, componentType: 5126, count: p.nor.length / 3, type: 'VEC3' });
    accs.push({ bufferView: iv, componentType: 5125, count: p.idx.length, type: 'SCALAR' });
    prims.push({ attributes: { POSITION: a, NORMAL: a + 1 }, indices: a + 2, material: mats.indexOf(m) });
  }
  const bin = Buffer.concat(bufs);
  const json = {
    asset: { version: '2.0', generator: 'make-sim-models' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }],
    meshes: [{ primitives: prims }],
    materials: mats.map((m) => ({ name: m, pbrMetallicRoughness: { baseColorFactor: [...MATS[m].c, 1], metallicFactor: MATS[m].m, roughnessFactor: MATS[m].r } })),
    accessors: accs, bufferViews: views, buffers: [{ byteLength: bin.length }],
  };
  let js = Buffer.from(JSON.stringify(json));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const total = 12 + 8 + js.length + 8 + bin.length;
  const h = Buffer.alloc(12); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(total, 8);
  const c1 = Buffer.alloc(8); c1.writeUInt32LE(js.length, 0); c1.writeUInt32LE(0x4e4f534a, 4);
  const c2 = Buffer.alloc(8); c2.writeUInt32LE(bin.length, 0); c2.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(path.join(OUT, name), Buffer.concat([h, c1, js, c2, bin]));
  console.log(name, (total / 1024).toFixed(0) + ' KB');
}

/* ---------- Temaki: cone de alga ~19 cm sobre suporte ---------- */
{
  const b = new Builder();
  b.add('black', cyl(0.07, 0.07, 0.012, 48), [0, 0, 0]);
  b.add('black', cyl(0.026, 0.022, 0.05, 32), [0, 0.012, 0]);
  b.add('nori', cyl(0.012, 0.034, 0.19, 48, false), [0, 0.04, 0]);
  b.add('rice', cyl(0.0325, 0.0325, 0.004, 40), [0, 0.226, 0]);
  b.add('salmon', ell(0.03, 0.02, 0.026), [0, 0.242, 0]);
  b.add('tuna', ell(0.016, 0.012, 0.014), [0.012, 0.252, 0.008]);
  for (const [x, z] of [[-0.016, -0.008], [0.004, 0.014], [0.018, -0.012], [-0.006, 0.0]]) b.add('green', ell(0.006, 0.004, 0.012), [x, 0.258, z], x * 30);
  writeGlb('sim-temaki.glb', b);
}

/* ---------- Combinado: bandeja 40 x 22 cm com uramakis e niguiris ---------- */
{
  const b = new Builder();
  b.add('black', box(0.4, 0.02, 0.22), [0, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const x = -0.17 + i * 0.042;
    b.add('nori', cyl(0.0185, 0.0185, 0.03, 32, false), [x, 0.02, -0.048]);
    b.add('rice', cyl(0.0172, 0.0172, 0.031, 32), [x, 0.02, -0.048]);
    b.add(i % 2 ? 'tuna' : 'salmon', ell(0.009, 0.004, 0.009), [x, 0.052, -0.048]);
    b.add('rice', box(0.034, 0.026, 0.06), [x, 0.02, 0.05]);
    b.add(i % 2 ? 'salmon' : 'tuna', box(0.038, 0.007, 0.066), [x, 0.046, 0.05]);
  }
  b.add('wasabi', ell(0.012, 0.01, 0.012), [0.165, 0.025, -0.05]);
  b.add('ginger', ell(0.02, 0.01, 0.016), [0.165, 0.025, 0.045]);
  writeGlb('sim-combinado.glb', b);
}

/* ---------- Hot roll: prato 26 cm com 8 peças fritas ---------- */
{
  const b = new Builder();
  b.add('ceramic', cyl(0.12, 0.13, 0.018, 56), [0, 0, 0]);
  b.add('sauce', cyl(0.03, 0.032, 0.028, 32), [0, 0.018, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = Math.cos(a) * 0.078, z = Math.sin(a) * 0.078;
    b.add('fried', cyl(0.021, 0.021, 0.036, 32), [x, 0.018, z]);
    b.add('rice', cyl(0.016, 0.016, 0.002, 24), [x, 0.054, z]);
    b.add('salmon', ell(0.01, 0.004, 0.01), [x, 0.058, z]);
  }
  writeGlb('sim-hot.glb', b);
}

/* ---------- Bebida: lata 350 ml (6,6 x 11,5 cm) ---------- */
{
  const b = new Builder();
  b.add('canRed', cyl(0.03, 0.033, 0.11, 48), [0, 0.003, 0]);
  b.add('canRed', cyl(0.027, 0.03, 0.003, 48), [0, 0, 0]);
  b.add('silver', cyl(0.033, 0.03, 0.004, 48), [0, 0.113, 0]);
  b.add('silver', cyl(0.027, 0.027, 0.0015, 48), [0, 0.1165, 0]);
  writeGlb('sim-bebida.glb', b);
}

/* ---------- Prato (padrão): prato 26 cm com arroz, frango e legumes ---------- */
{
  const b = new Builder();
  b.add('ceramic', cyl(0.12, 0.13, 0.02, 56), [0, 0, 0]);
  b.add('rice', ell(0.058, 0.035, 0.058), [-0.045, 0.026, 0]);
  const pcs = [[0.055, -0.03, 0.4], [0.07, 0.01, 1.1], [0.045, 0.04, 2.0], [0.02, -0.06, 0.7], [0.03, 0.065, 1.6]];
  for (const [x, z, r] of pcs) b.add('meat', box(0.045, 0.022, 0.032), [x, 0.02, z], r);
  for (const [x, z] of [[-0.03, -0.075], [-0.07, 0.07], [0.0, 0.085]]) b.add('veg', ell(0.016, 0.014, 0.016), [x, 0.03, z]);
  b.add('sauce', ell(0.03, 0.003, 0.02), [0.03, 0.021, 0.0]);
  writeGlb('sim-prato.glb', b);
}
