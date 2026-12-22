'use strict';
// ---------- pathfinding (A* on a 20 m navigation grid) ----------
const Path = { NGX: 200, NGY: 200, NC: 20, factors: {}, gen: 0 };

// speed multiplier by movement class and terrain type [open, forest, town, water, road]
Path.TABLE = {
  track: [0.65, 0.3, 0.45, 0, 1],
  wheel: [0.5, 0.18, 0.5, 0, 1],
  foot: [0.95, 0.8, 0.9, 0, 1],
};
// ground multiplier by movement class [temperate, sand, snow, marsh] (not on roads)
Path.BIO = {
  track: [1, 0.85, 0.7, 0.45],
  wheel: [1, 0.7, 0.5, 0.25],
  foot: [1, 0.8, 0.6, 0.55],
};
Path.terrainFactor = function (move, ty, amph, bio, river) {
  if (move === 'air') return 1;
  if (move === 'boat') return ty === T.WATER ? 1 : 0; // boats: any water, sea or river
  // only infantry and amphibious vehicles (the BMP family) can cross, and only rivers — lakes and the sea stop everyone
  if (ty === T.WATER) return !river ? 0 : move === 'foot' ? 0.15 : amph ? 0.2 : 0;
  return Path.TABLE[move][ty] * (ty === T.ROAD || !bio ? 1 : Path.BIO[move][bio]);
};
// steepness level that stops this kind of mover: vehicles at 1 (steep), infantry only at 2 (cliffs), aircraft never
Path.steepLimit = move => move === 'air' || move === 'boat' ? 9 : move === 'foot' ? 2 : 1;
Path.slopeMul = (move, s) => move === 'foot' ? Math.max(0.5, 1 - s * 1.5) : Math.max(0.3, 1 - s * 2.5);

// ---- danger: where each side has been losing units. The AI routes around it (Path.find), and it fades over a few minutes ----
Path.DC = 100;
Path.initDanger = function () {
  Path.DNX = Math.ceil(T.WX / Path.DC); Path.DNY = Math.ceil(T.WY / Path.DC);
  Path.danger = { B: new Float32Array(Path.DNX * Path.DNY), R: new Float32Array(Path.DNX * Path.DNY) };
  Path.dangerVer = { B: 0, R: 0 };
};
Path.addDanger = function (side, x, y, v) {
  const D = Path.danger[side], R = 3; // spread over ~300 m
  const ci = Math.floor(x / Path.DC), cj = Math.floor(y / Path.DC);
  for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
    if (i < 0 || j < 0 || i >= Path.DNX || j >= Path.DNY) continue;
    const d = Math.hypot(i - ci, j - cj); if (d > R) continue;
    const k = j * Path.DNX + i; D[k] = Math.min(12, D[k] + v * (1 - d / (R + 1)));
  }
  Path.dangerVer[side]++;
};
Path.decayDanger = function (dt) { // half-life about 3 minutes
  const f = Math.pow(0.5, dt / 180);
  for (const s of ['B', 'R']) { const D = Path.danger[s]; for (let k = 0; k < D.length; k++) if (D[k] > 0.01) D[k] *= f; else D[k] = 0; }
};
Path.dangerAt = (side, x, y) => { const i = Math.floor(x / Path.DC), j = Math.floor(y / Path.DC); return i < 0 || j < 0 || i >= Path.DNX || j >= Path.DNY ? 0 : Path.danger[side][j * Path.DNX + i]; };
// how much known danger lies on the rest of a unit's path
Path.dangerAhead = function (u) {
  if (!u.path) return 0;
  let sum = 0, px = u.x, py = u.y;
  for (let i = u.pathIdx || 0; i < u.path.length; i++) {
    const p = u.path[i], L = Math.hypot(p.x - px, p.y - py), n = Math.ceil(L / 50);
    for (let q = 1; q <= n; q++) sum += Path.dangerAt(u.side, px + (p.x - px) * q / n, py + (p.y - py) * q / n) * 50 / 100;
    px = p.x; py = p.y;
  }
  return sum;
};

