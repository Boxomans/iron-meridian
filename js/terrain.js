'use strict';
// ---------- terrain: heightmap, land cover, roads, towns, zones ----------
const T = {
  WX: 4000, WY: 4000, CELL: 10, NX: 400, NY: 400,
  OPEN: 0, FOREST: 1, TOWN: 2, WATER: 3, ROAD: 4,
  SNOWLINE: 700, TEMPERATE: 0, DESERT: 1, SNOW: 2, SWAMP: 3, // ground (biome) per cell, in T.bio
  h: null, type: null, roads: [], towns: [], zones: [], maxH: 120, waterLevel: 0,
  canvas: null, mini: null,
};
const TOWN_NAMES = ['Kessel', 'Marhof', 'Lindau-Ost', 'Brenna', 'Talheim', 'Osterwald', 'Grünbach', 'Velden', 'Rothsee'];

T.setSize = function (wx, wy, layout) { T.WX = wx; T.WY = wy; T.NX = wx / T.CELL; T.NY = wy / T.CELL; T.layout = layout || 'std'; };
T.heightAt = function (x, y) {
  const N = T.NX, C = T.CELL;
  // off the battle map, in the rear areas: the land as the rear-area pictures have it
  if ((x < 0 || y < 0 || x > T.WX || y > T.WY) && G.ext && A.near) { const h = A.heightOff(x, y); if (h != null) return h; }
  let fx = x / C - 0.5, fy = y / C - 0.5;
  if (fx < 0) fx = 0; if (fy < 0) fy = 0;
  if (fx > N - 1.001) fx = N - 1.001; if (fy > T.NY - 1.001) fy = T.NY - 1.001;
  const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, h = T.h, k = j * N + i;
  const a = h[k], b = h[k + 1], c = h[k + N], d = h[k + N + 1];
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
};
T.deckAt = function (x, y) { const i = U.clamp((x / T.CELL) | 0, 0, T.NX - 1), j = U.clamp((y / T.CELL) | 0, 0, T.NY - 1); return T.deck ? T.deck[j * T.NX + i] === 1 : false; };
// water you'd actually get wet in (not under a bridge)
// boats: on water (under bridges too), or nudged right up against the bank
T.boatOK = (x, y) => T.typeAt(x, y) === T.WATER || T.typeAt(x + 6, y) === T.WATER || T.typeAt(x - 6, y) === T.WATER || T.typeAt(x, y + 6) === T.WATER || T.typeAt(x, y - 6) === T.WATER;
// distance to the nearest water (searched out to 200 m in 10 m rings; 999 beyond)
T.waterDist = function (x, y) {
  if (T.typeAt(x, y) === T.WATER) return 0;
  let best = 999;
  for (let r = 10; r <= 200 && best > r - 10; r += 10) for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (T.typeAt(px, py) === T.WATER) best = Math.min(best, r);
  }
  return best;
};
// a bridge deck cell near (x, y), ahead of the mover toward (tx, ty): the one that gets it closest to there
T.deckToward = function (x, y, tx, ty, r) {
  if (!T.deck) return null;
  const C = T.CELL, i0 = Math.floor((x - r) / C), i1 = Math.floor((x + r) / C), j0 = Math.floor((y - r) / C), j1 = Math.floor((y + r) / C);
  let best = null, bs = Infinity;
  for (let j = Math.max(0, j0); j <= Math.min(T.NY - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(T.NX - 1, i1); i++) {
    if (T.deck[j * T.NX + i] !== 1) continue;
    const cx = (i + 0.5) * C, cy = (j + 0.5) * C, dm = U.dist(x, y, cx, cy);
    if (dm > r || dm < C * 0.6) continue;
    if ((cx - x) * (tx - x) + (cy - y) * (ty - y) <= 0) continue; // not behind us
    const sc = U.dist(cx, cy, tx, ty) + dm * 0.5;
    if (sc < bs) { bs = sc; best = { x: cx, y: cy }; }
  }
  return best;
};
T.wetAt = (x, y) => T.typeAt(x, y) === T.WATER && !T.deckAt(x, y);
T.riverAt = function (x, y) { const i = U.clamp((x / T.CELL) | 0, 0, T.NX - 1), j = U.clamp((y / T.CELL) | 0, 0, T.NY - 1); return T.river ? T.river[j * T.NX + i] === 1 : false; };
T.typeAt = function (x, y) {
  let i = (x / T.CELL) | 0, j = (y / T.CELL) | 0;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i >= T.NX) i = T.NX - 1; if (j >= T.NY) j = T.NY - 1;
  return T.type[j * T.NX + i];
};
// land cover for sight lines: on the map the battle map's own; off it, the rear area's (woods there block sight too)
T.coverAt = (x, y) => (x < 0 || y < 0 || x >= T.WX || y >= T.WY) && G.ext && A.near ? (A.typeOff(x, y) ?? T.OPEN) : T.typeAt(x, y);
T.cover = (x, y) => { const t = T.typeAt(x, y); return t === T.FOREST || t === T.TOWN; };
T.slopeAt = function (x, y) {
  const e = 6;
  const dx = T.heightAt(x + e, y) - T.heightAt(x - e, y), dy = T.heightAt(x, y + e) - T.heightAt(x, y - e);
  return Math.hypot(dx, dy) / (2 * e);
};
T.typeName = t => ['Open', 'Forest', 'Town', 'Water', 'Road'][t];
T.bioAt = (x, y) => T.bio ? T.bio[U.clamp((y / T.CELL) | 0, 0, T.NY - 1) * T.NX + U.clamp((x / T.CELL) | 0, 0, T.NX - 1)] : 0;
T.groundName = (x, y) => (x < 0 || y < 0 || x >= T.WX || y >= T.WY) && G.ext && A.near ? T.typeName(T.coverAt(x, y)) : T.groundName0(x, y);
T.groundName0 = (x, y) => { const t = T.typeAt(x, y), b = T.bioAt(x, y); return t === T.OPEN && b ? ['', 'Sand', 'Snow', 'Marsh'][b] : t === T.FOREST && b === T.SWAMP ? 'Swamp forest' : T.typeName(t); };

