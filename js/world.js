'use strict';
// ---------- the continent: 1000 × 500 km, full detail anywhere ----------
// Coordinates here are in km, x west→east, y north→south. Nothing is stored: everything is computed from the seed,
// so the same seed always gives exactly the same land. Battle maps are cut-outs of this (terrain.js).
//   Meridia — fixed: seed and layout never change (south coast, central plains, an east–west range, desert north,
//             swamps east). Arenas (arenas.js) are locked to it; bump VERSION only with new arena data.
//   Random  — new land every time it is chosen; free placement only.
const WG = {
  VERSION: 1,
  SX: 1000, SY: 500,
  CG: 2,            // coarse grid (km) for rivers, lakes and settlement placement
  RG: 4,            // routing grid (km) for the highway network
  MERIDIA_SEED: 1871,
  CONTINENTS: [
    { name: 'Meridia', kind: 1, note: 'The fixed continent: south coast, central plains, a mountain range with desert beyond it, swamps in the east' },
    { name: 'Random', kind: 0, note: 'A new continent every time you pick it' },
  ],
  TERRAINS: [
    { name: 'Random', note: 'Anywhere on the continent' },
    { name: 'Coastal', note: 'Sea along one flank, with beaches and headlands' },
    { name: 'Plains', note: 'Open farmland with low rises; long sightlines' },
    { name: 'Hills', note: 'Rolling hills and valleys; plenty of reverse slopes' },
    { name: 'Mountains', note: 'High ridges and passes; roads and valleys matter' },
    { name: 'Forest', note: 'Heavy woodland; short sightlines, infantry country' },
    { name: 'Desert', note: 'Sand and dunes; vehicles slower off-road, almost no cover' },
    { name: 'Snow', note: 'High snowfields; everything moves slowly off the roads' },
    { name: 'Swamp', note: 'Marsh and ponds; vehicles bog down, roads are everything' },
    { name: 'City', note: 'The fight is in and around a city' },
  ],
  seed: null, kind: 0,
};

WG.init = function (seed, kind) {
  kind = kind || 0;
  if (WG.seed === seed && WG.kind === kind) return;
  WG.seed = seed; WG.kind = kind;
  const n = i => U.noise(seed * 11 + kind * 5 + 100 + i);
  WG.n = Array.from({ length: 16 }, (_, i) => n(i));
  // local detail noises (metres scale), shared by the continent map and battle maps
  WG.d1 = U.noise(seed); WG.d2 = U.noise(seed * 7 + 3); WG.d3 = U.noise(seed * 13 + 5);
  WG.img = null;
  const t0 = performance.now();
  WG.buildCoarse();
  WG.buildHydrology();
  WG.makeSettlements();
  WG.buildHighways();
  WG.lanes = [];
  if (kind === 1 && typeof ARENAS !== 'undefined' && ARENAS.version === WG.VERSION) WG.lanes = ARENAS.lanes;
  WG.buildMs = Math.round(performance.now() - t0);
};

// ---------------- fields ----------------
// L land (>0) / sea (<0), M mountains, H hilliness, F forest, A aridity (desert), S swamp — all 0-1 except L
WG.sample = function (X, Y) { return WG.kind === 1 ? WG.sampleMeridia(X, Y) : WG.sampleRandom(X, Y); };

WG.sampleRandom = function (X, Y) {
  const n = WG.n;
  const e = Math.min(X, Y, WG.SX - X, WG.SY - Y) / WG.SY;
  const L = n[0](X / 170, Y / 170, 5, 0.5) - 0.47 + (e < 0.1 ? (e - 0.1) * 2.5 : 0) + (n[1](X / 9, Y / 9, 3, 0.5) - 0.5) * 0.07;
  const k = n[2](X / 210, Y / 210, 3, 0.5), ridge = 1 - Math.abs(n[3](X / 45, Y / 45, 4, 0.5) * 2 - 1);
  const M = U.clamp((k - 0.5) * 5, 0, 1) * (0.35 + 0.65 * ridge) * U.clamp(L * 10, 0, 1);
  const H = U.clamp((n[4](X / 35, Y / 35, 3, 0.5) - 0.32) * 2.8, 0, 1);
  const A = U.clamp((n[6](X / 150, Y / 150, 4, 0.5) - 0.58) * 5, 0, 1) * U.clamp(1 - M * 1.5, 0, 1);
  const S = U.clamp((n[7](X / 45, Y / 45, 3, 0.5) - 0.55) * 5, 0, 1) * U.clamp(1 - L * 6, 0, 1) * U.clamp(1 - M * 5 - H, 0, 1) * (1 - A);
  const F = U.clamp((n[5](X / 80, Y / 80, 4, 0.5) - 0.3) * 2.5, 0, 1) * (1 - A);
  return { L, M, H, F, A, S };
};

