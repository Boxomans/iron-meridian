'use strict';
// ---------- line of sight ----------
// Rays are sampled across the heightmap; forests and towns have depth-based obstruction.
// Smoke clouds block rays passing through them near the ground.
const LOS = { FOREST_H: 14, TOWN_H: 11, FOREST_DEPTH: 70, TOWN_DEPTH: 45, SMOKE_H: 28 };

// returns fraction t (0..1) of the ray where it is first blocked; 1 = clear.
// Terrain blocks outright. Forest canopy / buildings only block once the ray has travelled
// FOREST_DEPTH / TOWN_DEPTH metres through them below canopy height (you can see a little way into woods).
LOS.ray = function (ax, ay, ah, bx, by, bh, smokes, stepLen) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if (d < 1) return 1;
  // 8 m samples, coarser on long rays (at most ~150 samples: 20 m at 3 km) so long sight lines stay cheap
  const step = stepLen || Math.max(T.CELL * 0.8, d / 150);
  const n = Math.ceil(d / step), sl = d / n;
  let block = 1, fd = 0, td = 0;
  for (let i = 1; i < n; i++) {
    const t = i / n, x = ax + dx * t, y = ay + dy * t;
    const g = T.heightAt(x, y), lh = ah + (bh - ah) * t;
    if (g > lh) { block = t; break; }
    const ty = T.coverAt(x, y);
    if (ty === T.FOREST && lh < g + LOS.FOREST_H) { fd += sl; if (fd > LOS.FOREST_DEPTH) { block = t; break; } }
    else if (ty === T.TOWN && lh < g + LOS.TOWN_H) { td += sl; if (td > LOS.TOWN_DEPTH) { block = t; break; } }
  }
  if (smokes && smokes.length) {
    const d2 = d * d;
    for (const s of smokes) {
      let tc = ((s.x - ax) * dx + (s.y - ay) * dy) / d2;
      tc = U.clamp(tc, 0, 1);
      if (tc >= block) continue;
      const px = ax + dx * tc, py = ay + dy * tc;
      if (Math.hypot(px - s.x, py - s.y) < s.r) {
        const lh = ah + (bh - ah) * tc;
        if (lh < T.heightAt(s.x, s.y) + LOS.SMOKE_H) block = Math.max(0, tc - s.r / d * 0.5);
      }
    }
  }
  return block;
};
// unit-to-unit sight is asked for by spotting, targeting and firing many times a second: a result is reused for
// 0.6 s while neither end has moved more than 12 m
LOS.cache = new Map(); LOS.pruneT = 0;
LOS.between = function (a, b) {
  const now = G.time || 0, k = a.id * 1048576 + b.id, c = LOS.cache.get(k);
  if (c && now >= c.t && now - c.t < 0.6 && Math.abs(c.ax - a.x) + Math.abs(c.ay - a.y) < 12 && Math.abs(c.bx - b.x) + Math.abs(c.by - b.y) < 12) return c.v;
  const v = LOS.ray(a.x, a.y, a.eyeH(), b.x, b.y, b.topH(), G.smokes) >= 1;
  if (c) { c.t = now; c.v = v; c.ax = a.x; c.ay = a.y; c.bx = b.x; c.by = b.y; }
  else LOS.cache.set(k, { t: now, v, ax: a.x, ay: a.y, bx: b.x, by: b.y });
  if (now - LOS.pruneT > 5 || now < LOS.pruneT) { LOS.pruneT = now; for (const [kk, cc] of LOS.cache) if (now - cc.t > 1 || now < cc.t) LOS.cache.delete(kk); }
  return v;
};