// Build the battle map as an exact cut-out of the continent.
// loc = { x, y, rot }: centre in km and rotation (0: sides west/east, 90: sides north/south)
// arena (optional) = { zones: [{ name, x, y, r, val, label }] } in local metres, from arenas.js
T.generate = function (seed, loc, kind, arena) {
  const N = T.NX, NY = T.NY, C = T.CELL, WX = T.WX, WY = T.WY;
  WG.init(seed, kind || 0);
  loc = loc || { x: 400, y: 300, rot: 0 };
  const rot = loc.rot || 0, cx = loc.x, cy = loc.y;
  T.loc = { x: cx, y: cy, rot };
  // local metres <-> continent km
  const toW = (xm, ym) => { const [du, dv] = WG.rot((xm - WX / 2) / 1000, (ym - WY / 2) / 1000, rot); return [cx + du, cy + dv]; };
  const toL = (X, Y) => { const [u, v] = WG.unrot(X - cx, Y - cy, rot); return [u * 1000 + WX / 2, v * 1000 + WY / 2]; };
  T.toW = toW; T.toL = toL;
  const box = WG.win(cx, cy, WX / 1000, WY / 1000, rot);
  const h = T.h = new Float32Array(N * NY), ty = T.type = new Uint8Array(N * NY), bio = T.bio = new Uint8Array(N * NY), river = T.river = new Uint8Array(N * NY), deck = T.deck = new Uint8Array(N * NY); // river: fordable water (rivers, swamp ponds) as opposed to lakes and sea
  const n2 = WG.d2, n3 = WG.d3;

  // ---- continent fields on a 100 m grid ----
  const GS = 100, GX = Math.ceil(WX / GS) + 1, GY = Math.ceil(WY / GS) + 1;
  const mk = () => new Float32Array(GX * GY), fL = mk(), fM = mk(), fH = mk(), fF = mk(), fA = mk(), fS = mk();
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
    const [X, Y] = toW(i * GS, j * GS), w = WG.sample(X, Y), k = j * GX + i;
    fL[k] = w.L; fM[k] = w.M; fH[k] = w.H; fF[k] = w.F; fA[k] = w.A; fS[k] = w.S;
  }
  const bil = (f, x, y) => {
    const gx = U.clamp(x / GS, 0, GX - 1.001), gy = U.clamp(y / GS, 0, GY - 1.001), i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * GX + i;
    return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + GX] * (1 - u) + f[k + GX + 1] * u) * v;
  };
  T.fieldAt = (f, x, y) => bil({ L: fL, M: fM, H: fH, F: fF, A: fA, S: fS }[f], x, y);

  // ---- heights: the same function the continent uses ----
  const sObj = { L: 0, M: 0, H: 0, S: 0 };
  let top = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = (i + 0.5) * C, y = (j + 0.5) * C;
    const [X, Y] = toW(x, y), xm = X * 1000, ym = Y * 1000;
    sObj.L = bil(fL, x, y); sObj.M = bil(fM, x, y); sObj.H = bil(fH, x, y); sObj.S = bil(fS, x, y);
    let vn = WG.detail(xm, ym);
    const A = bil(fA, x, y);
    if (A > 0) { // dunes: long crests across the wind
      const dn = n2(xm / 900, ym / 300 + 40, 2, 0.5);
      const crest = 1 - Math.abs(((xm * 0.8 + ym * 0.6) / 260 + dn * 3) % 2 - 1);
      vn = U.lerp(vn, vn * 0.5 + crest * crest * 0.18, A);
    }
    h[k] = WG.heightOf(sObj, vn);
    if (h[k] > top) top = h[k];
  }
  T.maxH = Math.max(60, top);
  T.waterLevel = 0;
  const h0 = h.slice(); // terrain before carving
  const h0At = (x, y) => { const i = U.clamp((x / C) | 0, 0, N - 1), j = U.clamp((y / C) | 0, 0, NY - 1); return h0[j * N + i]; };

  // ---- sea and lakes ----
  const CC = WG.C, nw = WG.n[13], nw2 = WG.n[14];
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i;
    if (h[k] < 0) { ty[k] = T.WATER; continue; }
    const [X, Y] = toW((i + 0.5) * C, (j + 0.5) * C);
    // lake outlines from the coarse lake cells, warped so they are not square
    const ck = WG.lakeCell(X, Y);
    if (ck >= 0 && h[k] < CC.filled[ck] + 4) { ty[k] = T.WATER; h[k] = Math.min(h[k], CC.filled[ck] - 1.5); }
  }

  // ---- rivers: the continent's rivers, meandering at battle scale, cut into the ground ----
  T.rivers = [];
  const pad = 1.5;
  for (const rv of WG.linesNear(WG.rivers, WG.riverBuckets, box.x0 - pad, box.y0 - pad, box.x1 + pad, box.y1 + pad)) {
    // quick reject
    if (!rv.some(p => p.x > box.x0 - 4 && p.x < box.x1 + 4 && p.y > box.y0 - 4 && p.y < box.y1 + 4)) continue;
    let p = WG.smooth(rv, 3);
    // densify to ~40 m and meander
    const dense = [];
    for (let s = 0; s < p.length - 1; s++) {
      const a = p[s], b = p[s + 1], len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(len / 0.04));
      for (let q = 0; q < n; q++) {
        const t = q / n, X = a.x + (b.x - a.x) * t, Y = a.y + (b.y - a.y) * t;
        const mx = (nw(X / 1.4 + 20, Y / 1.4, 2, 0.5) - 0.5) * 0.5 + (nw2(X / 0.3, Y / 0.3 + 9, 2, 0.5) - 0.5) * 0.08;
        const my = (nw2(X / 1.4, Y / 1.4 + 20, 2, 0.5) - 0.5) * 0.5 + (nw(X / 0.3 + 9, Y / 0.3, 2, 0.5) - 0.5) * 0.08;
        dense.push({ X: X + mx, Y: Y + my, q: a.q + (b.q - a.q) * t, lv: a.lv + (b.lv - a.lv) * t });
      }
    }
    // to local, keep the part inside the map (plus a margin), carve
    let run = [];
    const runs = [];
    for (const d of dense) {
      const [x, y] = toL(d.X, d.Y);
      if (x > -300 && y > -300 && x < WX + 300 && y < WY + 300) run.push({ x, y, q: d.q, lv: d.lv });
      else if (run.length) { runs.push(run); run = []; }
    }
    if (run.length) runs.push(run);
    for (const rp of runs) {
      if (rp.length < 3) continue;
      let lvl = Infinity;
      for (const pt of rp) { lvl = Math.min(lvl, h0At(pt.x, pt.y) - 0.6); pt.wl = lvl; } // water only runs downhill
      const width = U.clamp(6 + Math.sqrt(rp[0].q) * 2.4, 8, 70);
      for (let s = 0; s < rp.length - 1; s++) {
        const a = rp[s], b = rp[s + 1], half = width / 2, bank = 160, R = half + bank;
        const i0 = Math.max(0, ((Math.min(a.x, b.x) - R) / C) | 0), i1 = Math.min(N - 1, ((Math.max(a.x, b.x) + R) / C) | 0);
        const j0 = Math.max(0, ((Math.min(a.y, b.y) - R) / C) | 0), j1 = Math.min(NY - 1, ((Math.max(a.y, b.y) + R) / C) | 0);
        const vx = b.x - a.x, vy = b.y - a.y, vl = vx * vx + vy * vy || 1;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) * C, y = (j + 0.5) * C, t = U.clamp(((x - a.x) * vx + (y - a.y) * vy) / vl, 0, 1);
          const d = Math.hypot(x - a.x - vx * t, y - a.y - vy * t), k = j * N + i, wl = a.wl + (b.wl - a.wl) * t;
          if (d < half) { if (ty[k] !== T.WATER || river[k]) river[k] = 1; ty[k] = T.WATER; h[k] = Math.min(h[k], wl - 1.5); }
          else if (d < R) h[k] = Math.min(h[k], wl + 0.4 + (d - half) * 0.12);
        }
      }
      rp.width = width;
      T.rivers.push(rp);
    }
  }

  // ---- ground and cover ----
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = (i + 0.5) * C, y = (j + 0.5) * C;
    if (ty[k] === T.WATER) continue;
    const [X, Y] = toW(x, y), xm = X * 1000, ym = Y * 1000;
    const A = bil(fA, x, y), Sw = bil(fS, x, y), M = bil(fM, x, y);
    const f = n2(xm / 700, ym / 700, 4, 0.55), g = n3(xm / 160 + 50, ym / 160, 2, 0.5);
    const jit = (n3(xm / 90, ym / 90, 2, 0.5) - 0.5) * 0.3;
    if (A + jit > 0.55) bio[k] = T.DESERT;
    else if (h[k] > T.SNOWLINE + jit * 250 && M > 0.45) bio[k] = T.SNOW;
    else if (Sw + jit > 0.45) bio[k] = T.SWAMP;
    if (bio[k] === T.SWAMP) {
      const pond = n2(xm / 120 + 9, ym / 120, 3, 0.5);
      if (pond > 0.7 - Sw * 0.06) { ty[k] = T.WATER; river[k] = 1; h[k] = Math.min(h[k], h0[k] - 1.5); continue; }
    }
    const fb = (bil(fF, x, y) - 0.45) * 0.3 + M * 0.06 + (bio[k] === T.SWAMP ? 0.05 : 0);
    const fa = bio[k] === T.DESERT ? 0.35 : bio[k] === T.SNOW ? 0.12 : 0;
    if (f + fb - fa > 0.62 || (g > 0.75 && f + fb - fa > 0.52)) ty[k] = T.FOREST;
  }
  T.coast = h.some(v => v < -2);

  // ---- settlements actually at this spot ----
  const m = 0.8;
  const sets = WG.towns.filter(t => t.x > box.x0 - m && t.x < box.x1 + m && t.y > box.y0 - m && t.y < box.y1 + m)
    .concat(WG.villagesIn(box.x0 - m, box.y0 - m, box.x1 + m, box.y1 + m));
  T.towns = [];
  for (const t of sets) {
    let [x, y] = toL(t.x, t.y);
    // nudge off water and steep ground
    let best = null, bs = Infinity;
    for (let ring = 0; ring <= 6 && bs > 50; ring++) for (let q = 0; q < (ring ? 12 : 1); q++) {
      const a = q / 12 * Math.PI * 2, px = x + Math.cos(a) * ring * 90, py = y + Math.sin(a) * ring * 90;
      if (T.typeAt(px, py) === T.WATER) continue;
      const sc = T.slopeAt(px, py) * 100 + ring * 4;
      if (sc < bs) { bs = sc; best = [px, py]; }
    }
    if (!best) continue;
    [x, y] = best;
    if (x < -t.r || y < -t.r || x > WX + t.r || y > WY + t.r) continue;
    T.towns.push({ x, y, r: t.r, name: t.name, kind: t.kind, rank: t.rank });
  }
  // each town gets a shape of its own instead of a circle: stretched along an axis (a valley, a road), lobed, ragged,
  // with a few outlying hamlets. t.shape(x, y) is under 1 inside it; t.ext the farthest it reaches from the centre
  for (const t of T.towns) {
    const hs = k => WG.hash(Math.round(t.x), Math.round(t.y), 40 + k);
    const el = 1 + hs(0) * (t.rank === 3 ? 1.6 : 1.1), ax = hs(1) * Math.PI, ca = Math.cos(ax), sa = Math.sin(ax);
    const ma = Math.sqrt(el), mi = 1 / ma;
    const harm = [2, 3, 4, 5].map((k, i) => ({ k, a: (0.06 + hs(2 + i) * 0.16) * (k === 2 ? 1.2 : 1), p: hs(6 + i) * Math.PI * 2 }));
    const sats = []; const ns = Math.floor(hs(10) * (t.rank === 3 ? 2.5 : 4));
    for (let q = 0; q < ns; q++) { const a = hs(11 + q) * Math.PI * 2, d = t.r * (0.95 + hs(15 + q) * 0.55); sats.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: t.r * (0.18 + hs(19 + q) * 0.22) }); }
    t.shape = (x, y) => {
      const dx = x - t.x, dy = y - t.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const th = Math.atan2(v, u); let rr = 1; for (const h of harm) rr += h.a * Math.cos(h.k * th + h.p);
      let d = Math.hypot(u / ma, v / mi) / (t.r * rr);
      for (const sp of sats) d = Math.min(d, Math.hypot(dx - sp.x, dy - sp.y) / sp.r + 0.1);
      return d;
    };
    t.ext = t.r * Math.max(ma * 1.7, 1.6);
  }
  // flatten ground under towns
  for (const t of T.towns) {
    const hc = T.heightAt(t.x, t.y), R = t.ext;
    for (let j = Math.max(0, ((t.y - R) / C) | 0); j < Math.min(NY, ((t.y + R) / C) | 0); j++)
      for (let i = Math.max(0, ((t.x - R) / C) | 0); i < Math.min(N, ((t.x + R) / C) | 0); i++) {
        const k = j * N + i; if (ty[k] === T.WATER) continue;
        const d = Math.min(1, t.shape((i + 0.5) * C, (j + 0.5) * C) / 1.4);
        if (d < 1) h[k] = U.lerp(h[k], hc, 0.7 * (1 - d * d));
      }
  }
  // town footprints
  for (const t of T.towns) {
    const R = t.ext;
    for (let j = Math.max(0, ((t.y - R) / C) | 0); j < Math.min(NY, ((t.y + R) / C) | 0); j++)
      for (let i = Math.max(0, ((t.x - R) / C) | 0); i < Math.min(N, ((t.x + R) / C) | 0); i++) {
        const x = (i + 0.5) * C, y = (j + 0.5) * C, k = j * N + i;
        const [X, Y] = toW(x, y);
        const d = t.shape(x, y) + (n3(X * 1000 / 60, Y * 1000 / 60, 2) - 0.5) * 0.55 + (n3(X * 1000 / 22, Y * 1000 / 22, 5) - 0.5) * 0.25;
        if (d < 1 && ty[k] !== T.WATER) ty[k] = T.TOWN;
      }
  }

  // ---- roads ----
  T.roads = [];
  const RG = WX / 20, RGY = WY / 20, roadGrid = new Uint8Array(RG * RGY), CSr = 20;
  const base = new Float32Array(RG * RGY);
  for (let j = 0; j < RGY; j++) for (let i = 0; i < RG; i++) {
    const wx = (i + 0.5) * CSr, wy = (j + 0.5) * CSr, t = T.typeAt(wx, wy);
    base[j * RG + i] = 1 + T.slopeAt(wx, wy) * 60 + (t === T.FOREST ? 1.5 : 0) + (t === T.WATER ? 25 : 0) - (t === T.TOWN ? 0.2 : 0);
  }
  const markRoad = (p) => {
    for (let s = 0; s < p.length - 1; s++) {
      const ax = p[s].x, ay = p[s].y, bx = p[s + 1].x, by = p[s + 1].y;
      const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 3));
      for (let q = 0; q <= n; q++) {
        const x = ax + (bx - ax) * q / n, y = ay + (by - ay) * q / n;
        if (x < 0 || y < 0 || x >= WX || y >= WY) continue;
        const ci = (x / C) | 0, cj = (y / C) | 0;
        // bridge deck: water under and beside the road (±1 cell, ~30 m) is drivable, so vehicles can be a little off the centreline or pass each other
        if (ty[cj * N + ci] === T.WATER || deck[cj * N + ci]) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const ii = ci + di, jj = cj + dj; if (ii < 0 || jj < 0 || ii >= N || jj >= NY) continue;
          if (ty[jj * N + ii] === T.WATER) deck[jj * N + ii] = 1;
        }
        if (ty[cj * N + ci] === T.WATER) deck[cj * N + ci] = 1;
        ty[cj * N + ci] = T.ROAD;
        roadGrid[U.clamp((y / CSr) | 0, 0, RGY - 1) * RG + U.clamp((x / CSr) | 0, 0, RG - 1)] = 1;
      }
    }
  };
  const addRoad = (p, cls) => { if (!p || p.length < 2) return; const q = T.chaikin(T.chaikin(p)); q.cls = cls; q.w = T.ROADW[cls]; markRoad(q); T.roads.push(q); };
  const inside = (x, y, mg) => x > -mg && y > -mg && x < WX + mg && y < WY + mg;
  const clampIn = (pt) => ({ x: U.clamp(pt.x, 3, WX - 3), y: U.clamp(pt.y, 3, WY - 3) });
  // world roads: follow the continental route, re-routed over the real ground every ~700 m
  for (const rd of WG.linesNear(WG.roads, WG.roadBuckets, box.x0 - 2, box.y0 - 2, box.x1 + 2, box.y1 + 2)) {
    const pts = [];
    for (let s = 0; s < rd.length - 1; s++) {
      const a = rd[s], b = rd[s + 1], len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(len / 0.1));
      for (let q = 0; q <= n; q++) { const [x, y] = toL(a.x + (b.x - a.x) * q / n, a.y + (b.y - a.y) * q / n); pts.push({ x, y }); }
    }
    let run = [];
    const flush = () => {
      if (run.length >= 2) {
        const wp = [clampIn(run[0])];
        let acc = 0;
        for (let i = 1; i < run.length; i++) { acc += Math.hypot(run[i].x - run[i - 1].x, run[i].y - run[i - 1].y); if (acc > 700 || i === run.length - 1) { wp.push(clampIn(run[i])); acc = 0; } }
        let full = [];
        for (let i = 0; i < wp.length - 1; i++) { const seg = T.roadPath(wp[i], wp[i + 1], roadGrid, RG, RGY, base); if (seg) full = full.concat(i ? seg.slice(1) : seg); }
        addRoad(full, rd.cls);
      }
      run = [];
    };
    for (const p of pts) { if (inside(p.x, p.y, 200)) run.push(p); else flush(); }
    flush();
  }
  // arena lanes: stored already routed, used exactly
  for (const ln of WG.lanes || []) {
    let run = [];
    const flush = () => { if (run.length >= 2) addRoad(run.map(clampIn), 'lane'); run = []; };
    for (const p of ln) { const [x, y] = toL(p.x, p.y); if (inside(x, y, 50)) run.push({ x, y }); else flush(); }
    flush();
  }
  // local roads: every settlement joins the network, or its neighbour
  const roadPts = () => { const o = []; for (const r of T.roads) for (let i = 0; i < r.length; i += 4) o.push(r[i]); return o; };
  const order = T.towns.slice().sort((a, b) => a.rank - b.rank);
  for (const t of order) {
    const c = clampIn(t);
    const rp = roadPts();
    let best = null, bd = Infinity;
    for (const p of rp) { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; best = p; } }
    if (best && bd < 2500) { if (bd > t.r * 0.6) addRoad(T.roadPath(c, best, roadGrid, RG, RGY, base), t.rank < 3 ? 'road' : 'local'); }
    else {
      const nb = T.towns.filter(o => o !== t).map(o => [o, Math.hypot(o.x - c.x, o.y - c.y)]).filter(e => e[1] < 4500).sort((a, b) => a[1] - b[1])[0];
      if (nb) addRoad(T.roadPath(c, clampIn(nb[0]), roadGrid, RG, RGY, base), 'local');
    }
    // villages often have a second track to their next neighbour
    if (t.rank === 3) {
      const [X, Y] = toW(t.x, t.y);
      if (WG.hash(Math.round(X * 10), Math.round(Y * 10), 7) < 0.55) {
        const nb = T.towns.filter(o => o !== t).map(o => [o, Math.hypot(o.x - c.x, o.y - c.y)]).filter(e => e[1] < 3500).sort((a, b) => a[1] - b[1])[1];
        if (nb) addRoad(T.roadPath(c, clampIn(nb[0]), roadGrid, RG, RGY, base), 'track');
      }
    }
  }
  // streets: a grid through each town and city, lined up with the main road through it
  for (const t of T.towns) {
    if (t.rank === 3) continue;
    let ang = WG.hash(Math.round(t.x), Math.round(t.y), 9) * Math.PI, bd = Infinity;
    for (const r of T.roads) for (let i = 0; i < r.length - 1; i++) {
      const d = Math.hypot(r[i].x - t.x, r[i].y - t.y);
      if (d < bd && d < t.r) { bd = d; ang = Math.atan2(r[i + 1].y - r[i].y, r[i + 1].x - r[i].x); }
    }
    // streets run as far as the built-up shape does: each grid line is cut into its stretches inside the town
    const sp = t.rank < 2 ? 115 : 95, R = t.ext, n = Math.floor(R / sp);
    for (const a of [ang, ang + Math.PI / 2]) {
      const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
      for (let q = -n; q <= n; q++) {
        const off = q * sp, ox = t.x + px * off, oy = t.y + py * off;
        let s0 = null;
        for (let l = -R; l <= R + 1e-6; l += 10) {
          const inside = l < R && t.shape(ox + dx * l, oy + dy * l) < 0.88;
          if (inside && s0 === null) s0 = l;
          else if (!inside && s0 !== null) {
            if (l - s0 >= 50) {
              const st = [{ x: ox + dx * s0, y: oy + dy * s0 }, { x: ox + dx * (l - 10), y: oy + dy * (l - 10) }];
              st.cls = 'street'; st.w = T.ROADW.street;
              markRoad(st); T.roads.push(st);
            }
            s0 = null;
          }
        }
      }
    }
  }

  // ---- capture zones ----
  // arenas keep their curated objectives at the standard count; any other count is picked live (still beside the lane roads)
  const nz = T.zoneCount || 5;
  T.zones = arena && arena.zones && arena.zones.length === nz ? arena.zones.map(z => ({ ...z })) : T.pickZones({ lanes: !!arena, n: nz });
  // a stored arena zone that ended up on water moves to the nearest dry ground (zones at sea come only from the Sea zone option)
  for (const z of T.zones) {
    if (!T.wetAt(z.x, z.y)) continue;
    let bd = Infinity, bx = z.x, by = z.y;
    for (let y = 100; y < T.WY - 100; y += 30) for (let x = 900; x < T.WX - 900; x += 30) {
      const d = (x - z.x) ** 2 + (y - z.y) ** 2; if (d >= bd || T.typeAt(x, y) === T.WATER) continue;
      if (T.zones.some(o => o !== z && Math.hypot(o.x - x, o.y - y) < 450)) continue;
      bd = d; bx = x; by = y;
    }
    z.x = bx; z.y = by; if (z.label === 'Crossroads' || z.label === 'Checkpoint') z.label = 'Shore';
  }
  for (const z of T.zones) { z.owner = null; z.contested = false; }
  T.buildSteep();
};