WG.sampleMeridia = function (X, Y) {
  const n = WG.n;
  // south coast: bays, headlands and the odd peninsula
  const coastY = 425 + (n[0](X / 120, 0.3, 3, 0.5) - 0.5) * 100 + (n[1](X / 22, 0.7, 3, 0.5) - 0.5) * 26;
  const Lc = (coastY - Y) / 90 + (n[1](X / 7, Y / 7, 2, 0.5) - 0.5) * 0.04;
  // the range: a meandering east–west spine with a varying width, passes, and ends that fade out
  const ridgeY = 175 + (n[2](X / 260, 5.1, 3, 0.5) - 0.5) * 130 + (n[3](X / 60, 3.3, 2, 0.5) - 0.5) * 34;
  const w = 34 + n[4](X / 90, 1.7, 2, 0.5) * 34;
  const d = (Y - ridgeY) / w, prof = Math.exp(-d * d * 1.4);
  const r1 = 1 - Math.abs(n[5](X / 26, Y / 26, 4, 0.5) * 2 - 1), r2 = 1 - Math.abs(n[12](X / 8, Y / 8, 3, 0.5) * 2 - 1);
  const pt = U.clamp((n[6](X / 45, Y / 45, 2, 0.5) - 0.3) * 2.5, 0, 1), pass = 0.55 + 0.45 * pt * pt * (3 - 2 * pt); // lower saddles: the passes
  const ends = U.clamp(Math.min(X, WG.SX - X) / 90, 0, 1);
  const M = U.clamp(prof * (0.3 + 0.5 * r1 * r1 + 0.25 * r2) * pass * ends * 1.45, 0, 1);
  // foothills either side of the range; the central plains between foothills and coast stay gentle
  const hb = Math.exp(-Math.pow(Math.abs(d) - 1.35, 2) * 1.1) * ends;
  const H = U.clamp(0.12 + 0.75 * hb + (n[7](X / 30, Y / 30, 3, 0.5) - 0.5) * 0.9, 0, 1);
  // desert in the rain shadow north of the range
  const A = U.clamp((ridgeY - w * 0.8 - Y) / 40 + (n[8](X / 70, Y / 70, 3, 0.5) - 0.5) * 0.9, 0, 1);
  // swamps in the low east, between the foothills and the coast
  const S = U.clamp((X - 740 + (n[9](Y / 50, 2.2, 2, 0.5) - 0.5) * 80) / 70, 0, 1)
    * U.clamp((Y - ridgeY - w * 1.9) / 35, 0, 1) * U.clamp(1 - M * 5, 0, 1)
    * U.clamp(0.4 + (n[10](X / 35, Y / 35, 3, 0.5) - 0.5) * 2.2 + U.clamp(1 - Lc * 3, 0, 1) * 0.4, 0, 1);
  const F = U.clamp((n[11](X / 80, Y / 80, 4, 0.5) - 0.32) * 2.5 + hb * 0.3 - (1 - hb) * 0.15, 0, 1) * (1 - A);
  // elevation: low coastal strip, a raised interior, the desert a plateau
  const L = Lc < 0.25 ? Lc : 0.25 + (Lc - 0.25) * 0.08 + A * 0.08;
  return { L, M, H, F, A, S };
};

// ---------------- height (metres) ----------------
// detail: 0-1 local relief at world metres (xm, ym); fixed normalisation so every map agrees with every other
WG.detail = function (xm, ym) {
  const b = WG.d1(xm / 1500, ym / 1500, 5, 0.5);
  const rd = 1 - Math.abs(WG.d3(xm / 800, ym / 800, 3, 0.5) * 2 - 1);
  const v = Math.pow(b, 1.6) + rd * rd * 0.25 + WG.d2(xm / 300, ym / 300, 2, 0.5) * 0.05;
  return U.clamp((v - 0.12) / 0.85, 0, 1);
};
WG.relief = s => 40 + 160 * s.H + 800 * s.M;
// height from fields and detail; below 0 is sea
WG.heightOf = function (s, vn) {
  if (s.L < 0) return s.L * 400 - 1;
  const sh = U.clamp(s.L / 0.04, 0, 1), sf = sh * sh * (3 - 2 * sh); // flatter near the shore: beaches
  return 1 + s.L * 500 + vn * (1 - s.S * 0.85) * WG.relief(s) * sf;
};
WG.heightAt = (X, Y) => WG.heightOf(WG.sample(X, Y), WG.detail(X * 1000, Y * 1000));

