'use strict';
// ---------- REDFOR AI ----------
const AI = { side: 'R', t: 0, buyT: 20 };
// the AI may play either side: x positions are written for the right-hand (REDFOR) side and mirrored for BLUFOR
AI.mx = x => AI.side === 'R' ? x : T.WX - x;
AI.base = () => ({ x: AI.mx(T.WX - 250), y: T.WY / 2 });
AI.filterFor = p => p === 'cmd' ? d => d.cmd : p === 'depot' ? d => d.depotKit : p === 'supply' ? d => d.supply > 0 && !d.depotKit && !d.supBoat : p === 'navsup' ? d => d.supBoat : p === 'radar' ? d => d.radar : p === 'bridge' ? d => d.bridge /* planes only: the airfield is bought on its own */: d => d.cat === p && !d.airfield && !d.radar && !d.bridge && !d.supBoat; // the AI doesn't use bridge layers
AI.pick = function (filter, anyCost) {
  const pts = anyCost ? Infinity : G.sides[AI.side].pts;
  const c = G.rosterDefs(AI.side).filter(d => filter(d) && G.avail(AI.side, d.key) > 0 && G.totalCost(d) <= pts);
  return c.length ? c[Math.floor(Math.random() * c.length)] : null;
};
// every usable spot in our deployment zone (20 m cells): dry level ground for land units, connected water for boats. Built once per map and side
AI.cells = function (boat) {
  const key = AI.side + (boat ? 'b' : 'l');
  if (AI._cellsT !== T.zones) { AI._cellsT = T.zones; AI._cells = {}; }
  if (AI._cells[key]) return AI._cells[key];
  const z = G.deployZone(AI.side), NC = Path.NC, out = [];
  for (let y = 40 + NC / 2; y < T.WY - 40; y += NC) for (let x = z.x0 + 20 + NC / 2; x < z.x1 - 20; x += NC) {
    if (!G.inDeploy(AI.side, x, y, boat ? { type: 'boat' } : null)) continue;
    if (boat ? AI.waterOK(x, y) : T.steepAt(x, y) === 0 && T.steepAt(x + 8, y) === 0 && T.steepAt(x - 8, y) === 0) out.push(x, y);
  }
  return (AI._cells[key] = out);
};
// a random usable spot, leaning towards (x, y): the closest of a dozen random picks. null if the zone has nowhere usable
AI.spot = function (x, y, def) {
  if (def && def.warship) { const w = A.rearWater(AI.side, T.WX / 2, T.WY / 2); return w && { x: w.x + (Math.random() - 0.5) * 200, y: w.y + (Math.random() - 0.5) * 200 }; }
  const c = AI.cells(def && def.type === 'boat'), n = c.length / 2;
  if (!n) return null;
  let bx = 0, by = 0, bd = Infinity;
  for (let k = 0; k < 12; k++) {
    const q = (Math.random() * n | 0) * 2, d = (c[q] - x) ** 2 + (c[q + 1] - y) ** 2;
    if (d < bd) { bd = d; bx = c[q]; by = c[q + 1]; }
  }
  return { x: bx, y: by };
};
AI.deploy = function () {
  AI.cmdBuyT = -1e9; AI.radarBuyT = -1e9;
  AI.placeField();
  const plan = ['depot', 'cmd', 'cmd', 'cmd', 'TNK', 'INF', 'INF', 'TNK', 'REC', 'AA', 'ART', 'INF', 'SUP', 'TNK', 'REC', 'INF', 'HEL', 'AA', 'supply', 'ART', 'SUP', 'TNK', 'INF', 'INF'];
  let i = 0;
  for (const p of plan) {
    const d = AI.pick(AI.filterFor(p));
    if (!d) continue;
    const rear = p === 'cmd' || p === 'supply' || p === 'ART' || p === 'depot';
    const x = AI.mx(rear ? T.WX - 200 - Math.random() * 200 : T.WX - 500 - Math.random() * 250);
    const y = 400 + ((i * 733) % (T.WY - 800)); i++;
    const s = AI.spot(x, y, d);
    if (s) G.buy(d.key, AI.side, s.x, s.y);
  }
  // then keep filling out the force from whatever the orbat still has, keeping ~10% in reserve
  const start = G.sides[AI.side].pts + 1, reserve = Math.max(40, start * 0.1);
  for (let n = 0; n < 80 && G.sides[AI.side].pts > reserve; n++) {
    const d = AI.choose(true);
    if (!d) break;
    const front = d.cat === 'INF' || d.cat === 'TNK' || d.cat === 'REC' || d.cat === 'SUP';
    const s = AI.spot(AI.mx(front ? T.WX - 500 - Math.random() * 250 : T.WX - 200 - Math.random() * 250), 400 + ((i++ * 733) % (T.WY - 800)), d);
    if (!s || !G.buy(d.key, AI.side, s.x, s.y)) break;
  }
};
// boats: worth having when our zone has water (a component of the boat grid) that reaches within 1.5 km of a zone. Two, three with a zone out on the water
AI.waterOK = function (x, y) {
  const c = Path.comps.boat[Math.floor(y / Path.NC) * Path.NGX + Math.floor(x / Path.NC)];
  return c >= 0 && AI.navComps().has(c);
};
AI.navComps = function () {
  if (AI._navT !== T.zones) { AI._navT = T.zones; AI._nav = {}; }
  if (AI._nav[AI.side]) return AI._nav[AI.side];
  const comp = Path.comps.boat, NGX = Path.NGX, NGY = Path.NGY, NC = Path.NC, useful = new Set(), z = G.deployZone(AI.side), size = new Map();
  for (let k = 0; k < comp.length; k++) if (comp[k] >= 0) size.set(comp[k], (size.get(comp[k]) || 0) + 1);
  for (const zn of T.zones) {
    const R = Math.ceil(1500 / NC), ci = Math.floor(zn.x / NC), cj = Math.floor(zn.y / NC);
    for (let j = Math.max(0, cj - R); j <= Math.min(NGY - 1, cj + R); j += 2) for (let i = Math.max(0, ci - R); i <= Math.min(NGX - 1, ci + R); i += 2) {
      const c = comp[j * NGX + i]; if (c >= 0 && size.get(c) > 150) useful.add(c);
    }
  }
  // ...and that we can actually launch into from our zone
  const mine = new Set();
  for (let j = 0; j < NGY; j++) for (let i = Math.floor(z.x0 / NC); i < Math.floor(z.x1 / NC); i++) { const c = comp[j * NGX + i]; if (useful.has(c)) mine.add(c); }
  AI._nav[AI.side] = mine;
  return mine;
};
AI.navWant = () => AI.navComps().size ? (T.zones.some(z => z.wet || T.wetAt(z.x, z.y)) ? 3 : 2) : 0;
AI.toward = (from, to, dist) => {
  const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
  return { x: from.x + dx / d * dist, y: from.y + dy / d * dist };
};
AI.update = function (dt) {
  AI.t -= dt;
  if (AI.t > 0) return;
  AI.t = 1.5;
  const side = AI.side, foe = G.enemy(side), base = AI.base();
  const mine = G.units.filter(u => u.alive && !u.mountedIn && u.side === side);
  const foes = G.units.filter(u => u.alive && !u.mountedIn && u.side === foe && u.visible[side]);
  let targets = T.zones.filter(z => z.owner !== side && !z.wet).sort((a, b) => U.dist(a.x, a.y, base.x, base.y) - U.dist(b.x, b.y, base.x, base.y));
  if (!targets.length) targets = T.zones.filter(z => !z.wet);
  if (!targets.length) targets = T.zones.slice();
  const primary = targets.slice(0, 2);
  const combat = mine.filter(u => !u.def.cmd && !u.def.supply && u.def.cat !== 'ART' && u.def.cat !== 'HEL' && u.def.cat !== 'AIR' && !u.def.airfield && u.def.type !== 'boat');
  let cmdIdx = 0;
  for (const u of mine) {
    if (u.routed || u.def.static) continue;
    u.ai = u.ai || { zone: null, off: { x: (Math.random() - 0.5) * 360, y: (Math.random() - 0.5) * 360 }, t: 0 };
    const cat = u.def.cat;
    if (cat === 'ART') { AI.arty(u, foes); continue; }
    if (u.def.plane) { AI.plane(u, foes, primary, base); continue; }
    if (u.def.balloon) { AI.balloon(u, primary, base); continue; }
    if (cat === 'HEL' || u.isHeli) { AI.heli(u, foes, primary, base); continue; }
    if (u.def.type === 'boat' && u.def.supply) continue; // supply boats run themselves (L.planBoatRun)
    if (u.def.warship) { AI.warship(u, foes); continue; }
    if (u.def.type === 'boat') { AI.boat(u, foes, base); continue; }
    if (u.def.bridge) { AI.layer(u, primary, base); continue; }
    if (u.def.cmd) { AI.cmd(u, AI.cmdZone(u, primary, targets, cmdIdx++), combat, base); continue; }
    if (u.def.depotKit) { if (!u.orders.length) L.establish([u]); continue; }
    if (u.def.supply) { if (!(u.autoLog && L.depots(side).length)) AI.supply(u, combat, base); continue; }
    // combat units: keep 1/3 as garrison on captured zones
    const z = u.ai.zone;
    if (!z || (!primary.includes(z) && !(z.owner === side && u.id % 3 === 0))) u.ai.zone = primary[u.id % primary.length];
    const zone = u.ai.zone;
    const om = G.cmdOut[side] && u.isInf ? 0.2 : 0.6; // capturing infantry stand inside the zone
    let dest = { x: zone.x + u.ai.off.x * om, y: zone.y + u.ai.off.y * om };
    if (cat === 'AA') dest = AI.toward(zone, base, 350);
    if (cat === 'TRN' && !u.passenger) dest = AI.toward({ x: zone.x + u.ai.off.x * 0.4, y: zone.y + u.ai.off.y * 0.4 }, base, 250);
    if (cat === 'SUP') dest = AI.toward(dest, base, 200);
    // unload infantry near objective or when enemies are close
    if (u.passenger) {
      const near = foes.some(f => !f.airborne && U.dist(f.x, f.y, u.x, u.y) < 800);
      if (U.dist(u.x, u.y, zone.x, zone.y) < 550 || near) {
        const p = G.unload(u);
        if (p) { p.ai = { zone, off: u.ai.off, t: 0 }; u.orders = []; }
      }
    }
    const d = U.dist(u.x, u.y, dest.x, dest.y);
    u.ai.t += 1.5;
    if ((u.orders.length === 0 && d > 120) || (u.ai.t > 60 && d > 200 && u.speedNow < 0.2)) {
      u.ai.t = 0;
      const far = d > 1400 && !foes.some(f => U.dist(f.x, f.y, u.x, u.y) < 1500);
      G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: far ? 'fast' : 'attack' }, false);
    }
  }
  AI.reinforce(mine);
};
AI.cmd = function (u, zone, combat, base) {
  // command units follow the troops: never out in front. They enter a zone once at least two fighting units are on it (or it's already ours),
  // otherwise trail ~250 m behind the nearest group heading there, or wait well back if nobody is
  const esc = combat.map(c => [c, U.dist(c.x, c.y, zone.x, zone.y)]).filter(e => e[1] < 2500).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const near = esc.filter(e => e[1] < 500).length;
  let dest;
  if (near >= 2 || zone.owner === AI.side) dest = { x: zone.x, y: zone.y };
  else if (esc.length) {
    let cx = 0, cy = 0; for (const [c] of esc) { cx += c.x; cy += c.y; }
    const c = { x: cx / esc.length, y: cy / esc.length };
    dest = AI.toward(c, base, 250);
    // and never closer to the zone than the troops themselves
    const dz = U.dist(dest.x, dest.y, zone.x, zone.y), dt = U.dist(c.x, c.y, zone.x, zone.y);
    if (dz < dt + 150) dest = AI.toward(zone, base, dt + 250);
  } else dest = AI.toward(zone, base, 1200);
  const last = u.ai.dest;
  if (U.dist(u.x, u.y, dest.x, dest.y) > 60 && (!u.orders.length || !last || U.dist(last.x, last.y, dest.x, dest.y) > 150)) {
    u.ai.dest = dest;
    G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: 'fast' }, false);
  }
};
// ---- rivers between a unit and its objective. Regions are the pathfinder's connected areas for the unit's way of moving
AI.cellComp = function (def, x, y) {
  const FK = def.move + (def.amph && def.move !== 'foot' ? '_a' : ''), CP = Path.comps && Path.comps[FK], F = Path.factors[FK];
  if (!CP || x < 0 || y < 0 || x >= T.WX || y >= T.WY) return -1;
  const k = Math.floor(y / Path.NC) * Path.NGX + Math.floor(x / Path.NC);
  return F[k] > 0 ? CP[k] : -1;
};
AI.compOf = function (def, x, y) {
  const c = AI.cellComp(def, x, y); if (c >= 0) return c;
  const FK = def.move + (def.amph && def.move !== 'foot' ? '_a' : ''), F = Path.factors[FK];
  if (!F) return -2;
  const k = Path.nearestPassable(F, U.clamp(Math.floor(y / Path.NC), 0, Path.NGY - 1) * Path.NGX + U.clamp(Math.floor(x / Path.NC), 0, Path.NGX - 1));
  return k >= 0 ? Path.comps[FK][k] : -1;
};
AI.canReach = (u, z) => u.def.move === 'air' || AI.compOf(u.def, u.x, u.y) === AI.compOf(u.def, z.x, z.y);
// a command unit's objective: its turn in the rotation if it can drive there; otherwise ask for a bridge and, meanwhile,
// take the nearest objective it can reach (a truck-borne HQ cut off by a river would otherwise wait at the bank forever)
AI.cmdZone = function (u, primary, targets, i) {
  const pref = primary[i % primary.length];
  if (!pref || AI.canReach(u, pref)) return pref;
  AI.wantBridge(u, pref);
  const alt = primary.concat(targets).filter(z => !z.wet && AI.canReach(u, z)).sort((a, b) => U.dist(a.x, a.y, u.x, u.y) - U.dist(b.x, b.y, u.x, u.y))[0];
  return alt || pref;
};
// where to bridge: follow a route on foot (which can wade) to the objective, find where it first leaves ground the unit
// can drive, and look nearby for a snapped bridge spot with dry, drivable ground at both ends, one on our side
AI.bridgeSpot = function (u, z) {
  const foot = { x: u.x, y: u.y, def: { move: 'foot', speed: 5, swim: 120 }, side: AI.side };
  const p = Path.find(foot, z.x, z.y, false);
  if (!p) return null;
  const my = AI.compOf(u.def, u.x, u.y), goal = AI.compOf(u.def, z.x, z.y);
  let cx = null, cy = null, prev = { x: u.x, y: u.y };
  for (const q of p) {
    const n = Math.max(1, Math.ceil(U.dist(prev.x, prev.y, q.x, q.y) / 10));
    for (let s = 1; s <= n && cx == null; s++) { const x = U.lerp(prev.x, q.x, s / n), y = U.lerp(prev.y, q.y, s / n); if (T.wetAt(x, y)) { cx = x; cy = y; } }
    if (cx != null) break;
    prev = q;
  }
  if (cx == null) return null;
  const L = T.BRIDGE_L / 2 + 12;
  let best = null, bs = Infinity;
  for (let dy = -320; dy <= 320; dy += 20) for (let dx = -320; dx <= 320; dx += 20) {
    if (!T.wetAt(cx + dx, cy + dy)) continue;
    for (const a of [0, Math.PI / 2]) {
      const b = G.bridgeSnap(cx + dx, cy + dy, a), ex = Math.cos(a) * L, ey = Math.sin(a) * L;
      const ca = AI.cellComp(u.def, b.x - ex, b.y - ey), cb = AI.cellComp(u.def, b.x + ex, b.y + ey);
      if (ca < 0 || cb < 0 || ca === cb || (ca !== my && cb !== my)) continue;
      const far = ca === my ? cb : ca, sc = U.dist(b.x, b.y, cx, cy) - (far === goal ? 1000 : 0);
      if (sc < bs) { bs = sc; best = { x: b.x, y: b.y, ang: ca === my ? a : a + Math.PI }; }
    }
  }
  return best;
};
AI.wantBridge = function (u, z) {
  AI.needBridgeT = G.time;
  const job = AI.bridgeJob;
  if (job && job.layer.alive && job.layer.orders[0] && job.layer.orders[0].t === 'bridge') return;
  if ((AI.bridgeTryT || -1e9) > G.time) return;
  AI.bridgeTryT = G.time + 20;
  const layers = G.units.filter(l => l.alive && l.side === AI.side && l.def.bridge && l.bridges > 0 && !l.mountedIn);
  if (!layers.length) return;
  const spot = AI.bridgeSpot(u, z);
  if (!spot) { AI.bridgeTryT = G.time + 90; return; } // too wide everywhere near the crossing: try again later
  const l = layers.sort((a, b) => U.dist(a.x, a.y, spot.x, spot.y) - U.dist(b.x, b.y, spot.x, spot.y))[0];
  G.order([l], { t: 'bridge', x: spot.x, y: spot.y, ang: spot.ang }, false);
  AI.bridgeJob = { layer: l, spot };
};
// bridge layers wait a little behind the front until a bridge is needed
AI.layer = function (u, primary, base) {
  if (u.orders[0] && u.orders[0].t === 'bridge') return;
  const z = primary[0]; if (!z) return;
  const dest = AI.toward(z, base, 1300);
  if (!u.orders.length && U.dist(u.x, u.y, dest.x, dest.y) > 300) G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: 'normal' }, false);
};
// boats: take zones out on the water; otherwise work along the shore nearest the zone being fought over (pathing stops them at the water's edge)
// warships stand off in the rear water nearest the fighting and shell what can be seen
AI.warship = function (u, foes) {
  if (!u.ai.st) { u.ai.st = A.rearWater(AI.side, T.WX / 2, T.WY / 2) || { x: u.x, y: u.y }; }
  if (U.dist(u.x, u.y, u.ai.st.x, u.ai.st.y) > 300) { if (!u.orders.length) G.order([u], { t: 'move', x: u.ai.st.x, y: u.ai.st.y, mode: 'normal' }, false); return; }
  AI.arty(u, foes);
};
AI.boat = function (u, foes, base) {
  // zones out on (or at the edge of) water this boat can actually sail to
  const reach = z => { const k = '_bw' + z.name; if (!u.ai[k] || u.ai[k].t < G.time - 30) { const w = AI.waterNear(u, z.x, z.y, 0); u.ai[k] = { t: G.time, ok: !!w && U.dist(w.x, w.y, z.x, z.y) < z.r * 0.9 }; } return u.ai[k].ok; };
  const wet = T.zones.filter(z => (z.wet || z.shore) && z.owner !== AI.side && reach(z));
  let tgt;
  if (wet.length) tgt = wet.reduce((a, b) => U.dist(u.x, u.y, a.x, a.y) < U.dist(u.x, u.y, b.x, b.y) ? a : b);
  else {
    const land = T.zones.filter(z => z.owner !== AI.side).sort((a, b) => U.dist(a.x, a.y, base.x, base.y) - U.dist(b.x, b.y, base.x, base.y));
    tgt = land[u.id % Math.max(1, Math.min(2, land.length))] || T.zones[u.id % T.zones.length];
  }
  if (!tgt) return;
  u.ai.t += 1.5;
  const key = tgt.x + ',' + tgt.y;
  if (u.ai.dest !== key || (!u.orders.length && U.dist(u.x, u.y, tgt.x, tgt.y) > 400 && u.ai.t > 40)) { // new objective: re-task at once
    u.ai.dest = key; u.ai.t = 0;
    const off = (u.id % 5 - 2) * 40;
    let gx = tgt.x + off, gy = tgt.y - off;
    if (!tgt.wet) { const w = AI.waterNear(u, tgt.x, tgt.y, tgt.shore ? 0 : off); if (!w) return; gx = w.x; gy = w.y; } // land objective: support it from the nearest open water
    G.order([u], { t: 'move', x: gx, y: gy, mode: 'normal' }, false); // keep going, firing on the way: boats that stop to trade shots with the shore just sit there
  }
};
// open water (water all round, 20 m out) this boat can reach, nearest to (x,y); spread boats a little by `off`
AI.waterNear = function (u, x, y, off) {
  const CP = Path.comps && Path.comps.boat, NC = Path.NC, NGX = Path.NGX;
  const cIdx = (px, py) => U.clamp((py / NC) | 0, 0, Path.NGY - 1) * NGX + U.clamp((px / NC) | 0, 0, NGX - 1);
  const mine = CP ? CP[cIdx(u.x, u.y)] : -1;
  const open = (px, py) => [[0, 0], [20, 0], [-20, 0], [0, 20], [0, -20]].every(([a, b]) => T.typeAt(px + a, py + b) === T.WATER);
  for (let r = 0; r <= 2500; r += 40) {
    const n = Math.max(1, Math.round(r / 20)), a0 = (off || 0) / 40;
    for (let k = 0; k < n; k++) {
      const a = a0 + k / n * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (px < 20 || py < 20 || px > T.WX - 20 || py > T.WY - 20 || !open(px, py)) continue;
      if (mine >= 0 && CP[cIdx(px, py)] !== mine) continue;
      return { x: px, y: py };
    }
  }
  return null;
};
AI.supply = function (u, combat, base) {
  if (!combat.length || u.orders.length) return;
  let cx = 0, cy = 0;
  for (const c of combat) { cx += c.x; cy += c.y; }
  const dest = AI.toward({ x: cx / combat.length, y: cy / combat.length }, base, 600);
  if (U.dist(u.x, u.y, dest.x, dest.y) > 250) G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: 'fast' }, false);
};
AI.arty = function (u, foes) {
  if (u.orders.length) return;
  let range = 0;
  for (const s of u.weapons) if (s.w.ind && s.w.k !== 'SMOKE' && s.ammo > 0) range = Math.max(range, s.w.rg);
  if (!range) return;
  let best = null, bs = 0;
  for (const f of foes) {
    if (f.airborne) continue;
    const d = U.dist(u.x, u.y, f.x, f.y);
    if (d > range || d < 1000) continue;
    let sc = 1 + (f.speedNow < 1 ? 1 : 0) + (f.isInf ? 0.5 : 0) + (f.def.cat === 'ART' ? 1.5 : 0);
    for (const g of foes) if (g !== f && U.dist(g.x, g.y, f.x, f.y) < 150) sc += 1;
    if (sc > bs) { bs = sc; best = f; }
  }
  if (best) G.order([u], { t: 'fire', x: best.x, y: best.y, smoke: false, n: 2 }, false);
};
AI.heli = function (u, foes, primary, base) {
  if (u.hp < 4) { if (!u.ai.home) { u.ai.home = true; G.order([u], { t: 'move', x: base.x, y: base.y, mode: 'normal' }, false); } return; }
  if (u.orders.length && u.orders[0].t === 'attack') return;
  const aa = foes.filter(f => f.def.cat === 'AA');
  let best = null, bs = 0;
  for (const f of foes) {
    if (f.isHeli || U.dist(f.x, f.y, u.x, u.y) > 3500) continue;
    if (aa.some(a => U.dist(a.x, a.y, f.x, f.y) < 2200)) continue;
    let sc = 0;
    for (const s of u.weapons) sc = Math.max(sc, G.value(s.w, f));
    if (sc > bs) { bs = sc; best = f; }
  }
  if (best && u.weapons.length) { G.order([u], { t: 'attack', target: best }, false); return; }
  const z = primary[0];
  const dest = AI.toward(z, base, 900);
  if (!u.orders.length && U.dist(u.x, u.y, dest.x, dest.y) > 200) G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: 'normal' }, false);
};
// what to buy next: the category furthest below its wanted share, among categories the orbat still has units for
AI.choose = function (deploying) {
  const want = { cmd: Math.min(3, Math.max(1, Math.ceil(T.zones.length / 2))), supply: 1, TNK: 5, INF: 6, REC: 2, AA: 2, ART: 2, SUP: 2, HEL: 1, AIR: A.fields(AI.side).length ? 4 : 0, bridge: AI.needBridgeT != null && G.time - AI.needBridgeT < 90 ? 1 : 0, radar: 1, NAV: AI.navWant(), navsup: 0 };
  const have = { cmd: 0, supply: 0, TNK: 0, INF: 0, REC: 0, AA: 0, ART: 0, SUP: 0, HEL: 0, AIR: 0, bridge: 0, radar: 0, NAV: 0, navsup: 0 };
  for (const u of G.units) {
    if (!u.alive || u.side !== AI.side || u.mountedIn && u.def.type !== 'inf') continue;
    if (u.def.airfield) { /* not a plane */ } else if (u.def.bridge) { if (u.bridges > 0) have.bridge++; } else if (u.def.cmd) have.cmd++; else if (u.def.supBoat) have.navsup++; else if (u.def.supply && !u.def.towSup) have.supply++; else if (u.def.radar) have.radar++; else if (have[u.def.cat] != null) have[u.def.cat]++;
  }
  // command vehicles: about one per two zones (max 3), and at most one every 150 s (75 s if it has none) — they die capturing, and used to be rebought endlessly
  const cmdOK = deploying ? have.cmd < want.cmd : (AI.cmdBuyT || -1e9) + (have.cmd === 0 ? 75 : 150) <= G.time;
  want.navsup = have.NAV >= 3 ? Math.floor(have.NAV / 3) : 0; // a supply boat once there are three warships, one per three
  const ranked = [];
  for (const k in want) {
    if (k === 'cmd' && !cmdOK) continue;
    if (k === 'supply' && have.supply >= want.supply * 3) continue;
    // artillery cap: about one gun per seven fighting units (never fewer than the minimum)
    if (k === 'ART' && have.ART >= Math.max(want.ART, Math.round((have.INF + have.TNK + have.SUP + have.REC) * 0.15))) continue;
    // counter-battery radar: at most one, only once it has guns to cue, and no more than one bought every 5 minutes
    if (k === 'radar' && (have.radar > 0 || have.ART === 0 || (AI.radarBuyT || -1e9) + 300 > G.time)) continue;
    if (!want[k]) continue;
    let d = (want[k] - have[k]) / want[k] * (k === 'cmd' && have.cmd > 0 ? 0.6 : 1);
    // past the minimum, extra guns and helicopters come much more slowly than fighting units (orbats list many batteries)
    if (d < 0 && (k === 'ART' || k === 'HEL')) d = d * 3 - 0.5;
    // a zone out at sea that isn't ours: only boats can take it, so the first couple come early
    if (k === 'NAV' && have.NAV < 2 && T.zones.some(z => z.wet && z.owner !== AI.side)) d += 0.6;
    ranked.push([k, d]);
  }
  ranked.sort((a, b) => b[1] - a[1]);
  for (const [k] of ranked) {
    const d = AI.pick(AI.filterFor(k));
    if (d) { if (k === 'cmd') AI.cmdBuyT = G.time; if (k === 'radar') AI.radarBuyT = G.time; return d; }
    // the orbat has this but it costs more than we have: save up for it rather than spending on the next category
    // (during deployment, just move on)
    if (!deploying && AI.pick(AI.filterFor(k), true)) return null;
  }
  return null;
};
AI.reinforce = function (mine) {
  AI.buyT -= 1.5;
  if (AI.buyT > 0) return;
  AI.buyT = 12;
  // one unit per check normally; more when points pile up (cheap early-war units, high income)
  for (let n = 0; n < 6 && G.sides[AI.side].pts >= 60; n++) {
    if (n > 0 && G.sides[AI.side].pts < 400) break;
    const d = AI.choose(false);
    if (!d) return;
    const s = AI.spot(AI.mx(T.WX - 400), 400 + Math.random() * (T.WY - 800), d);
    if (!s || !G.buy(d.key, AI.side, s.x, s.y)) return;
  }
};

// spectator mode: the computer plays both sides. One AI object, so each side's own state is swapped in around its turn
AI.STATE = ['side', 't', 'buyT', 'cmdBuyT', 'radarBuyT', 'needBridgeT', 'bridgeJob', 'bridgeTryT'];
AI.both = { B: { side: 'B', t: 0.75, buyT: 20 }, R: { side: 'R', t: 0, buyT: 20 } };
AI.as = function (side, fn) {
  const st = AI.both[side];
  for (const k of AI.STATE) AI[k] = st[k];
  fn();
  for (const k of AI.STATE) st[k] = AI[k];
};
AI.run = dt => { if (G.spectate) for (const s of ['B', 'R']) AI.as(s, () => AI.update(dt)); else AI.update(dt); };
AI.deployAll = () => { if (G.spectate) for (const s of ['B', 'R']) AI.as(s, AI.deploy); else AI.deploy(); };
