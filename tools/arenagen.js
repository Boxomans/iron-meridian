// Dev tool: generates the Meridia arenas and returns the arenas.js source.
// Run inside the game page (it uses WG, T and MENU.SIZES): tools/run-arenagen.js does this in Electron.
// Each arena = a site on Meridia + lane roads (stored in continent km, so they become part of Meridia)
// + the five zones for each map size. Re-run only together with a WG.VERSION bump.
(function () {
  const SEED = WG.MERIDIA_SEED, KIND = 1;
  WG.seed = null; WG.init(SEED, KIND);
  WG.lanes = [];
  const SIZES = MENU.SIZES.filter(s => !s.custom);
  const fp = (cx, cy, rot) => SIZES.every(s => WG.inBounds(cx, cy, s.wx / 1000, s.wy / 1000, rot) && WG.okSea(WG.assess(cx, cy, s.wx / 1000, s.wy / 1000, rot)));
  const rnd = U.rng(20261217);
  const nearTown = (cx, cy, d) => WG.towns.filter(t => Math.hypot(t.x - cx, t.y - cy) < d).length;

  const REGIONS = [
    { id: 'coast', name: 'Coast', note: 'Beaches and headlands, with the sea on one flank', t: 1, rot: 0 },
    { id: 'plains', name: 'Central Plains', note: 'Farmland, villages and river crossings', t: 2, rot: 0 },
    { id: 'passes', name: 'Mountain Pass', note: 'A highway pass through the range; the fight runs north–south across it', t: -1, rot: 90 },
    { id: 'desert', name: 'Northern Desert', note: 'Open sand and dunes beyond the range', t: 6, rot: 0 },
    { id: 'swamps', name: 'Eastern Swamps', note: 'Marsh, ponds and causeway roads', t: 8, rot: 0 },
  ];
  const sites = [];
  for (const R of REGIONS) {
    let best = null, bs = -Infinity;
    if (R.id === 'passes') {
      // a saddle: walk the crest of the range west to east and take the lowest point that is still mountain country
      for (let X = 120; X <= WG.SX - 120; X += 2) {
        let crest = null, cm = -1;
        for (let Y = 60; Y <= 320; Y += 1) { const s = WG.sample(X, Y); if (s.M > cm) { cm = s.M; crest = Y; } }
        if (cm < 0.35) continue;
        // along the crest line, a pass is where the crest dips
        const sc = -cm + (cm > 0.4 && cm < 0.65 ? 1 : 0) + rnd() * 0.02;
        if (sc > bs && fp(X, crest, 90)) { bs = sc; best = { x: X, y: crest }; }
      }
    } else if (R.id === 'coast') {
      // walk the shoreline and stand a little inland, so the sea runs along one flank
      for (let X = 20; X <= WG.SX - 20; X += 1.5) {
        let shore = null;
        for (let Y = 300; Y < WG.SY - 5; Y += 0.5) if (WG.sample(X, Y).L < 0) { shore = Y; break; }
        if (!shore) continue;
        for (const back of [1.6, 1.9, 2.2]) {
          const cx = X, cy = shore - back, a = WG.assess(cx, cy, 4, 4, 0);
          if (!WG.fits(1, a) || !fp(cx, cy, 0)) continue;
          const sc = a.sea + Math.min(3, nearTown(cx, cy, 6)) * 0.15 - a.S + rnd() * 0.05;
          if (sc > bs) { bs = sc; best = { x: cx, y: cy }; }
        }
      }
    } else {
      for (let k = 0; k < 6000; k++) {
        const cx = 12 + rnd() * (WG.SX - 24), cy = 6 + rnd() * (WG.SY - 12);
        const a = WG.assess(cx, cy, 4, 4, 0);
        if (!WG.fits(R.t, a) || !fp(cx, cy, 0)) continue;
        const sc = WG.score(R.t, a) + Math.min(3, nearTown(cx, cy, 6)) * 0.3 + WG.villagesIn(cx - 3, cy - 3, cx + 3, cy + 3).length * 0.05 + rnd() * 0.1;
        if (sc > bs) { bs = sc; best = { x: cx, y: cy }; }
      }
    }
    if (!best) { console.warn('no site for', R.id); continue; }
    sites.push({ ...R, x: Math.round(best.x * 10) / 10, y: Math.round(best.y * 10) / 10 });
  }

  // ---- lane roads for each site ----
  const dp = (pts, tol) => { // Douglas–Peucker
    if (pts.length < 3) return pts;
    const a = pts[0], b = pts[pts.length - 1];
    let md = 0, mi = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], vx = b.x - a.x, vy = b.y - a.y, l = Math.hypot(vx, vy) || 1;
      const d = Math.abs((p.x - a.x) * vy - (p.y - a.y) * vx) / l;
      if (d > md) { md = d; mi = i; }
    }
    if (md <= tol) return [a, b];
    return dp(pts.slice(0, mi + 1), tol).slice(0, -1).concat(dp(pts.slice(mi), tol));
  };
  const allLanes = [];
  for (const S of sites) {
    // one big working map covering every size of this arena
    T.setSize(19000, 7000, 'line');
    T.generate(SEED, { x: S.x, y: S.y, rot: S.rot }, KIND);
    const RG = T.WX / 20, RGY = T.WY / 20, base = new Float32Array(RG * RGY), roadGrid = new Uint8Array(RG * RGY);
    for (let j = 0; j < RGY; j++) for (let i = 0; i < RG; i++) {
      const wx = (i + 0.5) * 20, wy = (j + 0.5) * 20, t = T.typeAt(wx, wy);
      base[j * RG + i] = 1 + T.slopeAt(wx, wy) * 60 + (t === T.FOREST ? 1.5 : 0) + (t === T.WATER ? 25 : 0) - (t === T.TOWN ? 0.2 : 0);
      if (t === T.ROAD) roadGrid[j * RG + i] = 1;
    }
    const mid = T.WY / 2;
    const lanes = [{ off: -750, x0: 200, x1: T.WX - 200 }, { off: 750, x0: 200, x1: T.WX - 200 },
      { off: -2300, x0: T.WX / 2 - 3200, x1: T.WX / 2 + 3200 }, { off: 2300, x0: T.WX / 2 - 3200, x1: T.WX / 2 + 3200 }];
    S.lanes = [];
    for (const ln of lanes) {
      const yc = mid + ln.off, band = 380;
      const b2 = new Float32Array(base.length);
      for (let j = 0; j < RGY; j++) { const dy = Math.abs((j + 0.5) * 20 - yc), pen = dy > band ? Math.pow((dy - band) / 120, 2) * 2 : 0; for (let i = 0; i < RG; i++) b2[j * RG + i] = base[j * RG + i] + pen; }
      const path = T.roadPath({ x: ln.x0, y: yc }, { x: ln.x1, y: yc }, roadGrid, RG, RGY, b2);
      if (!path) continue;
      const sm = T.chaikin(T.chaikin(path));
      const simp = dp(sm, 2);
      const world = simp.map(p => { const [X, Y] = T.toW(p.x, p.y); return { x: Math.round(X * 10000) / 10000, y: Math.round(Y * 10000) / 10000 }; });
      allLanes.push(world);
      S.lanes.push(allLanes.length - 1);
    }
  }
  WG.lanes = allLanes;

  // ---- zones for every size ----
  for (const S of sites) {
    S.sizes = {};
    for (const sz of SIZES) {
      T.setSize(sz.wx, sz.wy, sz.layout);
      T.generate(SEED, { x: S.x, y: S.y, rot: S.rot }, KIND);
      const zones = T.pickZones({ lanes: true }).map(z => ({ name: z.name, x: Math.round(z.x), y: Math.round(z.y), r: Math.round(z.r), val: z.val, label: z.label }));
      const laneRoads = T.roads.filter(r => r.cls === 'lane').length;
      S.sizes[sz.name] = { zones, lanes: laneRoads };
    }
    delete S.t;
  }
  const out = { version: WG.VERSION, seed: SEED, lanes: allLanes, regions: sites.map(s => ({ id: s.id, name: s.name, note: s.note, x: s.x, y: s.y, rot: s.rot, sizes: s.sizes })) };
  return "'use strict';\n// Meridia arenas — generated by tools/arenagen.js for WG.VERSION " + WG.VERSION + ". Do not edit by hand;\n// regenerate (and bump WG.VERSION) if the continent generator changes.\nconst ARENAS = " + JSON.stringify(out) + ';\n';
})();
