import * as THREE from 'three';

export const stitches = ['cable', 'rib', 'seed', 'plain'] as const;
export type Stitch = (typeof stitches)[number];

const tau = Math.PI * 2;
const fract = (v: number) => v - Math.floor(v);

// One tile spans 12 wales and 16 courses. Work in stitch units so the
// raised pattern and the individual yarn loops stay registered at every zoom.
function loop(x: number, y: number) {
  const u = Math.abs(fract(x) - 0.5);
  const v = fract(y);
  const strand = u - (0.085 + 0.285 * v + 0.046 * Math.sin(v * Math.PI));
  const round = Math.sqrt(Math.max(0, 1 - (strand / 0.235) ** 2));
  const twist = Math.sin(tau * (strand * 4 + v * 2));
  return (
    round * (0.82 + 0.09 * twist + 0.09 * Math.sin(Math.PI * v)) * (0.82 + 0.18 * Math.cos((v - 0.5) * tau))
  );
}

function surface(kind: Stitch, x: number, y: number) {
  const knit = loop(x, y);
  if (kind === 'plain') return 0.32 + 0.61 * knit;
  if (kind === 'seed') {
    const offset = (Math.floor(y) % 2) * 0.5;
    const bead = Math.cos(tau * (x + offset)) * 0.5 + 0.5;
    const arc = Math.sin(Math.PI * fract(y)) ** 2;
    return 0.27 + 0.43 * bead * arc + 0.31 * loop(x + offset, y + 0.28 * bead);
  }
  const rib = 0.5 - 0.5 * Math.cos(Math.PI * x);
  if (kind === 'rib') return 0.16 + 0.34 * rib + 0.49 * knit;

  // Alternating over/under crossings, with a recessed channel and side ribs.
  const t = (tau * y) / 16;
  const center = 1.72 * Math.cos(t);
  const back = Math.sin(t) > 0 ? 1 : -1;
  const ground = Math.abs(x - 6) > 4.3;
  let height = ground ? 0.18 + 0.26 * rib + 0.43 * knit : 0.13 + 0.24 * loop(x, y + 0.5);
  for (const sign of [back, -back]) {
    const dx = x - 6 - sign * center;
    const slope = -sign * 0.675 * Math.sin(t);
    const edge = Math.max(0, Math.min(1, (1.77 - Math.abs(dx)) * 4));
    if (edge === 0) continue;
    const arch = Math.sqrt(Math.max(0, 1 - (dx / 1.77) ** 2));
    const yarn = loop(dx + 1.5, y + dx * slope * 0.72);
    const raised = sign === back ? 1 - 0.44 * Math.sin(t) ** 4 : 1;
    height += (raised * (0.21 + 0.38 * arch + 0.41 * yarn) - height) * edge;
  }
  return height;
}

export function knitMaps(kind: Stitch) {
  const size = 384,
    n = size * size;
  const field = new Float32Array(n);
  const color = new Uint8Array(n * 4),
    normal = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = ((i % size) * 12) / size,
      y = (Math.floor(i / size) * 16) / size;
    field[i] = surface(kind, x, y);
  }
  const sample = (x: number, y: number) => field[((y + size) % size) * size + ((x + size) % size)];
  let seed = 197;
  for (let i = 0; i < n; i++) {
    const x = i % size,
      y = Math.floor(i / size),
      k = i * 4;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const fuzz = seed / 4294967296 - 0.5;
    const v = Math.min(255, Math.round(58 + 210 * field[i] + fuzz * 24));
    color[k] = color[k + 1] = color[k + 2] = v;
    const dx = (sample(x - 2, y) - sample(x + 2, y)) * 1.6 + (sample(x - 7, y) - sample(x + 7, y)) * 0.65;
    const dy = (sample(x, y - 2) - sample(x, y + 2)) * 1.45;
    const scale = 127 / Math.hypot(dx, dy, 1);
    normal[k] = 128 + dx * scale;
    normal[k + 1] = 128 + dy * scale;
    normal[k + 2] = 128 + scale;
    color[k + 3] = normal[k + 3] = 255;
  }
  function texture(data: typeof color) {
    const tex = new THREE.DataTexture(data, size, size);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }
  return { map: texture(color), normalMap: texture(normal) };
}