// ---- impassable ground: 1 = too steep for vehicles, 2 = cliff (nobody but aircraft) ----
T.STEEP_VEH = 0.62; // ≈32°
T.STEEP_CLIFF = 1.0; // 45°
T.steepAt = function (x, y) {
  if (!T.steep) return 0;
  const i = U.clamp((x / T.CELL) | 0, 0, T.NX - 1), j = U.clamp((y / T.CELL) | 0, 0, T.NY - 1);
  return T.steep[j * T.NX + i];
};
// smoothed 0..1 field of 'at least this level', for drawing rounded outlines
T.steepBlur = function (lvl) {
  const N = T.NX, NY = T.NY, ST = T.steep, W5 = [1, 4, 6, 4, 1];
  const a = new Float32Array(N * NY), b = new Float32Array(N * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    let s = 0, w = 0;
    for (let q = -2; q <= 2; q++) { const ii = i + q; if (ii < 0 || ii >= N) continue; s += (ST[j * N + ii] >= lvl ? 1 : 0) * W5[q + 2]; w += W5[q + 2]; }
    a[j * N + i] = s / w;
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    let s = 0, w = 0;
    for (let q = -2; q <= 2; q++) { const jj = j + q; if (jj < 0 || jj >= NY) continue; s += a[jj * N + i] * W5[q + 2]; w += W5[q + 2]; }
    b[j * N + i] = s / w;
  }
  return b;
};
// outline of the ground vehicles can't enter, as a Path2D in world metres (marching squares on the smoothed field, chained into lines so dashes run evenly)
T.steepOutline = function () {
  T.steepPath = null;
  if (!T.steep || !T.steep.some(v => v)) return;
  const N = T.NX, NY = T.NY, C = T.CELL, M = N * NY, F = T.steepBlur(1), iso = 0.5;
  const pos = new Map(), adj = new Map();
  const P = (i, j) => [(i + 0.5) * C, (j + 0.5) * C];
  // edge ids: horizontal edge from cell (i,j) to (i+1,j) = j*N+i; vertical (i,j)-(i,j+1) = M + j*N+i
  const point = (id) => {
    if (pos.has(id)) return;
    const vert = id >= M, k = vert ? id - M : id, i = k % N, j = (k / N) | 0;
    const a = F[k], b = vert ? F[k + N] : F[k + 1], t = (iso - a) / (b - a || 1e-6);
    const [x, y] = P(i, j);
    pos.set(id, vert ? [x, y + t * C] : [x + t * C, y]);
  };
  const link = (e1, e2) => { point(e1); point(e2); (adj.get(e1) || adj.set(e1, []).get(e1)).push(e2); (adj.get(e2) || adj.set(e2, []).get(e2)).push(e1); };
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < N - 1; i++) {
    const k = j * N + i, a = F[k] > iso, b = F[k + 1] > iso, c = F[k + N + 1] > iso, d = F[k + N] > iso;
    const code = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
    if (code === 0 || code === 15) continue;
    const top = k, right = M + k + 1, bot = k + N, left = M + k;
    const mid = (F[k] + F[k + 1] + F[k + N] + F[k + N + 1]) / 4 > iso;
    switch (code) {
      case 1: case 14: link(left, bot); break;
      case 2: case 13: link(bot, right); break;
      case 3: case 12: link(left, right); break;
      case 4: case 11: link(top, right); break;
      case 6: case 9: link(top, bot); break;
      case 7: case 8: link(left, top); break;
      case 5: if (mid) { link(left, top); link(bot, right); } else { link(left, bot); link(top, right); } break;
      case 10: if (mid) { link(left, bot); link(top, right); } else { link(left, top); link(bot, right); } break;
    }
  }
  const path = new Path2D(), used = new Set();
  const walk = (start) => {
    const line = [start]; used.add(start);
    let cur = start;
    for (;;) { const nx = (adj.get(cur) || []).find(e => !used.has(e)); if (nx == null) break; used.add(nx); line.push(nx); cur = nx; }
    return line;
  };
  // open lines first (start from ends), then loops
  const order = [...adj.keys()].sort((x, y) => adj.get(x).length - adj.get(y).length);
  for (const e of order) {
    if (used.has(e)) continue;
    const line = walk(e);
    if (line.length < 3) continue;
    const p0 = pos.get(line[0]); path.moveTo(p0[0], p0[1]);
    for (let q = 1; q < line.length; q++) { const p = pos.get(line[q]); path.lineTo(p[0], p[1]); }
    if ((adj.get(line[line.length - 1]) || []).includes(line[0])) path.closePath();
  }
  T.steepPath = path;
};
T.buildSteep = function () {
  const N = T.NX, NY = T.NY, C = T.CELL, M = N * NY;
  const raw = new Uint8Array(M);
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    const s = T.slopeAt((i + 0.5) * C, (j + 0.5) * C);
    raw[j * N + i] = s > T.STEEP_CLIFF ? 2 : s > T.STEEP_VEH ? 1 : 0;
  }
  // majority filter for each level, twice: solid walls and clean edges instead of speckle
  let st = raw;
  for (let pass = 0; pass < 2; pass++) {
    const o = new Uint8Array(M);
    for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
      let a1 = 0, a2 = 0, n = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= N || jj >= NY) continue;
        const v = st[jj * N + ii]; n++; if (v >= 1) a1++; if (v >= 2) a2++;
      }
      o[j * N + i] = a2 * 2 > n ? 2 : a1 * 2 > n ? 1 : 0;
    }
    st = o;
  }
  // roads are cut through (with a cell either side), towns are built on level ground, water is handled on its own
  const ty = T.type;
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    const t = ty[j * N + i];
    if (t === T.TOWN || t === T.WATER) st[j * N + i] = 0;
    if (t === T.ROAD) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < N && jj < NY) st[jj * N + ii] = 0;
    }
  }
  // drop specks (under ~800 m²): they clutter the map and snag units for no tactical reason
  {
    const seen = new Uint8Array(M), q = new Int32Array(M);
    for (let k0 = 0; k0 < M; k0++) {
      if (!st[k0] || seen[k0]) continue;
      let qh = 0, qt = 0; q[qt++] = k0; seen[k0] = 1;
      while (qh < qt) { const k = q[qh++], x = k % N; for (const m of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k >= N ? k - N : -1, k < M - N ? k + N : -1]) if (m >= 0 && st[m] && !seen[m]) { seen[m] = 1; q[qt++] = m; } }
      if (qt < 8) for (let n = 0; n < qt; n++) st[q[n]] = 0;
    }
  }
  T.steep = st;
  T.ensureReach();
  T.steepOutline();
};
// every capture zone and both deployment areas must be reachable by vehicles: carve a pass where a wall cuts one off
T.ensureReach = function () {
  const N = T.NX, NY = T.NY, C = T.CELL, M = N * NY, st = T.steep;
  const open = k => st[k] === 0;
  const cellOf = (x, y) => U.clamp((y / C) | 0, 0, NY - 1) * N + U.clamp((x / C) | 0, 0, N - 1);
  const nearestOpen = (x, y) => {
    const k0 = cellOf(x, y); if (open(k0)) return k0;
    const ci = k0 % N, cj = (k0 / N) | 0;
    for (let r = 1; r < 60; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const ii = ci + di, jj = cj + dj; if (ii < 0 || jj < 0 || ii >= N || jj >= NY) continue;
      if (open(jj * N + ii)) return jj * N + ii;
    }
    return k0;
  };
  const targets = [[T.WX * 0.08, T.WY / 2], [T.WX * 0.92, T.WY / 2], ...T.zones.map(z => [z.x, z.y])].map(([x, y]) => nearestOpen(x, y));
  for (let iter = 0; iter < targets.length + 2; iter++) {
    // flood the open ground from the BLUFOR deployment area
    const comp = new Uint8Array(M), q = new Int32Array(M);
    let qh = 0, qt = 0; comp[targets[0]] = 1; q[qt++] = targets[0];
    while (qh < qt) {
      const k = q[qh++], x = k % N;
      const nb = [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k >= N ? k - N : -1, k < M - N ? k + N : -1];
      for (const m of nb) if (m >= 0 && !comp[m] && open(m)) { comp[m] = 1; q[qt++] = m; }
    }
    const cut = targets.find(k => !comp[k]);
    if (cut == null) return;
    // shortest way from the cut-off spot to the reachable ground (through anything), then open a ~50 m pass along it
    const par = new Int32Array(M).fill(-1); qh = 0; qt = 0; par[cut] = cut; q[qt++] = cut;
    let hit = -1;
    while (qh < qt && hit < 0) {
      const k = q[qh++], x = k % N;
      for (const m of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k >= N ? k - N : -1, k < M - N ? k + N : -1]) {
        if (m < 0 || par[m] >= 0) continue; par[m] = k; if (comp[m]) { hit = m; break; } q[qt++] = m;
      }
    }
    if (hit < 0) return;
    for (let k = hit; ; k = par[k]) {
      const ci = k % N, cj = (k / N) | 0;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const ii = ci + di, jj = cj + dj; if (ii >= 0 && jj >= 0 && ii < N && jj < NY) st[jj * N + ii] = 0;
      }
      if (k === cut) break;
    }
  }
};
T.ROADW = { highway: 12, road: 9, lane: 9, local: 6, track: 4, street: 5 };