// ---------------- coarse grid ----------------
WG.buildCoarse = function () {
  const G = WG.CG, NX = WG.SX / G, NY = WG.SY / G, N = NX * NY;
  const mk = () => new Float32Array(N);
  const c = WG.C = { NX, NY, L: mk(), M: mk(), H: mk(), F: mk(), A: mk(), S: mk(), h: mk() };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, s = WG.sample((i + 0.5) * G, (j + 0.5) * G);
    c.L[k] = s.L; c.M[k] = s.M; c.H[k] = s.H; c.F[k] = s.F; c.A[k] = s.A; c.S[k] = s.S;
    c.h[k] = WG.heightOf(s, 0.5); // smooth landform: what water and highways follow
  }
};
WG.cIdx = (X, Y) => U.clamp((Y / WG.CG) | 0, 0, WG.C.NY - 1) * WG.C.NX + U.clamp((X / WG.CG) | 0, 0, WG.C.NX - 1);
// bilinear lookup of a coarse field at (X, Y) km
WG.cField = function (f, X, Y) {
  const C = WG.C, gx = U.clamp(X / WG.CG - 0.5, 0, C.NX - 1.001), gy = U.clamp(Y / WG.CG - 0.5, 0, C.NY - 1.001);
  const i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * C.NX + i, a = C[f];
  return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + C.NX] * (1 - u) + a[k + C.NX + 1] * u) * v;
};

// ---------------- rivers and lakes ----------------
// priority-flood from the sea and the map edge: gives filled lake levels and a drainage tree in one pass
WG.buildHydrology = function () {
  const C = WG.C, NX = C.NX, NY = C.NY, N = NX * NY;
  const filled = new Float32Array(N), down = new Int32Array(N).fill(-1), seen = new Uint8Array(N), order = new Int32Array(N);
  const heap = new Heap();
  for (let k = 0; k < N; k++) {
    const i = k % NX, j = (k / NX) | 0;
    if (C.L[k] < 0 || i === 0 || j === 0 || i === NX - 1 || j === NY - 1) { seen[k] = 1; filled[k] = C.h[k]; heap.push(k, C.h[k]); }
  }
  let on = 0;
  const D8 = [-1, 1, -NX, NX, -NX - 1, -NX + 1, NX - 1, NX + 1];
  while (heap.size) {
    const k = heap.pop(); order[on++] = k;
    const i = k % NX;
    for (const d of D8) {
      const m = k + d;
      if (m < 0 || m >= N || seen[m]) continue;
      const mi = m % NX; if (Math.abs(mi - i) > 1) continue;
      seen[m] = 1; down[m] = k;
      filled[m] = Math.max(C.h[m], filled[k] + 0.02);
      heap.push(m, filled[m]);
    }
  }
  // flow: rain falls everywhere except the desert, more on the mountains; sum it downstream
  const acc = new Float32Array(N);
  for (let q = on - 1; q >= 0; q--) {
    const k = order[q];
    if (C.L[k] < 0) continue;
    acc[k] += 1 - 0.95 * C.A[k] + C.M[k] * 0.6;
    if (down[k] >= 0) acc[down[k]] += acc[k];
  }
  const lake = new Uint8Array(N);
  for (let k = 0; k < N; k++) if (C.L[k] >= 0 && filled[k] - C.h[k] > 8 && C.A[k] < 0.35 && C.M[k] < 0.5) lake[k] = 1; // deserts have dry basins
  C.filled = filled; C.down = down; C.acc = acc; C.lake = lake;
  // rivers: trace downstream from every source cell above the threshold until the sea, a lake, the edge or a joined river
  const RIV = 40, isR = k => C.L[k] >= 0 && acc[k] >= RIV && C.A[k] < 0.55;
  const hasUp = new Uint8Array(N);
  for (let k = 0; k < N; k++) if (isR(k) && down[k] >= 0) hasUp[down[k]] = 1;
  const done = new Uint8Array(N);
  WG.rivers = [];
  const G = WG.CG;
  for (let k = 0; k < N; k++) {
    if (!isR(k) || hasUp[k]) continue;
    const pts = [];
    let c = k;
    while (c >= 0) {
      pts.push({ x: (c % NX + 0.5) * G, y: (((c / NX) | 0) + 0.5) * G, q: acc[c], lv: filled[c] });
      if (done[c] || C.L[c] < 0 || lake[c]) break;
      done[c] = 1; c = down[c];
    }
    if (pts.length >= 3) WG.rivers.push(pts);
  }
  // spatial buckets (25 km) so battle maps can find nearby rivers quickly
  WG.riverBuckets = WG.bucketLines(WG.rivers);
};
WG.bucketLines = function (lines) {
  const B = new Map(), S = 25;
  lines.forEach((ln, li) => {
    for (const p of ln) { const key = ((p.x / S) | 0) + ',' + ((p.y / S) | 0); if (!B.has(key)) B.set(key, new Set()); B.get(key).add(li); }
  });
  return B;
};
WG.linesNear = function (lines, buckets, x0, y0, x1, y1) {
  const S = 25, out = new Set();
  for (let by = Math.floor(y0 / S) - 1; by <= Math.floor(y1 / S) + 1; by++)
    for (let bx = Math.floor(x0 / S) - 1; bx <= Math.floor(x1 / S) + 1; bx++) {
      const s = buckets.get(bx + ',' + by); if (s) for (const li of s) out.add(li);
    }
  return [...out].map(i => lines[i]);
};
WG.riverDist = function (X, Y) { // distance (km) to the nearest river cell, coarse
  const C = WG.C, i0 = (X / WG.CG) | 0, j0 = (Y / WG.CG) | 0;
  let best = 99;
  for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
    const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= C.NX || j >= C.NY) continue;
    const k = j * C.NX + i; if (C.acc[k] >= 40 && C.L[k] >= 0 && C.A[k] < 0.55) best = Math.min(best, Math.hypot(di, dj) * WG.CG);
  }
  return best;
};

