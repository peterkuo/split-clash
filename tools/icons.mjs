// Original Split Clash icon artwork: opposing terracotta and forest halves with a clean lightning split mark.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n >>> 0);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function mix(a, b, t) {
  const c = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c)
  ];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToPoly(px, py, poly) {
  let minD = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = distToSegment(px, py, poly[j][0], poly[j][1], poly[i][0], poly[i][1]);
    if (d < minD) minD = d;
  }
  return pointInPoly(px, py, poly) ? -minD : minD;
}

const PAPER = [245, 243, 236];   // #f5f3ec
const TOP_COL = [180, 76, 47];   // #b44c2f terracotta
const BOT_COL = [31, 92, 74];    // #1f5c4a forest teal
const INK = [44, 56, 47];        // #2c382f
const BOLT = [255, 254, 249];    // #fffef9
const GOLD = [234, 179, 8];      // subtle spark accent

const boltPoly = [
  [0.535, 0.31],
  [0.39, 0.525],
  [0.492, 0.525],
  [0.465, 0.69],
  [0.61, 0.475],
  [0.508, 0.475]
];

function sample(u, v) {
  // Slight organic diagonal split around the center for kinetic balance.
  const splitY = 0.5 + (0.5 - u) * 0.11;
  const distSplit = v - splitY;

  let col = distSplit < 0 ? TOP_COL : BOT_COL;

  // Soft inner frame border.
  const margin = 0.085;
  const r = 0.14;
  const qx = Math.max(Math.abs(u - 0.5) - (0.5 - margin - r), 0);
  const qy = Math.max(Math.abs(v - 0.5) - (0.5 - margin - r), 0);
  const cardDist = Math.hypot(qx, qy) - r;
  if (cardDist > 0) {
    return PAPER;
  }

  // Crisp opposing tap rings (minimalist solid target buttons facing each player).
  const topRing = Math.abs(Math.hypot(u - 0.5, v - 0.21) - 0.062);
  if (topRing < 0.011 && distSplit < -0.025) {
    col = mix(BOLT, col, clamp((topRing - 0.008) / 0.003, 0, 1));
  }
  const botRing = Math.abs(Math.hypot(u - 0.5, v - 0.79) - 0.062);
  if (botRing < 0.011 && distSplit > 0.025) {
    col = mix(BOLT, col, clamp((botRing - 0.008) / 0.003, 0, 1));
  }

  // Center dividing ribbon.
  const absSplit = Math.abs(distSplit);
  if (absSplit < 0.026) {
    col = PAPER;
  } else if (absSplit < 0.032) {
    col = mix(INK, col, (absSplit - 0.026) / 0.006);
  }

  // Central medallion behind the lightning bolt.
  const centerDist = Math.hypot(u - 0.5, v - 0.5);
  if (centerDist < 0.195) {
    col = centerDist > 0.175 ? PAPER : INK;
  }

  // Crisp pure white lightning bolt.
  const boltD = distToPoly(u, v, boltPoly);
  if (boltD < 0.003) {
    col = BOLT;
  }

  // Crisp outer edge line on card.
  if (cardDist > -0.008) {
    col = mix(INK, col, clamp((-cardDist) / 0.008, 0, 1));
  }

  return col;
}

mkdirSync('icons', { recursive: true });
const sub = 3; // 3x3 supersampling for clean anti-aliased edges
for (const n of [180, 192, 512]) {
  const raw = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    raw[y * (n * 3 + 1)] = 0;
    for (let x = 0; x < n; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < sub; sy++) {
        const v = (y + (sy + 0.5) / sub) / n;
        for (let sx = 0; sx < sub; sx++) {
          const u = (x + (sx + 0.5) / sub) / n;
          const c = sample(u, v);
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const off = y * (n * 3 + 1) + 1 + x * 3;
      raw[off] = Math.round(r / (sub * sub));
      raw[off + 1] = Math.round(g / (sub * sub));
      raw[off + 2] = Math.round(b / (sub * sub));
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated Split Clash PNG icons (180, 192, 512).');