// five objectives from what is really on the ground: settlements, bridges and hilltops,
// spread fairly between the sides (across the front on normal maps, along the length on long ones)
// a name for a fallback objective from the ground it sits on, never one another zone already uses
T.spotLabel = function (x, y, zones) {
  const used = new Set(zones.map(z => z.label)), wet = (ox, oy) => T.typeAt(x + ox, y + oy) === T.WATER;
  const shore = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => wet(dx * 150, dy * 150) && wet(dx * 300, dy * 300) && wet(dx * 450, dy * 450)); // real open water, not ponds
  const ty = T.typeAt(x, y);
  const opts = shore ? ['Jetty', 'Dunes', 'Boathouse', 'Lighthouse', 'Cove', 'Seawall']
    : ty === T.FOREST ? ['Copse', 'Woodline', 'Forester\'s Hut', 'Clearing']
    : ty === T.TOWN ? ['Hamlet', 'Chapel', 'Inn']
    : ['Farmstead', 'Orchard', 'Mill', 'Barns', 'Windmill', 'Crossroads'];
  for (const l of opts.concat(['Hill ' + Math.round(T.heightAt(x, y))])) if (!used.has(l)) return l;
  return 'Point ' + Math.round(x / 100);
};
// a laid bridge: a 30 m x 100 m road deck centred on (cx,cy) along angle ang. Water under it stays water (boats pass beneath)
// and becomes deck; dry ground on it becomes road. Returns the box it touched
T.BRIDGE_L = 100; T.BRIDGE_W = 30;
T.layBridge = function (cx, cy, ang) {
  const C = T.CELL, ca = Math.cos(ang), sa = Math.sin(ang), hl = T.BRIDGE_L / 2, hw = T.BRIDGE_W / 2;
  const ext = hl + hw, x0 = Math.max(0, cx - ext), x1 = Math.min(T.WX - 1, cx + ext), y0 = Math.max(0, cy - ext), y1 = Math.min(T.WY - 1, cy + ext);
  for (let y = Math.floor(y0 / C) * C + C / 2; y <= y1; y += C) for (let x = Math.floor(x0 / C) * C + C / 2; x <= x1; x += C) {
    const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    if (Math.abs(u) > hl || Math.abs(v) > hw) continue;
    const k = ((y / C) | 0) * T.NX + ((x / C) | 0);
    if (T.type[k] === T.WATER) T.deck[k] = 1; else T.type[k] = T.ROAD;
  }
  return { x0, y0, x1, y1 };
};
// paint a laid bridge into the map image (and minimap) in the road style, so it looks like part of the map
T.bakeBridge = function (cx, cy, ang) {
  if (!T.canvas) return false;
  const k = T.canvas.width / T.WX, x = T.canvas.getContext('2d');
  x.save(); x.scale(k, k); x.translate(cx, cy); x.rotate(ang);
  R.drawBridge(x, 0, 0, 0, 1, 1);
  x.restore();
  if (T.mini) T.mini.getContext('2d').drawImage(T.canvas, 0, 0, T.mini.width, T.mini.height);
  return true;
};
T.pickZones = function (opts) {
  const WX = T.WX, WY = T.WY, LINE = T.layout === 'line';
  const cand = [];
  // arenas: objectives sit on or beside the lane roads
  const lanePts = opts && opts.lanes ? T.roads.filter(r => r.cls === 'lane').flat() : null;
  const nearLane = c => lanePts && lanePts.some(p => Math.abs(p.x - c.x) < 250 && Math.abs(p.y - c.y) < 250);
  for (const t of T.towns) {
    if (t.x < 0 || t.y < 0 || t.x > WX || t.y > WY) continue;
    cand.push({ x: t.x, y: t.y, sc: [7, 6, 4.5, 3][t.rank], val: [3, 3, 2, 1][t.rank], r: U.clamp(t.r * 0.8, 150, 260), label: t.name });
  }
  // bridges: road points over water
  const br = [];
  for (const r of T.roads) {
    if (r.cls === 'street') continue;
    for (const p of r) if (p.x > 0 && p.y > 0 && p.x < WX && p.y < WY && T.typeAt(p.x, p.y) === T.WATER && !br.some(b => Math.hypot(b.x - p.x, b.y - p.y) < 400)) br.push({ x: p.x, y: p.y });
  }
  for (const b of br) cand.push({ x: b.x, y: b.y, sc: 3.5, val: 2, r: 170, label: 'Bridge' });
  // hilltops: local maxima with some prominence
  for (let y = 300; y < WY - 300; y += 150) for (let x = 300; x < WX - 300; x += 150) {
    const hh = T.heightAt(x, y);
    if (T.typeAt(x, y) === T.WATER) continue;
    let top = true, ring = 0;
    for (let q = 0; q < 8 && top; q++) {
      const a = q / 8 * Math.PI * 2;
      if (T.heightAt(x + Math.cos(a) * 300, y + Math.sin(a) * 300) > hh) top = false;
      ring += T.heightAt(x + Math.cos(a) * 600, y + Math.sin(a) * 600);
    }
    const prom = hh - ring / 8;
    if (top && prom > 8) cand.push({ x, y, sc: 1.5 + Math.min(2, prom / 30), val: 1, r: 170, label: 'Hill ' + Math.round(hh) });
  }
  if (lanePts) for (let q = 0; q < lanePts.length; q += 12) cand.push({ x: lanePts[q].x, y: lanePts[q].y, sc: 1.2, val: 1, r: 170, label: 'Checkpoint' });
  const zones = [], N = (opts && opts.n) || 5;
  // N bins: along the map for the line layout, across the front otherwise
  const BW = LINE ? 0.70 / N : 0.88 / N, B0 = LINE ? 0.15 : 0.06;
  // the bins cover the stretch of the front that has land on it (on a mostly-sea map the zones crowd onto a shore otherwise)
  const L = LINE ? WX : WY;
  let F0 = L * B0, F1 = L * (B0 + N * BW);
  {
    const rows = [];
    for (let f = F0; f <= F1; f += 50) {
      let dry = 0, n = 0;
      for (let q = 0.28; q <= 0.72; q += 0.02) { const x = LINE ? f : WX * q, y = LINE ? WY * q : f; n++; if (T.typeAt(x, y) !== T.WATER) dry++; }
      if (dry / n > 0.15) rows.push(f);
    }
    if (rows.length >= 2 && rows[rows.length - 1] - rows[0] > 600) { F0 = rows[0] + 100; F1 = rows[rows.length - 1] - 100; }
  }
  const BL = (F1 - F0) / N;
  const SEP = Math.min(600, BL * 0.8);
  for (let b = 0; b < N; b++) {
    const lo = (F0 + b * BL) / L, hi = (F0 + (b + 1) * BL) / L;
    const inBin = c => LINE ? (c.x >= WX * lo && c.x < WX * hi && c.y > WY * 0.18 && c.y < WY * 0.82)
      : (c.y >= WY * lo && c.y < WY * hi && c.x > WX * 0.28 && c.x < WX * 0.72);
    const central = c => LINE ? -Math.abs(c.y / WY - 0.5) * 3 : -Math.abs(c.x / WX - 0.5) * 4;
    let best = null, bs = -Infinity;
    for (const c of cand) {
      if (!inBin(c) || zones.some(z => Math.hypot(z.x - c.x, z.y - c.y) < SEP)) continue;
      const s = c.sc + central(c) + (nearLane(c) ? 2.5 : 0);
      if (s > bs) { bs = s; best = c; }
    }
    // nothing there: dry ground in this bin if there is any (else anywhere but the deployment zones), as far from the
    // zones already placed as it can get, a little back from any shore and near the middle of the map
    if (!best) {
      let bd = -Infinity;
      const wet = (x, y) => T.typeAt(x, y) === T.WATER;
      for (let y = 160; y <= WY - 160; y += 40) for (let x = 900; x <= WX - 900; x += 40) {
        if (wet(x, y)) continue;
        const dmin = zones.reduce((m, z) => Math.min(m, Math.hypot(z.x - x, z.y - y)), Infinity);
        if (dmin < 180) continue;
        const f = (LINE ? x : y) / L, inB = f >= lo && f < hi;
        let dry = 0; for (const [ox, oy] of [[150, 0], [-150, 0], [0, 150], [0, -150], [300, 0], [-300, 0], [0, 300], [0, -300]]) if (!wet(x + ox, y + oy)) dry++;
        const s = (inB ? 4 : 0) + Math.min(dmin, 2500) / 250 + central({ x, y }) * 1.5 + dry * 0.4 - (dmin < 400 ? 6 : 0);
        if (s > bd) { bd = s; best = { x, y, val: 1, r: 170, label: T.spotLabel(x, y, zones) }; }
      }
    }
    if (best) zones.push(best); // never a zone out on the water (that's only the optional sea zone)
  }
  zones.sort((a, b) => LINE ? a.x - b.x : a.y - b.y);
  // the centre objective is worth the most; with an even count the two middle zones share that
  const NZ = zones.length;
  const mids = !NZ ? [] : NZ % 2 ? [zones[(NZ - 1) / 2]] : [zones[NZ / 2 - 1], zones[NZ / 2]];
  for (const m of mids) m.val = Math.max(m.val, 2);
  return zones.map((z, i) => ({ name: 'ABCDEFGHIJK'[i], x: z.x, y: z.y, r: z.r, val: z.val, label: z.label }));
};