Path.KEYS = ['track', 'wheel', 'foot', 'track_a', 'wheel_a', 'boat'];
// speed factor of one 20 m nav cell for a movement key (also marks Path.wet)
Path.cellFactor = function (key, i, j) {
  const move = key.split('_')[0], amph = key.endsWith('_a'), NGX = Path.NGX, NC = Path.NC;
  if (move === 'boat') { // a cell is navigable if any of it is water (bridges included: boats pass underneath)
    let w = 0;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (T.type[(j * 2 + dy) * T.NX + (i * 2 + dx)] === T.WATER) w++;
    return w >= 2 ? 1 : w ? 0.6 : 0;
  }
  let sum = 0, road = false, wet = false, blocked = false;
  for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
    const ci = (j * 2 + dy) * T.NX + (i * 2 + dx), ty = T.type[ci];
    if (ty === T.ROAD || T.deck[ci]) { road = true; sum += 1; continue; }
    if (T.steep && T.steep[ci] >= (move === 'foot' ? 2 : 1)) blocked = true; // too steep for vehicles / cliff for anyone
    if (ty === T.WATER) wet = true;
    const tf = Path.terrainFactor(move, ty, amph, T.bio[ci], T.river[ci]);
    if (tf <= 0 && ty === T.WATER) blocked = true; // any water this unit can't cross closes the cell: no squeezing past rivers at the edges
    sum += tf;
  }
  Path.wet[j * NGX + i] = wet && !road ? 1 : 0;
  let f = road ? 1 : blocked ? 0 : sum / 4;
  if (!road && f > 0) f *= Path.slopeMul(move, T.slopeAt((i + 0.5) * NC, (j + 0.5) * NC));
  return f;
};
// connected regions (4-neighbour, matching the no-corner-cutting rule), so unreachable goals are known without searching the whole map
Path.buildComps = function (key) {
  const NGX = Path.NGX, NGY = Path.NGY, arr = Path.factors[key];
  const comp = new Int32Array(NGX * NGY).fill(-1), stack = new Int32Array(NGX * NGY);
  let nc = 0;
  for (let k0 = 0; k0 < NGX * NGY; k0++) {
    if (arr[k0] <= 0 || comp[k0] >= 0) continue;
    let sp = 0; stack[sp++] = k0; comp[k0] = nc;
    while (sp) {
      const k = stack[--sp], x = k % NGX, y = (k / NGX) | 0;
      if (x > 0 && arr[k - 1] > 0 && comp[k - 1] < 0) { comp[k - 1] = nc; stack[sp++] = k - 1; }
      if (x < NGX - 1 && arr[k + 1] > 0 && comp[k + 1] < 0) { comp[k + 1] = nc; stack[sp++] = k + 1; }
      if (y > 0 && arr[k - NGX] > 0 && comp[k - NGX] < 0) { comp[k - NGX] = nc; stack[sp++] = k - NGX; }
      if (y < NGY - 1 && arr[k + NGX] > 0 && comp[k + NGX] < 0) { comp[k + NGX] = nc; stack[sp++] = k + NGX; }
    }
    nc++;
  }
  Path.comps[key] = comp;
};
// the ground changed in a box (a bridge was laid): recompute those nav cells and the connected regions
Path.patch = function (x0, y0, x1, y1) {
  const NC = Path.NC, i0 = Math.max(0, Math.floor(x0 / NC) - 1), j0 = Math.max(0, Math.floor(y0 / NC) - 1), i1 = Math.min(Path.NGX - 1, Math.floor(x1 / NC) + 1), j1 = Math.min(Path.NGY - 1, Math.floor(y1 / NC) + 1);
  for (const key of Path.KEYS) {
    if (key === 'boat') continue; // boats still pass under
    const arr = Path.factors[key];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) arr[j * Path.NGX + i] = Path.cellFactor(key, i, j);
    Path.buildComps(key);
  }
};
Path.init = function () {
  Path.initDanger();
  Path.NGX = T.NX / 2; Path.NGY = T.NY / 2;
  const NGX = Path.NGX, NGY = Path.NGY, NC = Path.NC;
  Path.wet = new Uint8Array(NGX * NGY); Path.comps = {};
  for (const key of Path.KEYS) {
    const arr = new Float32Array(NGX * NGY);
    for (let j = 0; j < NGY; j++) for (let i = 0; i < NGX; i++) arr[j * NGX + i] = Path.cellFactor(key, i, j);
    Path.factors[key] = arr;
    Path.buildComps(key);
  }
  // a zone out on the water: only boats can take it, and it gets a name that fits
  const SEA = ['Anchorage', 'The Shoals', 'Outer Roads', 'Deep Channel', 'Sound', 'Reef', 'Buoy 7', 'Lightship'], RIVER = ['Narrows', 'Ferry Crossing', 'River Bend', 'Sandbar'];
  let ns = 0, nr = 0;
  for (const z of T.zones || []) {
    z.wet = T.wetAt(z.x, z.y);
    if (z.wet && !z.seaName) { z.seaName = true; z.label = T.riverAt(z.x, z.y) ? RIVER[(nr++ + (z.x | 0)) % RIVER.length] : SEA[(ns++ + (z.x | 0)) % SEA.length]; }
  }
  Path.g = new Float32Array(NGX * NGY);
  Path.came = new Int32Array(NGX * NGY);
  Path.stamp = new Uint32Array(NGX * NGY);
  Path.closed = new Uint32Array(NGX * NGY);
};