// ---------------- settlements ----------------
WG.suit = function (k) {
  const C = WG.C;
  if (C.L[k] < 0.012 || C.M[k] > 0.3 || C.lake[k]) return -1;
  const X = (k % C.NX + 0.5) * WG.CG, Y = (((k / C.NX) | 0) + 0.5) * WG.CG;
  const rd = WG.riverDist(X, Y);
  return (1 - C.H[k] * 0.6) * (1 - C.A[k] * 0.75) * (1 - C.S[k] * 0.8) - C.M[k] * 2
    + (rd < 3 ? 0.45 * Math.min(1, Math.log10(1 + C.acc[k]) / 2.5) + 0.15 : 0) + (C.L[k] < 0.05 ? 0.4 : 0);
};
WG.makeSettlements = function () {
  const C = WG.C, r = U.rng(WG.seed * 5 + WG.kind * 13 + 7), N = C.NX * C.NY;
  const cand = [];
  for (let k = 0; k < N; k++) { const s = WG.suit(k); if (s > 0.2) cand.push({ k, s: s + r() * 0.35 }); }
  cand.sort((a, b) => b.s - a.s);
  const out = [];
  const place = (n, spacing, rank) => {
    for (const c of cand) {
      if (out.filter(o => o.rank === rank).length >= n) break;
      const X = (c.k % C.NX + 0.2 + r() * 0.6) * WG.CG, Y = (((c.k / C.NX) | 0) + 0.2 + r() * 0.6) * WG.CG;
      if (out.some(o => Math.hypot(o.x - X, o.y - Y) < (o.rank === 0 ? Math.max(spacing, 40) : spacing))) continue;
      out.push({ x: X, y: Y, rank, desert: C.A[c.k] > 0.6 });
    }
  };
  place(5, 90, 0); place(14, 45, 1); place(110, 18, 2);
  for (const c of out) {
    c.r = ([900, 600, 300][c.rank]) * (c.desert ? 0.75 : 1) * (0.85 + r() * 0.3); // radius on the battle map, metres
    c.name = WG.cityName(r); c.kind = ['city', 'city', 'town'][c.rank];
  }
  WG.towns = out;
  WG.cities = out.filter(c => c.rank < 2);
};
WG.cityName = function (r) {
  const A = ['Vel', 'Kar', 'Os', 'Brun', 'Tal', 'Mer', 'Dra', 'Lor', 'Sten', 'Hav', 'Ard', 'Kol', 'Ren', 'Vos', 'Gral', 'Ister', 'Mar', 'Sol', 'Tor', 'Wen', 'Al', 'Bel', 'Cor', 'Dun', 'Esk', 'Fal', 'Gor', 'Hol', 'Jar', 'Lin'];
  const B = ['an', 'e', 'o', 'i', 'a', 'en', 'ar', 'is', ''];
  const C = ['grad', 'burg', 'mark', 'port', 'stad', 'ova', 'heim', 'ice', 'rin', 'dal', 'mor', 'vik', 'esh', 'ford', 'ach', 'au', 'ow'];
  return A[(r() * A.length) | 0] + B[(r() * B.length) | 0] + C[(r() * C.length) | 0];
};
// villages: one chance per 2.5 km lattice cell, decided by a hash of the cell — so any area can be filled in on demand
WG.hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + (WG.seed + s) * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
WG.VLAT = 1.6;
WG.villagesIn = function (x0, y0, x1, y1) {
  const out = [], L = WG.VLAT;
  for (let j = Math.floor(y0 / L); j <= Math.floor(y1 / L); j++) for (let i = Math.floor(x0 / L); i <= Math.floor(x1 / L); i++) {
    const X = (i + 0.15 + 0.7 * WG.hash(i, j, 1)) * L, Y = (j + 0.15 + 0.7 * WG.hash(i, j, 2)) * L;
    if (X < x0 || X > x1 || Y < y0 || Y > y1 || X < 1 || Y < 1 || X > WG.SX - 1 || Y > WG.SY - 1) continue;
    const s = WG.sample(X, Y);
    if (s.L < 0.01 || s.M > 0.45) continue;
    const k = WG.cIdx(X, Y);
    if (WG.C.lake[k]) continue;
    const rd = WG.riverDist(X, Y);
    const suit = (1 - s.H * 0.5) * (1 - s.A * 0.85) * (1 - s.S * 0.6) * (1 - s.M * 1.6) + (rd < 3 ? 0.25 : 0) + (s.L < 0.05 ? 0.15 : 0);
    if (WG.hash(i, j, 3) > suit * 0.9) continue;
    if (WG.towns.some(t => Math.hypot(t.x - X, t.y - Y) < (t.r / 1000) + 2)) continue;
    const hr = U.rng((i * 7919 + j * 104729 + WG.seed * 31) >>> 0);
    out.push({ x: X, y: Y, r: (75 + WG.hash(i, j, 4) * 85) * (s.A > 0.6 ? 0.7 : 1), name: WG.cityName(hr), kind: 'village', rank: 3 });
  }
  return out;
};