// the optional extra zone out at sea: open water (well off the shore) that boats from both deployment zones can reach, as near the
// middle of the map as possible and clear of the other zones. Returns false when the map has no suitable water
T.addSeaZone = function (blue) {
  const N = T.NX, NY = T.NY, C = T.CELL, M = N * NY, W = new Uint8Array(M);
  for (let k = 0; k < M; k++) W[k] = T.type[k] === T.WATER && !T.deck[k] ? 1 : 0;
  // distance from the shore, in cells (capped)
  const D = new Uint8Array(M).fill(255), q = new Int32Array(M); let qh = 0, qt = 0;
  for (let k = 0; k < M; k++) if (!W[k]) { D[k] = 0; q[qt++] = k; }
  while (qh < qt) { const k = q[qh++], x = k % N, d = D[k]; if (d >= 120) continue; for (const m of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k >= N ? k - N : -1, k < M - N ? k + N : -1]) if (m >= 0 && D[m] === 255) { D[m] = d + 1; q[qt++] = m; } }
  // which water each side can launch into
  const reach = (x0, x1) => {
    const R = new Uint8Array(M); qh = 0; qt = 0;
    for (let j = 0; j < NY; j++) for (let i = Math.max(0, (x0 / C) | 0); i < Math.min(N, (x1 / C) | 0); i++) { const k = j * N + i; if (W[k]) { R[k] = 1; q[qt++] = k; } }
    while (qh < qt) { const k = q[qh++], x = k % N; for (const m of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k >= N ? k - N : -1, k < M - N ? k + N : -1]) if (m >= 0 && W[m] && !R[m]) { R[m] = 1; q[qt++] = m; } }
    return R;
  };
  const RB = reach(0, 800), RR = reach(T.WX - 800, T.WX); // the deployment zones (G.deployZone)
  let best = null, bs = -Infinity;
  for (let j = 20; j < NY - 20; j += 3) for (let i = 20; i < N - 20; i += 3) {
    // coastal: 60–300 m off a shore; blue water: 600 m or more from any land
    const k = j * N + i; if (!W[k] || !(RB[k] || RR[k]) || (blue ? D[k] < 60 : D[k] < 6 || D[k] > 30)) continue;
    const x = (i + 0.5) * C, y = (j + 0.5) * C;
    if (x < 1050 || x > T.WX - 1050) continue; // never inside (or on the edge of) a deployment zone
    const near = T.zones.length ? Math.min(...T.zones.map(z => U.dist(x, y, z.x, z.y))) : 3000;
    if (near < 700) continue;
    const s = -Math.abs(x - T.WX / 2) / T.WX * 3 + (RB[k] && RR[k] ? 1.5 : 0) + (blue ? Math.min(D[k], 120) / 120 : Math.min(D[k], 25) / 25) + Math.min(near, 1500) / 1500;
    if (s > bs) { bs = s; best = { x, y }; }
  }
  if (!best) return false;
  const used = new Set(T.zones.map(z => z.label)), labels = blue ? ['Blue Water', 'Open Sea', 'Sea Lane', 'Deep Station'] : ['Anchorage', 'Roadstead', 'Sound', 'Approaches'];
  T.zones.push({ name: 'ABCDEFGHIJKLMNOP'[T.zones.length], x: best.x, y: best.y, r: blue ? 220 : 170, val: 1, label: labels.find(l => !used.has(l)) || labels[0], extraSea: true, blue: !!blue });
  return true;
};
// n coastal and nb blue-water zones; returns how many of each could not be placed
T.addSeaZones = function (n, nb) {
  let mc = 0, mb = 0;
  for (let i = 0; i < nb; i++) if (!T.addSeaZone(true)) mb++;
  for (let i = 0; i < n; i++) if (!T.addSeaZone(false)) mc++;
  return { mc, mb };
};
T.roadPath = function (a, b, roadGrid, RG, RGY, base) {
  const CS = 20;
  const idx = (x, y) => U.clamp((y / CS) | 0, 0, RGY - 1) * RG + U.clamp((x / CS) | 0, 0, RG - 1);
  const s = idx(a.x, a.y), g = idx(b.x, b.y);
  const gx = g % RG, gy = (g / RG) | 0;
  const cost = new Float32Array(RG * RGY).fill(Infinity), came = new Int32Array(RG * RGY).fill(-1), closed = new Uint8Array(RG * RGY);
  const heap = new Heap();
  cost[s] = 0; heap.push(s, 0);
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  while (heap.size) {
    const c = heap.pop();
    if (c === g) break;
    if (closed[c]) continue;
    closed[c] = 1;
    const cx = c % RG, cy = (c / RG) | 0;
    for (const [dx, dy, len] of D) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= RG || ny >= RGY) continue;
      const n = ny * RG + nx;
      if (closed[n]) continue;
      const c2 = base[n] - (roadGrid[n] ? 0.7 : 0);
      const nc = cost[c] + c2 * len;
      if (nc < cost[n]) { cost[n] = nc; came[n] = c; heap.push(n, nc + Math.hypot(nx - gx, ny - gy) * 0.1); }
    }
  }
  if (came[g] < 0 && g !== s) return null;
  const out = [];
  let c = g;
  while (c >= 0) { roadGrid[c] = 1; out.push({ x: (c % RG + 0.5) * CS, y: (((c / RG) | 0) + 0.5) * CS }); c = came[c]; }
  out.reverse();
  out[0] = { x: a.x, y: a.y }; out[out.length - 1] = { x: b.x, y: b.y };
  // drop collinear points
  const simp = [out[0]];
  for (let i = 1; i < out.length - 1; i++) {
    const p = simp[simp.length - 1], q = out[i], n = out[i + 1];
    const cr = (q.x - p.x) * (n.y - q.y) - (q.y - p.y) * (n.x - q.x);
    if (Math.abs(cr) > 1) simp.push(q);
  }
  simp.push(out[out.length - 1]);
  return simp;
};
T.chaikin = function (p) {
  if (p.length < 3) return p;
  const o = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1];
    o.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
  }
  o.push(p[p.length - 1]);
  return o;
};