// actual speed factor at a unit's position
Path.moveFactor = function (u) {
  const def = u.def;
  if (def.move === 'air') return 1;
  if (def.move === 'boat') return T.typeAt(u.x, u.y) === T.WATER ? 1 : 0.7; // brushing the bank of a narrow river
  const ty = T.typeAt(u.x, u.y);
  if (ty === T.WATER && T.deckAt(u.x, u.y)) return 1; // on a bridge
  let f = Path.terrainFactor(def.move, ty, def.amph, T.bioAt(u.x, u.y), T.riverAt(u.x, u.y));
  if (f <= 0) f = 0.12; // wading / unstuck
  if (ty !== T.ROAD) f *= Path.slopeMul(def.move, T.slopeAt(u.x, u.y));
  return f;
};

Path.find = function (u, tx, ty, useRoads) {
  const NGX = Path.NGX, NGY = Path.NGY, NC = Path.NC, def = u.def;
  const FK = def.move + (def.amph && def.move !== 'foot' ? '_a' : ''), F = Path.factors[FK], CP = Path.comps && Path.comps[FK];
  if (!F) return [{ x: tx, y: ty }];
  // normal moves don't prefer roads; fast moves do
  const cap = useRoads || def.move === 'boat' ? 1 : Math.min(1, Path.terrainFactor(def.move, T.OPEN, false) * 1.15);
  const toIdx = (x, y) => U.clamp(Math.floor(y / NC), 0, NGY - 1) * NGX + U.clamp(Math.floor(x / NC), 0, NGX - 1);
  let s = toIdx(u.x, u.y);
  // standing somewhere this unit can't normally go (dropped off on steep ground, say): route out from the nearest open cell
  if (F[s] <= 0) { const s2 = Path.nearestPassable(F, s); if (s2 >= 0) s = s2; }
  let g = toIdx(tx, ty), exact = true;
  if (F[g] <= 0) { g = Path.nearestPassable(F, g); exact = false; if (g < 0) return null; }
  // goal in a region this unit can't reach (across a river with no bridge, say): aim for the closest point it can reach instead
  if (CP) {
    let cs = CP[s];
    if (cs < 0) { const s2 = Path.nearestPassable(F, s); cs = s2 >= 0 ? CP[s2] : -1; }
    if (cs >= 0 && CP[g] !== cs) { const g2 = Path.nearestInComp(CP, cs, g); if (g2 < 0) return [{ x: u.x, y: u.y }]; g = g2; exact = false; }
  }
  const gen = ++Path.gen, G0 = Path.g, came = Path.came, stamp = Path.stamp, closed = Path.closed;
  const gx = g % NGX, gy = (g / NGX) | 0;
  const heap = new Heap();
  // the AI steers clear of places where it has been losing units: each point of danger adds 1.5× the cell's crossing cost
  const crossPen = (def.swim || 120) * (def.speed || 10) / 3.6; // the preparation time, in this unit's own travel
  const D = u.side !== G.player && Path.danger ? Path.danger[u.side] : null, DR = NC / Path.DC;
  G0[s] = 0; stamp[s] = gen; came[s] = -1;
  heap.push(s, 0);
  let found = false, best = s, bestH = Infinity;
  let expanded = 0;
  while (heap.size) {
    const c = heap.pop();
    if (c === g) { found = true; break; }
    if (++expanded > 30000) break; // very long search: take the best partial route and search again from there later
    { const hx = c % NGX - gx, hy = ((c / NGX) | 0) - gy, hh = hx * hx + hy * hy; if (hh < bestH) { bestH = hh; best = c; } }
    if (closed[c] === gen) continue;
    closed[c] = gen;
    const cx = c % NGX, cy = (c / NGX) | 0, gc = G0[c];
    for (let k = 0; k < 8; k++) {
      const dx = Path.DX[k], dy = Path.DY[k];
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= NGX || ny >= NGY) continue;
      const n = ny * NGX + nx;
      let f = F[n];
      if (f <= 0 || closed[n] === gen) continue;
      if (dx && dy && (F[cy * NGX + nx] <= 0 || F[ny * NGX + cx] <= 0)) continue; // no corner cutting
      if (f > cap) f = cap;
      let ng = gc + (dx && dy ? 1.4142 : 1) * NC / f;
      // a river crossing costs the 1–2 minutes of preparation at the bank, so a bridge nearby still wins
      if (Path.wet[n] && !Path.wet[c]) ng += crossPen;
      if (D) { const dv = D[((ny * DR) | 0) * Path.DNX + ((nx * DR) | 0)]; if (dv > 0.05) ng += (dx && dy ? 1.4142 : 1) * NC / f * 1.5 * dv; }
      if (stamp[n] !== gen || ng < G0[n]) {
        stamp[n] = gen; G0[n] = ng; came[n] = c;
        heap.push(n, ng + Math.hypot(nx - gx, ny - gy) * NC / cap * 1.8); // weighted: a near-best route found far faster than the provably best one
      }
    }
  }
  // unreachable (across water it can't cross): go as close as it can get instead of driving straight into the river
  if (!found) { if (best === s) return [{ x: u.x, y: u.y }]; g = best; exact = false; u.partialPath = true; } else u.partialPath = false;
  const cells = [];
  for (let c = g; c >= 0 && c !== s; c = came[c]) cells.push(c);
  cells.reverse();
  // each waypoint goes on a 10 m piece of its cell the unit can really be on (the deck of a narrow or diagonal
  // bridge, not the water beside it; open water for a boat, not the shore), nearest the previous waypoint
  const mv = def.move, amph = !!def.amph;
  let prev = { x: u.x, y: u.y };
  const pts = cells.map(c => {
    const i = c % NGX, j = (c / NGX) | 0;
    let bx = (i + 0.5) * NC, by = (j + 0.5) * NC, bd = Infinity, road = false;
    if (mv !== 'boat') for (let q = 0; q < 4; q++) { const ci = (j * 2 + (q >> 1)) * T.NX + i * 2 + (q & 1); if (T.type[ci] === T.ROAD || T.deck[ci]) road = true; }
    for (let q = 0; q < 4; q++) {
      const si = i * 2 + (q & 1), sj = j * 2 + (q >> 1), ci = sj * T.NX + si;
      if (!Path.subOK(mv, amph, ci)) continue;
      if (road && T.type[ci] !== T.ROAD && !T.deck[ci]) continue;
      const x = (si + 0.5) * T.CELL, y = (sj + 0.5) * T.CELL, dd = (x - prev.x) ** 2 + (y - prev.y) ** 2;
      if (dd < bd) { bd = dd; bx = x; by = y; }
    }
    prev = { x: bx, y: by };
    return { x: bx, y: by, f: Math.min(cap, F[c]) };
  });
  if (exact) { if (pts.length) pts[pts.length - 1] = { x: tx, y: ty, f: pts[pts.length - 1].f }; else pts.push({ x: tx, y: ty, f: 1 }); }
  if (!pts.length) return [{ x: tx, y: ty }];
  // smoothing: skip waypoints when a straight line is no worse than the path's own terrain
  const res = [];
  let cur = { x: u.x, y: u.y }, i = 0;
  while (i < pts.length) {
    let j = Math.min(pts.length - 1, i + 16);
    for (; j > i; j--) {
      let minF = 9;
      for (let q = i; q <= j; q++) if (pts[q].f < minF) minF = pts[q].f;
      if (Path.straightOK(F, cap, cur, pts[j], minF * 0.9, mv, amph)) break;
    }
    res.push({ x: pts[j].x, y: pts[j].y });
    cur = pts[j]; i = j + 1;
  }
  return res;
};
// nearest cell of region cs to cell g: expanding square rings, keeping the closest hit until no nearer one is possible
Path.nearestInComp = function (CP, cs, g) {
  const NGX = Path.NGX, NGY = Path.NGY, gx = g % NGX, gy = (g / NGX) | 0, RMAX = Math.max(NGX, NGY);
  let best = -1, bd = Infinity;
  for (let r = 1; r < RMAX; r++) {
    if (best >= 0 && r > Math.sqrt(bd)) break;
    for (let dy = -r; dy <= r; dy++) {
      const y = gy + dy; if (y < 0 || y >= NGY) continue;
      const step = (dy === -r || dy === r) ? 1 : 2 * r;
      for (let dx = -r; dx <= r; dx += step) {
        const x = gx + dx; if (x < 0 || x >= NGX) continue;
        const k = y * NGX + x;
        if (CP[k] === cs) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
      }
    }
  }
  return best;
};
Path.DX = [1, -1, 0, 0, 1, 1, -1, -1];
Path.DY = [0, 0, 1, -1, 1, -1, 1, -1];
// can a unit of this movement type be on 10 m terrain cell ci? (boats: water; others: not cliffs / too steep,
// and not water it can't cross, bridge decks excepted)
Path.subOK = function (mv, amph, ci) {
  const ty = T.type[ci];
  if (mv === 'boat') return ty === T.WATER;
  if (mv === 'air') return true;
  if (T.steep && T.steep[ci] >= Path.steepLimit(mv)) return false;
  if (ty === T.WATER && !(T.deck && T.deck[ci])) return Path.terrainFactor(mv, T.WATER, amph, 0, T.river ? T.river[ci] === 1 : false) > 0;
  return true;
};
Path.straightOK = function (F, cap, a, b, minF, mv, amph) {
  const NGX = Path.NGX, NGY = Path.NGY, NC = Path.NC;
  const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 4);
  for (let k = 1; k < n; k++) {
    const x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n;
    const c = U.clamp(Math.floor(y / NC), 0, NGY - 1) * NGX + U.clamp(Math.floor(x / NC), 0, NGX - 1);
    const f = Math.min(cap, F[c]);
    if (f <= 0 || f < minF) return false;
    // the straight line must stay on terrain the unit can be on at full 10 m detail (no clipping the water beside a bridge)
    if (mv && !Path.subOK(mv, amph, U.clamp((y / T.CELL) | 0, 0, T.NY - 1) * T.NX + U.clamp((x / T.CELL) | 0, 0, T.NX - 1))) return false;
    // (amphibians too: a shortcut may only touch water where the route itself is a water crossing, never the edge of a bridge)
    if (mv && amph && Path.wet[c] !== 1 && T.wetAt(x, y)) return false;
  }
  return true;
};
Path.nearestPassable = function (F, g) {
  const NGX = Path.NGX, NGY = Path.NGY, gx = g % NGX, gy = (g / NGX) | 0;
  for (let r = 1; r < 15; r++)
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
      const x = gx + dx, y = gy + dy;
      if (x < 0 || y < 0 || x >= NGX || y >= NGY) continue;
      if (F[y * NGX + x] > 0) return y * NGX + x;
    }
  return -1;
};