// ---------------- highways ----------------
// A* on a 4 km grid between cities and towns; later links reuse earlier roads, so trunk routes form naturally
WG.buildHighways = function () {
  const R = WG.RG, NX = WG.SX / R, NY = WG.SY / R, N = NX * NY, C = WG.C;
  const h = new Float32Array(N), cost = new Float32Array(N), used = new Uint8Array(N);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const X = (i + 0.5) * R, Y = (j + 0.5) * R, k = j * NX + i, ck = WG.cIdx(X, Y);
    h[k] = C.h[ck];
    cost[k] = C.L[ck] < 0 ? Infinity : 1 + C.M[ck] * 6 + C.S[ck] * 3 + C.A[ck] * 0.4 + (C.lake[ck] ? 25 : 0) + (C.acc[ck] >= 40 ? 1.2 : 0);
  }
  const idx = (X, Y) => U.clamp((Y / R) | 0, 0, NY - 1) * NX + U.clamp((X / R) | 0, 0, NX - 1);
  const route = (a, b) => {
    const s = idx(a.x, a.y), g = idx(b.x, b.y), gx = g % NX, gy = (g / NX) | 0;
    const best = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const heap = new Heap(); best[s] = 0; heap.push(s, 0);
    while (heap.size) {
      const c = heap.pop(); if (c === g) break; if (closed[c]) continue; closed[c] = 1;
      const cx = c % NX, cy = (c / NX) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= NX || ny >= NY) continue;
        const m = ny * NX + nx; if (closed[m] || cost[m] === Infinity) continue;
        const len = dx && dy ? 1.414 : 1, climb = Math.abs(h[m] - h[c]) / (R * 1000) * 400;
        const nc = best[c] + ((cost[m] + cost[c]) / 2 * (used[m] ? 0.35 : 1) + climb) * len;
        if (nc < best[m]) { best[m] = nc; came[m] = c; heap.push(m, nc + Math.hypot(nx - gx, ny - gy) * 0.35); }
      }
    }
    if (came[g] < 0) return null;
    const out = []; let c = g;
    while (c >= 0) { used[c] = 1; out.push({ x: (c % NX + 0.5) * R, y: (((c / NX) | 0) + 0.5) * R }); c = came[c]; }
    out.reverse(); out[0] = { x: a.x, y: a.y }; out[out.length - 1] = { x: b.x, y: b.y };
    return out;
  };
  const T2 = WG.towns, edges = new Set(), list = [];
  const link = (i, j, cls) => { const key = i < j ? i + '-' + j : j + '-' + i; if (edges.has(key)) return; edges.add(key); list.push([i, j, cls]); };
  const near = (i, filt, n, max) => T2.map((t, j) => [j, Math.hypot(t.x - T2[i].x, t.y - T2[i].y)]).filter(([j, d]) => j !== i && d < max && filt(T2[j])).sort((a, b) => a[1] - b[1]).slice(0, n);
  T2.forEach((t, i) => { if (t.rank < 2) for (const [j] of near(i, o => o.rank < 2, 3, 320)) link(i, j, 'highway'); });
  T2.forEach((t, i) => { for (const [j] of near(i, () => true, 2, 90)) link(i, j, t.rank < 2 && T2[j].rank < 2 ? 'highway' : 'road'); });
  list.sort((a, b) => (a[2] === 'highway' ? 0 : 1) - (b[2] === 'highway' ? 0 : 1));
  WG.roads = [];
  for (const [i, j, cls] of list) {
    const p = route(T2[i], T2[j]);
    if (!p) continue;
    const pts = WG.simplify(p);
    pts.cls = cls;
    WG.roads.push(pts);
  }
  WG.roadBuckets = WG.bucketLines(WG.roads);
};
// Chaikin smoothing that keeps extra per-point values (flow, level)
WG.smooth = function (p, n) {
  for (let it = 0; it < (n || 2); it++) {
    if (p.length < 3) return p;
    const o = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1], m = (t) => { const q = {}; for (const k in a) q[k] = a[k] * (1 - t) + b[k] * t; return q; };
      o.push(m(0.25), m(0.75));
    }
    o.push(p[p.length - 1]); p = o;
  }
  return p;
};
WG.simplify = function (p) {
  if (p.length < 3) return p.slice();
  const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = o[o.length - 1], b = p[i], c = p[i + 1];
    if (Math.abs((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) > 1e-6) o.push(b);
  }
  o.push(p[p.length - 1]);
  return o;
};