// render terrain into an offscreen canvas (4 px per 10 m cell)
T.bake = function () {
  // pixels per 10 m cell: 4 normally, fewer on very large maps so the image stays a sensible size
  const PX = U.clamp(Math.round(Math.sqrt(16e6 / (T.NX * T.NY))), 1, 4), N = T.NX, S = N * PX, SH = T.NY * PX, C = T.CELL, mpp = C / PX;
  const cv = document.createElement('canvas'); cv.width = S; cv.height = SH;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(S, SH), d = img.data;
  const H = new Float32Array(S * SH);
  for (let py = 0; py < SH; py++) for (let px = 0; px < S; px++) H[py * S + px] = T.heightAt((px + 0.5) * mpp, (py + 0.5) * mpp);
  const nz = U.noise(911);
  const CI = T.maxH > 400 ? 25 : T.maxH > 200 ? 20 : 10; // contour interval (bold every 5th)
  const L = [-0.55, -0.6, 0.58]; const ll = Math.hypot(...L); L[0] /= ll; L[1] /= ll; L[2] /= ll;
  // impassable ground, sampled smoothly between cells so edges follow the terrain instead of the grid
  // (each level is blurred a little, then read bilinearly and cut at half: rounded outlines like contour lines, not grid steps)
  const ST = T.steep;
  let B1 = null, B2 = null;
  if (ST) {
    B1 = T.steepBlur(1); B2 = T.steepBlur(2);
  }
  const bil = (B, px, py) => {
    const fx = U.clamp((px + 0.5) / PX - 0.5, 0, N - 1.001), fy = U.clamp((py + 0.5) / PX - 0.5, 0, T.NY - 1.001);
    const i = fx | 0, j = fy | 0, tx = fx - i, ty2 = fy - j, k = j * N + i;
    return B[k] * (1 - tx) * (1 - ty2) + B[k + 1] * tx * (1 - ty2) + B[k + N] * (1 - tx) * ty2 + B[k + N + 1] * tx * ty2;
  };
  // 0..2 like the grid: >0.5 steep, >1.5 cliff
  const steepF = (px, py) => {
    if (!ST) return 0;
    const a = bil(B1, px, py); if (a < 0.3) return 0;
    const b = bil(B2, px, py);
    return (a > 0.5 ? 1 : a * 2 - 0.1) + (b > 0.5 ? 1 : 0) - 0.4 + U.clamp((a - 0.5) * 2, 0, 0.4);
  };
  for (let py = 0; py < SH; py++) for (let px = 0; px < S; px++) {
    const k = py * S + px, hh = H[k];
    const hl = H[px > 0 ? k - 1 : k], hr = H[px < S - 1 ? k + 1 : k], hu = H[py > 0 ? k - S : k], hd = H[py < SH - 1 ? k + S : k];
    const gx = (hr - hl) / (2 * mpp) * 2.2, gy = (hd - hu) / (2 * mpp) * 2.2;
    const nl = Math.hypot(gx, gy, 1);
    const shade = U.clamp(0.62 + 0.55 * ((-gx * L[0] - gy * L[1] + L[2]) / nl - 0.55), 0.45, 1.25);
    const t = T.type[((py / PX) | 0) * N + ((px / PX) | 0)];
    const e = U.clamp(hh / T.maxH, 0, 1), v = (nz(px / 9, py / 9, 2) - 0.5);
    let rr, gg, bb;
    if (t === T.WATER) { const dep = hh < 0 ? U.clamp(-hh / 6, 0, 1) : 0.45; rr = 70 - dep * 25; gg = 112 - dep * 25; bb = 142 - dep * 15; }
    else if (t === T.FOREST) {
      const c2 = nz(px / 3.5, py / 3.5, 2) - 0.5, bi = T.bio[((py / PX) | 0) * N + ((px / PX) | 0)];
      if (bi === T.SNOW) { rr = 70 + c2 * 30; gg = 96 + c2 * 34; bb = 84 + c2 * 24; } // snowy conifers
      else if (bi === T.DESERT) { rr = 120 + c2 * 30; gg = 124 + c2 * 34; bb = 70 + c2 * 20; } // scrub
      else { rr = 50 + c2 * 30; gg = 84 + c2 * 40; bb = 44 + c2 * 20; }
    }
    else if (t === T.TOWN) { rr = 150 + v * 10; gg = 146 + v * 10; bb = 134 + v * 10; }
    else {
      const bi = T.bio[((py / PX) | 0) * N + ((px / PX) | 0)];
      if (bi === T.DESERT) { rr = 206 + v * 16 - e * 20; gg = 182 + v * 14 - e * 18; bb = 126 + v * 10 - e * 10; }
      else if (bi === T.SNOW) { rr = 226 + v * 12; gg = 230 + v * 12; bb = 236 + v * 10; }
      else if (bi === T.SWAMP) { rr = 92 + v * 16; gg = 112 + v * 16; bb = 74 + v * 10; }
      else { rr = U.lerp(116, 178, e) + v * 14; gg = U.lerp(146, 164, e) + v * 14; bb = U.lerp(78, 112, e) + v * 8; }
    }
    // steep ground (vehicles can't climb): bare scree; cliffs (nobody can): dark rock hatched downhill, like a survey map's cliff symbol
    let sf = 0;
    if (ST && t !== T.WATER && t !== T.TOWN) {
      sf = steepF(px, py);
      if (sf > 0.5) {
        const bi = T.bio[((py / PX) | 0) * N + ((px / PX) | 0)], grain = nz(px / 1.6, py / 1.6, 2) - 0.5;
        let r0 = 136, g0 = 126, b0 = 110;
        if (bi === T.SNOW) { r0 = 158; g0 = 162; b0 = 170; } else if (bi === T.DESERT) { r0 = 170; g0 = 140; b0 = 102; }
        const cliff = sf > 1.5, dk = cliff ? 0.72 : 0.94;
        const mix = U.clamp((sf - 0.5) * 3, 0, 1) * (t === T.FOREST ? 0.7 : 0.88);
        rr = U.lerp(rr, (r0 + grain * 30 + v * 10) * dk, mix);
        gg = U.lerp(gg, (g0 + grain * 28 + v * 10) * dk, mix);
        bb = U.lerp(bb, (b0 + grain * 24 + v * 8) * dk, mix);
        if (cliff) {
          const gl = Math.hypot(gx, gy) || 1, sp = (px * -gy + py * gx) / gl;
          const per = 2.2 * PX;
          if ((((sp % per) + per) % per) < PX * 0.6) { rr *= 0.62; gg *= 0.62; bb *= 0.62; }
        }
      }
    }
    const sh = t === T.WATER ? 0.95 + (shade - 0.95) * 0.2 : shade;
    rr *= sh; gg *= sh; bb *= sh;
    // crisp edge where the ground becomes impassable
    if (ST && t !== T.WATER && t !== T.TOWN) {
      const fr = steepF(px + 1, py), fd = steepF(px, py + 1);
      if ((sf > 1.5) !== (fr > 1.5) || (sf > 1.5) !== (fd > 1.5)) { rr *= 0.5; gg *= 0.5; bb *= 0.5; }

    }
    // contour lines every 10 m (bold every 50 m)
    if (t !== T.WATER) {
      const bnd = Math.floor(hh / CI), br = Math.floor(hr / CI), bd = Math.floor(hd / CI);
      if (bnd !== br || bnd !== bd) {
        const major = Math.max(bnd, br, bd) % 5 === 0;
        const f = major ? 0.62 : 0.8; rr *= f; gg *= f; bb *= f;
      }
    }
    const o = k * 4; d[o] = rr; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // buildings
  for (let j = 0; j < T.NY; j++) for (let i = 0; i < N; i++) {
    if (T.type[j * N + i] !== T.TOWN) continue;
    const hs = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
    if (hs > 0.72) continue;
    const hs2 = Math.abs(Math.sin(i * 39.34 + j * 11.13) * 9631.7) % 1;
    const w = PX * (0.55 + 0.4 * hs2), hgt = PX * (0.55 + 0.4 * hs);
    const x = i * PX + (PX - w) * hs, y = j * PX + (PX - hgt) * hs2;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 0.8, y + 0.8, w, hgt);
    ctx.fillStyle = hs2 < 0.35 ? '#8c5a4a' : hs2 < 0.7 ? '#6d6760' : '#7c7466';
    ctx.fillRect(x, y, w, hgt);
  }
  // roads
  const k = PX / C;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // casing first, then fill; smaller roads under bigger ones
  const FILL = { highway: '#e8c878', road: '#d6c597', lane: '#d6c597', local: '#cdbd92', track: '#bfa97e', street: '#cfc6ae' };
  const rank = { street: 0, track: 1, local: 2, road: 3, lane: 3, highway: 4 };
  const roads = T.roads.slice().sort((a, b) => (rank[a.cls] || 0) - (rank[b.cls] || 0));
  for (const casing of [true, false]) for (const rd of roads) {
    const w = rd.w || 9;
    ctx.lineWidth = (casing ? w + (rd.cls === 'street' ? 2 : 4) : w) * k;
    ctx.strokeStyle = casing ? (rd.cls === 'highway' ? '#5a4a2c' : '#4c4232') : FILL[rd.cls] || '#d6c597';
    ctx.beginPath(); ctx.moveTo(rd[0].x * k, rd[0].y * k);
    for (let i = 1; i < rd.length; i++) ctx.lineTo(rd[i].x * k, rd[i].y * k);
    ctx.stroke();
  }
  // bridges: darker edges where road crosses water
  T.canvas = cv;
  // minimap: longest side 220 px (more on very long maps)
  const asp = Math.max(T.WX, T.WY) / Math.min(T.WX, T.WY);
  const long = asp > 2 ? Math.min(420, 220 * Math.sqrt(asp)) : 220; // very long maps get a wider minimap
  const mk = long / Math.max(T.WX, T.WY);
  const mm = document.createElement('canvas'); mm.width = Math.round(T.WX * mk); mm.height = Math.round(T.WY * mk);
  mm.getContext('2d').drawImage(cv, 0, 0, mm.width, mm.height);
  T.mini = mm;
};