// ---------------- choosing where to fight (free placement) ----------------
// a map window: centre (cx, cy) km, size w × h km, rot 0 (sides west/east) or 90 (sides north/south)
// rotation: 0 = sides west/east, 90 = north/south, 180 / 270 = the same with the sides swapped.
// WG.rot turns local offsets (u right, v down, km) into continent offsets; WG.unrot is the inverse
WG.rot = (u, v, rot) => rot === 90 ? [-v, u] : rot === 180 ? [-u, -v] : rot === 270 ? [v, -u] : [u, v];
WG.unrot = (dx, dy, rot) => rot === 90 ? [dy, -dx] : rot === 180 ? [-dx, -dy] : rot === 270 ? [-dy, dx] : [dx, dy];
WG.win = (cx, cy, w, h, rot) => rot === 90 || rot === 270 ? { x0: cx - h / 2, y0: cy - w / 2, x1: cx + h / 2, y1: cy + w / 2 } : { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
WG.assess = function (cx, cy, w, h, rot) {
  const n = 12;
  let sea = 0, edgeSea = 0, edgeN = 0, M = 0, H = 0, F = 0, A = 0, S = 0, land = 0;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = (i / n - 0.5) * w, v = (j / n - 0.5) * h;
    const [du, dv] = WG.rot(u, v, rot), X = cx + du, Y = cy + dv;
    const s = WG.sample(X, Y);
    const edge = i <= 2 || i >= n - 2; // deployment strips
    if (edge) edgeN++;
    if (s.L < 0) { sea++; if (edge) edgeSea++; continue; }
    land++; M += s.M; H += s.H; F += s.F; A += s.A; S += s.S;
  }
  const tot = (n + 1) * (n + 1);
  land = Math.max(1, land);
  return { sea: sea / tot, edgeSea: edgeSea / edgeN, M: M / land, H: H / land, F: F / land, A: A / land, S: S / land };
};
WG.okSea = a => a.sea <= 0.3 && a.edgeSea <= 0.2;
WG.fits = function (t, a) {
  if (!WG.okSea(a)) return false;
  switch (t) {
    case 1: return a.sea >= 0.07;
    case 2: return a.sea === 0 && a.M < 0.08 && a.H < 0.35 && a.F < 0.45 && a.A < 0.3 && a.S < 0.25;
    case 3: return a.sea === 0 && a.M < 0.2 && a.H > 0.6 && a.A < 0.5;
    case 4: return a.sea === 0 && a.M > 0.45 && a.M < 0.7;
    case 5: return a.sea === 0 && a.M < 0.35 && a.F > 0.7 && a.A < 0.2 && a.S < 0.3;
    case 6: return a.sea === 0 && a.A > 0.8 && a.M < 0.3;
    case 7: return a.sea === 0 && a.M > 0.72;
    case 8: return a.S > 0.6;
    default: return true;
  }
};
WG.score = (t, a) => [1, a.sea, 1 - a.M - a.H, a.H - a.M, a.M, a.F, a.A, a.M, a.S, 1][t];
WG.inBounds = (cx, cy, w, h, rot) => { const b = WG.win(cx, cy, w, h, rot); return b.x0 >= 1 && b.y0 >= 1 && b.x1 <= WG.SX - 1 && b.y1 <= WG.SY - 1; };
// random spot of terrain type t for a w × h km map (rot 90: laid north–south); returns { x, y } = centre in km (0.1 km steps)
WG.pick = function (t, w, h, rnd, rot) {
  rnd = rnd || Math.random; rot = rot || 0;
  const bw = rot === 90 ? h : w, bh = rot === 90 ? w : h; // its footprint on the continent
  const r1 = v => Math.round(v * 10) / 10;
  if (t === 9) {
    const order = WG.cities.concat(WG.towns.filter(c => c.rank === 2)).map(c => [c.rank + rnd() * 1.6, c]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
    for (const c of order) for (let k = 0; k < 12; k++) {
      const cx = r1(c.x + (k ? (rnd() - 0.5) * bw * 0.4 : 0)), cy = r1(c.y + (k ? (rnd() - 0.5) * bh * 0.4 : 0));
      if (WG.inBounds(cx, cy, w, h, rot) && WG.okSea(WG.assess(cx, cy, w, h, rot))) return { x: cx, y: cy, ok: true };
    }
  }
  let best = null, bs = -Infinity;
  for (let k = 0; k < 4000; k++) {
    const cx = r1(bw / 2 + 1 + rnd() * (WG.SX - bw - 2)), cy = r1(bh / 2 + 1 + rnd() * (WG.SY - bh - 2));
    const a = WG.assess(cx, cy, w, h, rot);
    if (WG.fits(t, a)) return { x: cx, y: cy, ok: true };
    if (WG.okSea(a)) { const sc = WG.score(t, a); if (sc > bs) { bs = sc; best = { x: cx, y: cy, ok: false }; } }
  }
  return best || { x: 300, y: 300, ok: false };
};
WG.valid = (cx, cy, w, h, rot) => WG.inBounds(cx, cy, w, h, rot || 0) && WG.okSea(WG.assess(cx, cy, w, h, rot || 0));
WG.placeable = (cx, cy, w, h, rot) => WG.inBounds(cx, cy, w, h, rot || 0) && WG.assess(cx, cy, w, h, rot || 0).sea < 0.97; // manual picks: anywhere with some land

// lake outline: the coarse lake cells, warped so they are not square (battle maps use the same test)
WG.lakeCell = function (X, Y) {
  const nw = WG.n[13], nw2 = WG.n[14];
  const Xw = X + (nw(X / 1.6, Y / 1.6, 3, 0.5) - 0.5) * 2.4, Yw = Y + (nw2(X / 1.6, Y / 1.6, 3, 0.5) - 0.5) * 2.4;
  const k = WG.cIdx(Xw, Yw);
  return WG.C.lake[k] ? k : -1;
};
WG.isLake = (X, Y) => WG.lakeCell(X, Y) >= 0;

// ---------------- continent image (1 km per pixel) ----------------
WG.color = function (s, v) {
  if (s.L < 0) { const dep = U.clamp(-s.L * 6, 0, 1); return [52 - dep * 22, 92 - dep * 30, 128 - dep * 25]; }
  const hi = U.clamp(s.L * 2.2, 0, 1);
  let r = U.lerp(118, 160, hi), g = U.lerp(142, 156, hi), b = U.lerp(80, 100, hi);
  const mix = (t, R, G, B) => { r = U.lerp(r, R, t); g = U.lerp(g, G, t); b = U.lerp(b, B, t); };
  mix(s.F * 0.6, 50, 86, 46);
  mix(s.H * 0.15, 150, 140, 96);
  mix(U.clamp(s.A * 2, 0, 1) * 0.5, 168, 158, 104);
  mix(U.clamp(s.A * 1.6 - 0.5, 0, 1) * 0.9, U.lerp(222, 186, v), U.lerp(194, 150, v), U.lerp(134, 104, v));
  mix(s.S * 0.75, 84, 104, 74);
  mix(s.M * 0.75, 146, 138, 126);
  if (s.M > 0.62) mix(Math.min(1, (s.M - 0.62) / 0.25) * 0.9, 236, 238, 242);
  if (s.L < 0.012) mix(0.5, 200, 190, 146);
  return [r, g, b];
};
WG.image = function () {
  if (WG.img) return WG.img;
  const PW = WG.SX, PH = WG.SY;
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(PW, PH), d = img.data;
  const hh = new Float32Array(PW * PH), C = WG.C;
  const f = { L: 0, M: 0, H: 0, F: 0, A: 0, S: 0 };
  for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    const X = px + 0.5, Y = py + 0.5;
    for (const k of ['L', 'M', 'H', 'F', 'A', 'S']) f[k] = WG.cField(k, X, Y);
    const v = WG.d2(X / 6, Y / 6, 2, 0.5); // cheap texture; full detail is only needed on battle maps
    const ht = WG.heightOf(f, 0.35 + v * 0.3);
    hh[py * PW + px] = ht;
    const o = (py * PW + px) * 4;
    let [r, g, b] = WG.color(f, v);
    if (f.L >= 0 && WG.isLake(X, Y)) { r = 70; g = 110; b = 140; }
    d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
  }
  for (let py = 1; py < PH; py++) for (let px = 1; px < PW; px++) {
    const k = py * PW + px, o = k * 4, dz = (hh[k] - hh[k - 1 - PW]) / 1000 * 9, s = U.clamp(1 + dz, 0.6, 1.35);
    d[o] *= s; d[o + 1] *= s; d[o + 2] *= s;
  }
  ctx.putImageData(img, 0, 0);
  // rivers are not baked in: at 1 px per km they came out 1-3 km wide once zoomed. The menu draws them as lines
  return (WG.img = cv);
};
// a sharp picture of one window (km) of the continent at PW × PH pixels, from the full-detail fields rather than the
// 2 km grid the overview image uses: drawn over the overview when the menu map is zoomed in
WG.detailImage = function (x0, y0, x1, y1, PW, PH) {
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(PW, PH), d = img.data, hh = new Float32Array(PW * PH);
  const px = (x1 - x0) / PW, py = (y1 - y0) / PH;
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const X = x0 + (i + 0.5) * px, Y = y0 + (j + 0.5) * py, s = WG.sample(X, Y);
    const v = WG.d2(X / 6, Y / 6, 2, 0.5) * 0.8 + WG.d2(X * 1.3, Y * 1.3, 2, 0.5) * 0.2;
    const k = j * PW + i, o = k * 4;
    hh[k] = WG.heightOf(s, 0.35 + v * 0.3);
    let [r, g, b] = WG.color(s, v);
    if (s.L >= 0 && WG.isLake(X, Y)) { r = 70; g = 110; b = 140; }
    d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
  }
  const sh = 9 / Math.max(px, 0.05);
  for (let j = 1; j < PH; j++) for (let i = 1; i < PW; i++) {
    const k = j * PW + i, o = k * 4, s = U.clamp(1 + (hh[k] - hh[k - 1 - PW]) / 1000 * sh, 0.6, 1.35);
    d[o] *= s; d[o + 1] *= s; d[o + 2] *= s;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
};
