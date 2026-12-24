'use strict';
// ======================= AIR: airspace, airfields, planes =======================
// When either side has aircraft (planes or helicopters), the battle gains an airspace A.M metres wide around the
// map, drawn from the continent itself. Aircraft fly anywhere in it. Each side has a rear zone, reaching out of the
// map behind its deployment zone, where it places its airfield and may place air defence and helicopters.
const A = {};
A.TURN = 60;       // seconds on the ground to refuel and rearm completely
A.ORBIT = 200;     // smallest radius planes circle their station at
// flight performance from speed: planes loiter at about 65% of top speed in a ~35° banked turn, so the circle they hold
// grows with the square of their speed (a Camel circles in a few hundred metres, a Mustang in over 2 km, a jet in ~3.5 km);
// in a fight they can pull up to their airframe's g limit, which caps how fast a quick plane can turn
A.LOITER = 0.65; A.BANK = Math.tan(35 * Math.PI / 180); A.GEE = 9.81;
A.gLimit = d => d.gmax || (d.role === 'fighter' ? 6 : d.role === 'attack' ? 5 : d.role === 'recon' ? 4.5 : 3.5);
A.orbitR = u => Math.max(A.ORBIT, (u.def.speed / 3.6 * A.LOITER) ** 2 / (A.GEE * A.BANK));
A.turnRate = (u, v) => Math.min(u.def.turn || 0.6, A.GEE * A.gLimit(u.def) / Math.max(10, v));
A.AIR_R = 1600;    // fighters go after enemy aircraft this close to their station...
A.GND_R = 900;     // ...and bombers after ground targets this close
A.LEASH = 2600;    // and give up a chase this far from it
A.PLANE_M = 2500; // how far past the edge of a map with no rear area planes may fly to turn
A.LOW = 70;        // height of a bombing or strafing run
// those three grow with the plane's own circle: a jet orbiting 3.5 km out can't hold a 2.6 km leash
A.airR = u => Math.max(A.AIR_R, A.orbitR(u) + 1500);
A.gndR = u => Math.max(A.GND_R, A.orbitR(u) * 0.8);
A.leash = u => Math.max(A.LEASH, A.orbitR(u) * 1.8 + 2000);
A.LOST_T = 8;      // a target that drops out of sight is chased to where it was last seen for this long
A.M = 0; A.box = null; A.outer = null;

A.onMap = (x, y) => x >= 0 && y >= 0 && x <= T.WX && y <= T.WY;
A.landAt = function (x, y) {
  if (A.onMap(x, y)) return T.typeAt(x, y) !== T.WATER;
  const [X, Y] = T.toW(x, y);
  if (X < 1 || Y < 1 || X > WG.SX - 1 || Y > WG.SY - 1) return false;
  return WG.heightAt(X, Y) > 0.5 && !WG.isLake(X, Y);
};
G.waterAt = (x, y) => A.onMap(x, y) ? T.typeAt(x, y) === T.WATER : !A.landAt(x, y);

A.setup = function () {
  const defs = ['B', 'R'].flatMap(s => G.rosterDefs(s) || []);
  G.air = defs.some(d => d.type === 'heli' || d.airfield);
  // boats can sail off the map too, onto the world's own water, when there is water to sail on
  G.navy = defs.some(d => d.type === 'boat') && (T.type.includes(T.WATER) || defs.some(d => d.warship));
  G.ext = G.air || G.navy;
  A.M = G.ext ? Math.round(U.clamp(Math.max(T.WX, T.WY) * 8, 48000, 80000) / 100) * 100 : 0; // deep enough to keep airfields far out of reach of the front
  A.box = { x0: -A.M, y0: -A.M, x1: T.WX + A.M, y1: T.WY + A.M };
  A.outer = null;
  // the whole airspace coarsely, and a sharper ring 4 km around the map
  if (G.ext) { const t0 = performance.now(); A.outer = A.renderOuter(A.M, 1300); A.near = A.renderOuter(4000, 1300); A.buildMs = performance.now() - t0; }
};
// where a unit may go: aircraft in the whole airspace, everything else on the map (a ground unit placed out in the
// rear zone drives straight in)
// where it may be ordered to: aircraft anywhere in the airspace, ground units on the map
A.orderBox = u => ((u.isHeli && !u.def.balloon) || u.def.move === 'boat') && G.ext ? { x0: A.box.x0 + 200, y0: A.box.y0 + 200, x1: A.box.x1 - 200, y1: A.box.y1 - 200 } : { x0: 5, y0: 5, x1: T.WX - 5, y1: T.WY - 5 };
A.bounds = u => ((u.isHeli && !u.def.balloon) || u.def.move === 'boat' || !A.onMap(u.x, u.y)) && G.ext ? A.box : { x0: 2, y0: 2, x1: T.WX - 2, y1: T.WY - 2 };

// a boat's way on or off the map: water 30 m inside the edge that the boat can reach (or, coming in, that reaches the goal)
// open water in a side's rear area, off the map, nearest (tx, ty): where warships are put and where they stand to shoot
A.rearWater = function (s, tx, ty) {
  const k = '_rw' + s;
  if (!A[k]) {
    A[k] = [];
    const z = A.zone(s);
    for (let y = z.y0 + 200; y < z.y1; y += 250) for (let x = z.x0 + 200; x < z.x1; x += 250)
      if (!A.onMap(x, y) && !A.landAt(x, y) && !A.landAt(x + 120, y) && !A.landAt(x - 120, y) && !A.landAt(x, y + 120) && !A.landAt(x, y - 120)) A[k].push({ x, y });
  }
  let best = null, bd = Infinity;
  for (const p of A[k]) { const d = U.dist(p.x, p.y, tx, ty); if (d < bd) { bd = d; best = p; } }
  return best;
};
// ground units' gates: dry, passable ground just inside the map edge. Off the map (the rear area) a unit drives straight,
// so it must come back on in the region it left from (or, never having been on the map, the goal's): otherwise it would
// go round a river through the rear area, or drive straight over it back onto the map
A.landGate = function (u, x, y) {
  if (!A.lgates) {
    A.lgates = [];
    const I = 30, S = 40;
    for (let t = I; t < T.WX - I; t += S) A.lgates.push({ x: t, y: I }, { x: t, y: T.WY - I });
    for (let t = I; t < T.WY - I; t += S) A.lgates.push({ x: I, y: t }, { x: T.WX - I, y: t });
    A.lgates = A.lgates.filter(g => !T.wetAt(g.x, g.y));
  }
  const inside = A.onMap(u.x, u.y);
  // off the map and never on it: the bank it is behind (the region of the edge nearest it), not the goal's
  const nearEdge = () => { let b = null, bd = Infinity; for (const g of A.lgates) { const c = AI.cellComp(u.def, g.x, g.y); if (c < 0) continue; const dd = U.dist(u.x, u.y, g.x, g.y); if (dd < bd) { bd = dd; b = c; } } return b == null ? -1 : b; };
  let comp = inside ? AI.cellComp(u.def, u.x, u.y) : (u._offComp != null && u._offComp >= 0 ? u._offComp : nearEdge());
  if (comp < 0 && inside) comp = AI.cellComp(u.def, x, y);
  let best = null, bs = Infinity;
  for (const g of A.lgates) {
    if (comp >= 0 && AI.cellComp(u.def, g.x, g.y) !== comp) continue;
    const s = U.dist(u.x, u.y, g.x, g.y) + U.dist(g.x, g.y, x, y);
    if (s < bs) { bs = s; best = g; }
  }
  return best;
};
A.gate = function (u, x, y) {
  if (u.def.move !== 'boat') return A.landGate(u, x, y);
  if (!A.gates) {
    A.gates = [];
    const I = 30, S = 40;
    for (let t = I; t < T.WX - I; t += S) A.gates.push({ x: t, y: I }, { x: t, y: T.WY - I });
    for (let t = I; t < T.WY - I; t += S) A.gates.push({ x: I, y: t }, { x: T.WX - I, y: t });
    // open water only, not a strip along the shore
    A.gates = A.gates.filter(g => [[0, 0], [60, 0], [-60, 0], [0, 60], [0, -60]].every(([a, b]) => T.wetAt(U.clamp(g.x + a, 1, T.WX - 1), U.clamp(g.y + b, 1, T.WY - 1))));
  }
  const inside = A.onMap(u.x, u.y), comp = AI.cellComp(u.def, inside ? u.x : x, inside ? u.y : y);
  let best = null, bs = Infinity;
  for (const g of A.gates) {
    if (comp >= 0 && AI.cellComp(u.def, g.x, g.y) !== comp) continue;
    const s = U.dist(u.x, u.y, g.x, g.y) + U.dist(g.x, g.y, x, y);
    if (s < bs) { bs = s; best = g; }
  }
  return best;
};
// ---- the rear zone: airfields, and air defence / helicopters off the map
A.zone = s => {
  const M = A.M;
  // the whole depth of the airspace behind a side's edge of the map, north to south
  return G.west(s) ? { x0: -M + 300, x1: 800, y0: -M + 300, y1: T.WY + M - 300 } : { x0: T.WX - 800, x1: T.WX + M - 300, y0: -M + 300, y1: T.WY + M - 300 };
};
A.rearDef = d => !!d && !d.balloon && (d.airfield || d.cat === 'AA' || d.type === 'heli' || d.type === 'boat');
A.inZone = (s, x, y) => { const z = A.zone(s); return x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1; };
{
  const inDep = G.inDeploy, placeOK = G.placeOK, canStand = G.canStand;
  G.inDeploy = (s, x, y, def) => {
    // destroyers, cruisers and carriers: only out in the rear water area
    if (def && def.warship) return G.navy && !A.onMap(x, y) && A.inZone(s, x, y) && !A.landAt(x, y);
    if (def && def.airfield) return G.air && A.inZone(s, x, y) && A.landAt(x, y);
    if (G.ext && A.rearDef(def) && !A.onMap(x, y) && A.inZone(s, x, y)) return def.type === 'heli' || (def.type === 'boat') !== A.landAt(x, y);
    return inDep(s, x, y, def);
  };
  G.placeOK = (def, x, y) => !A.onMap(x, y) || placeOK(def, x, y);
  // off the map: boats need the world's water under them; ground units placed out there drive straight in
  G.canStand = (u, x, y) => !A.onMap(x, y) ? u.def.move !== 'boat' || !A.landAt(x, y) : (!A.onMap(u.x, u.y) && u.def.move !== 'boat') || canStand(u, x, y);
}

// ---- airfields
A.FIELD_CLICK = 450; // a move order this close to an own airfield means land there
A.fields = side => G.units.filter(u => u.alive && u.def.airfield && u.side === side);
A.field = function (u) {
  const p = u.pl;
  if (p.home && p.home.alive && p.state === 'air') return p.home;
  // reassigned to another base (the panel's Base button): it keeps using the one it is parked on, and lands at the new one
  // after its next sortie
  if (p.base && p.base.alive && p.state !== 'park' && A.fields(u.side, u.def).includes(p.base)) return (p.field = p.base);
  if (p.field && p.field.alive) return p.field;
  let best = null, bd = Infinity;
  for (const f of A.fields(u.side, u.def)) { const d = U.dist(f.x, f.y, u.x, u.y); if (d < bd) { bd = d; best = f; } }
  return (p.field = best);
};
A.park = function (u, f) {
  const p = u.pl;
  p.state = 'park'; p.approach = false; p.field = f; p.rtb = false; p.tg = null; p.forced = false; p.pass = 0; p.go = false;
  u.alt = 0; u.speedNow = 0;
  const used = new Set(G.units.filter(o => o !== u && o.alive && o.pl && o.pl.state === 'park' && o.pl.field === f).map(o => o.pl.slot));
  let s = 0; while (used.has(s)) s++;
  p.slot = s; A.slotPos(u);
};
// parked in rows beside the runway
A.slotPos = function (u) {
  const f = u.pl.field, h = f.heading || 0, s = u.pl.slot, al = (s % 8 - 3.5) * 34, sd = 40 + Math.floor(s / 8) * 30;
  u.x = f.x + Math.cos(h) * al - Math.sin(h) * sd; u.y = f.y + Math.sin(h) * al + Math.cos(h) * sd; u.heading = h;
};
// out of fuel soon, out of ammunition for its job, or badly hit
A.dry = function (u) {
  const f = u.weapons.filter(s => s.w.fwd && !s.w.bomb), b = u.weapons.filter(s => s.w.bomb);
  if (f.length && f.every(s => s.ammo <= 0)) return 'out of ammunition';
  if ((u.def.role === 'bomber' || u.def.role === 'attack') && b.length && b.every(s => s.ammo <= 0)) return 'bombs gone';
  return null;
};
// what a plane goes after on its own: fighters (any plane with forward guns and no bombs to drop) enemy aircraft near
// its station; anything carrying bombs the most worthwhile ground target near it; attack planes strafe once bombs are gone
// ---- air defence a side knows about: dug-in or fixed AA stays known once seen; mobile AA only while in sight
A.fixedAA = e => e.def.cat === 'AA' && !e.mountedIn && !e.airborne && (!!e.def.transport || !!e.def.static || !(e.def.speed > 0)) && e.weapons.some(s => s.w.rh > 0);
A.airReach = e => { let r = 0; for (const s of e.weapons) r = Math.max(r, s.w.rh || 0); return r; };
// how much planes respect a known AA site: missiles over their whole reach; guns, which rarely hit a plane crossing at speed,
// only close in (A.GUN_AR) and only where several overlap (A.cover). r stays the real reach, for the rings on the map
A.GUN_AR = 900;
A.hasMs = e => e.weapons.some(s => s.w.ms && (s.w.rh || 0) > 0);
A.ring = (e, x, y, r) => { const ms = A.hasMs(e); return { x, y, r: r + 150, e, ms, ar: (ms ? r : Math.min(r, A.GUN_AR)) + 150, w: ms ? 3 : 1 }; };
A.rA = t => t.ar || t.r;
// weight of the AA covering a point: 3 for each missile site, 1 for each gun; auto CAS and the AI stay out where it is 3 or more
A.cover = (S, x, y, pad) => A.threats(S).reduce((a, t) => a + (U.dist(x, y, t.x, t.y) < A.rA(t) + (pad || 0) ? t.w : 0), 0);
A.HOT = 3;
A.threats = function (S) {
  const c = A._thr || (A._thr = {});
  if (c[S] && c[S].t === G.time) return c[S].list;
  const list = [];
  for (const e of G.units) {
    if (!e.alive || e.side === S || e.airborne || e.mountedIn) continue;
    const kn = e.known && e.known[S];
    if (kn) { list.push(A.ring(e, kn.x, kn.y, A.airReach(e))); continue; }
    if (!e.visible[S]) continue;
    const r = A.airReach(e);
    if (r >= 700) list.push(A.ring(e, e.x, e.y, r));
  }
  c[S] = { t: G.time, list };
  return list;
};
// where enemy fire is expected, not just known AA: anything that can shoot at aircraft, where it was last seen (for 3 min),
// merged into 600 m cells; and zones the enemy holds, which are sure to be garrisoned. Planes route round these on the way
// to and from their station, but strike at what is inside them when that is their job
A.SEEN_T = 180;
A.dangers = function (S) {
  const c = A._dng || (A._dng = {});
  if (c[S] && G.time - c[S].t < 1 && G.time >= c[S].t) return c[S].list;
  const list = A.threats(S).slice(), cells = new Map();
  for (const e of G.units) {
    if (!e.alive || e.side === S || e.airborne || e.mountedIn || (e.known && e.known[S])) continue;
    const ls = e.lastSeen && e.lastSeen[S]; if (!ls || G.time - ls.t > A.SEEN_T) continue;
    const r = A.airReach(e); if (r <= 0 || r >= 700 && e.visible[S]) continue; // big guns in sight are in threats already
    const k = Math.floor(ls.x / 600) * 4096 + Math.floor(ls.y / 600), cl = cells.get(k);
    const er = (A.hasMs(e) ? r : Math.min(r, A.GUN_AR)) + 150;
    if (!cl) cells.set(k, { x: ls.x, y: ls.y, r: er, n: 1 });
    else { cl.x = (cl.x * cl.n + ls.x) / (cl.n + 1); cl.y = (cl.y * cl.n + ls.y) / (cl.n + 1); cl.n++; cl.r = Math.max(cl.r, er); }
  }
  for (const cl of cells.values()) list.push({ x: cl.x, y: cl.y, r: cl.r + 200 });
  for (const z of T.zones) if (z.owner && z.owner !== S) list.push({ x: z.x, y: z.y, r: z.r + 500 });
  c[S] = { t: G.time, list };
  return list;
};
A.turnR = u => { const v = u.def.speed / 3.6; return v / A.turnRate(u, v); };
A.inThreat = (S, x, y, pad) => A.cover(S, x, y, pad) >= A.HOT;
// steer round air defence: if the way to (gx, gy) cuts through a known AA umbrella we are outside of, follow its edge instead
// near: dangers reaching within this far of the goal are where the plane was sent to work, so it doesn't steer round them
A.avoid = function (u, want, gx, gy, list, near) {
  let best = null, bd = Infinity;
  const dg = U.dist(u.x, u.y, gx, gy);
  for (const t of list || A.threats(u.side)) {
    const tr = A.rA(t), dgt = U.dist(gx, gy, t.x, t.y);
    if (near && dgt < tr + near) continue;
    const dt = U.dist(u.x, u.y, t.x, t.y), R0 = Math.min(tr + 150 + A.turnR(u), dgt - 40);
    if (dt <= tr && dgt >= tr) { // strayed inside while the goal is outside: head out, no more than 60° off the way to the goal
      const away = Math.atan2(u.y - t.y, u.x - t.x), off = U.angDiff(away, want);
      return away + U.clamp(off, -Math.PI / 3, Math.PI / 3);
    }
    if (dt <= tr || dt > dg + R0 || dgt < tr) continue; // already inside, beyond the goal, or the goal is under it
    const at = Math.atan2(t.y - u.y, t.x - u.x), half = Math.asin(Math.min(1, R0 / dt));
    if (Math.abs(U.angDiff(want, at)) >= half) continue;
    if (dt < bd) { bd = dt; best = { at, half }; }
  }
  if (!best) return want;
  const a1 = best.at + best.half, a2 = best.at - best.half;
  return Math.abs(U.angDiff(want, a1)) < Math.abs(U.angDiff(want, a2)) ? a1 : a2;
};
// the nearest point to p outside every known AA umbrella (with room to circle), for auto CAS planes waiting for a target
A.safeSpot = function (S, p, orb) {
  let q = { x: p.x, y: p.y };
  for (let it = 0; it < 6; it++) {
    const t = A.threats(S).find(t => (t.ms || A.cover(S, t.x, t.y) >= A.HOT) && U.dist(q.x, q.y, t.x, t.y) < A.rA(t) + (orb || A.ORBIT) + 200);
    if (!t) return q;
    const a = Math.atan2(q.y - t.y, q.x - t.x) || (G.west(S) ? Math.PI : 0), R0 = A.rA(t) + (orb || A.ORBIT) + 260;
    q = { x: t.x + Math.cos(a) * R0, y: t.y + Math.sin(a) * R0 };
  }
  return q;
};
A.pickTarget = function (u) {
  const d = u.def, p = u.pl, st = p.station || u, S = u.side;
  const guns = u.weapons.some(s => s.w.fwd && !s.w.bomb && s.ammo > 0);
  const bombs = u.weapons.some(s => s.w.bomb && s.ammo > 0);
  const cas = p.cas;
  const aam = u.weapons.some(s => s.w.k === 'AA' && s.w.ms && s.ammo > 0); // air-to-air missiles
  const hunts = (guns || aam) && (d.role === 'fighter' || !bombs && d.role !== 'attack');
  const strikes = bombs || ((d.role === 'attack' || cas) && guns) || u.weapons.some(s => s.w.rkt && s.ammo > 0);
  let best = null, bs = -Infinity;
  for (const e of G.units) {
    if (!e.alive || e.mountedIn || e.side === S || !e.visible[S]) continue;
    const ds = U.dist(e.x, e.y, st.x, st.y), du = U.dist(e.x, e.y, u.x, u.y);
    let sc;
    if (e.airborne) { if (!hunts || ds > A.airR(u)) continue; sc = 10 - du / 500; }
    else {
      if (!strikes || (!cas && ds > A.gndR(u)) || (cas && !A.onMap(e.x, e.y)) || (e.isHeli && !e.def.plane && e.alt > 1)) continue;
      // auto CAS leaves anything under known air defence alone
      if (cas && !p.forced && A.inThreat(S, e.x, e.y, 250 + A.turnR(u))) continue;
      let v = 0; for (const s of u.weapons) if ((s.w.bomb ? bombs : s.w.fwd) && s.ammo > 0) v = Math.max(v, G.value(s.w, e));
      if (v <= 0) continue;
      sc = v * 4 - du / (cas ? 2500 : 800);
    }
    if (sc > bs) { bs = sc; best = e; }
  }
  return best;
};

// ---- flight: called from Unit.update for planes instead of the ground unit logic
Unit.prototype.planeUpdate = function (dt) {
  const d = this.def, p = this.pl;
  this.firedT -= dt; this.lastHitT += dt;
  if (this.lastHitT > 4) this.supp = Math.max(0, this.supp - 8 * dt);
  // orders: a move / area order sets the spot it circles; an attack order picks its target; nothing else applies
  while (this.orders.length) {
    const o = this.orders.shift();
    // sent onto one of its own airfields: land there and stay down
    const home = (o.t === 'move' || o.t === 'area') && A.fields(this.side).find(f => U.dist(f.x, f.y, o.x, o.y) < A.FIELD_CLICK);
    if (home) { p.station = null; p.tg = null; p.forced = false; p.cas = false; p.go = false; p.home = home; if (p.state === 'air') { p.rtb = true; if (this.side === G.player) G.msg(`${this.def.name} returning to land`, this.side); } }
    else if (o.t === 'move' || o.t === 'area') { p.station = { x: o.x, y: o.y }; p.tg = null; p.forced = false; p.rtb = false; p.go = true; p.cas = false; p.home = null; }
    else if (o.t === 'attack' && o.target && o.target.alive && o.target.side !== this.side) { p.tg = o.target; p.forced = true; p.rtb = false; p.go = true; if (!p.station) p.station = { x: o.target.x, y: o.target.y }; }
  }
  const field = A.field(this);
  if (p.state === 'park') {
    this.speedNow = 0; this.alt = 0;
    if (!field) { G.kill(this, G.enemy(this.side)); return; } // its airfield was destroyed with it on the ground
    if (p.field !== field || p.slot == null) A.park(this, field); else A.slotPos(this);
    // refuel, rearm and patch up: a full turnaround takes A.TURN seconds
    p.fuel = Math.min(d.fuel, p.fuel + d.fuel / A.TURN * dt);
    p.rearmT = (p.rearmT || 0) + dt;
    if (p.rearmT >= 1) { p.rearmT -= 1; for (const s of this.weapons) s.ammo = Math.min(s.max, s.ammo + Math.ceil(s.max / A.TURN)); }
    this.hp = Math.min(d.hp, this.hp + d.hp / A.TURN * 0.5 * dt);
    const full = p.fuel >= d.fuel - 0.01 && this.weapons.every(s => s.ammo >= s.max) && this.hp >= d.hp * 0.7;
    if (G.phase === 'battle' && (p.station || p.tg) && (full || (p.go && p.fuel > d.fuel * 0.4))) {
      p.state = 'air'; p.go = false; this.heading = field.heading || 0;
    }
    return;
  }
  // ---- airborne
  p.fuel -= dt;
  if (p.fuel <= 0) {
    if (this.side === G.player) G.msg(`${d.name} ran out of fuel and came down`, this.side);
    G.kill(this, G.enemy(this.side)); return;
  }
  const v = d.speed / 3.6, toHome = field ? U.dist(this.x, this.y, field.x, field.y) : 0;
  if (!p.rtb && field) {
    const why = p.fuel < toHome / v + this.alt / 40 + 60 ? 'low on fuel' : this.hp < d.hp * 0.35 ? 'damaged' : A.dry(this);
    if (why) { p.rtb = true; p.tg = null; p.forced = false; if (this.side === G.player) G.msg(`${d.name} returning to the airfield: ${why}`, this.side); }
  }
  let gx, gy, orbit = 0, wantAlt = d.alt, chase = null;
  if (p.rtb && field) {
    gx = field.x; gy = field.y;
    // on the approach: drop to the ground in time, and touch down anywhere within a turn's width of the field (a fast jet
    // can't turn tightly enough to pass within a few hundred metres, and would otherwise circle it for ever)
    const land = 130 + A.turnR(this) * 1.3;
    if (toHome < Math.max(1300, land * 3)) { wantAlt = 0; p.approach = true; }
    if (toHome < land && this.alt < 60) {
      A.park(this, field);
      if (this.side === G.player && p.station) G.msg(`${d.name} landed to refuel and rearm; it takes off again when ready`, this.side);
      return;
    }
  } else {
    let tg = p.tg;
    const st = p.station || (field ? { x: field.x, y: field.y } : { x: this.x, y: this.y });
    if (tg && tg.visible[this.side]) p.lostT = 0; else if (tg) p.lostT = (p.lostT || 0) + dt;
    if (tg && (!tg.alive || tg.mountedIn || p.lostT > A.LOST_T || (!p.forced && !p.cas && U.dist(tg.x, tg.y, st.x, st.y) > A.leash(this)))) { tg = p.tg = null; p.forced = false; p.lostT = 0; }
    if (!tg && G.time >= (p.scanT || 0)) { p.scanT = G.time + 1; tg = p.tg = A.pickTarget(this); }
    if (tg) {
      chase = tg;
      if (p.cas && !tg.airborne && !p.forced && G.time >= (p.thrT || 0)) { p.thrT = G.time + 1; if (A.inThreat(this.side, tg.x, tg.y, 150 + A.turnR(this))) { tg = p.tg = null; chase = null; } }
    }
    if (tg) {
      // out of sight: head for where it was last seen (and the way it was going)
      if (tg.visible[this.side] || !p.seen || p.seen.u !== tg) p.seen = { u: tg, x: tg.x, y: tg.y, h: tg.heading, v: tg.speedNow || 0, t: G.time };
      const k = p.seen, lead = (G.time - k.t) + 1.2;
      gx = k.x + Math.cos(k.h) * k.v * lead; gy = k.y + Math.sin(k.h) * k.v * lead;
      if (!tg.airborne) wantAlt = Math.min(d.alt, A.LOW);
    } else { const ob = A.orbitR(this), ss = p.cas ? A.safeSpot(this.side, st, ob) : st; gx = ss.x; gy = ss.y; orbit = ob; }
  }
  const dx = gx - this.x, dy = gy - this.y, dist = Math.hypot(dx, dy);
  let want = Math.atan2(dy, dx);
  if (orbit && dist < orbit * 1.5) want += Math.PI / 2 * U.clamp((orbit * 1.5 - dist) / (orbit * 0.5), 0, 1.25);
  // a run over a ground target: carry on past it before turning back for the next
  if (chase && !chase.airborne && dist < 70) p.pass = G.time + (p.cas ? 2.5 : 4);
  // a target inside its turning circle can't be lined up by turning harder (it would circle it for ever): fly straight
  // out to a turn's width and a half, then come back round onto it for a straight run in
  if (chase && !chase.airborne) {
    const R = A.turnR(this), off = Math.abs(U.angDiff(this.heading, want));
    if (!p.ext && G.time >= (p.pass || 0) && dist < R * 2 && off > 0.6) p.ext = true;
    if (p.ext && (dist > R * 2.6 || off < 0.25)) p.ext = false;
    if (p.ext) want = this.heading;
  } else p.ext = false;
  // every plane keeps clear of known AA and of where the enemy is expected while it flies to and from its work; auto CAS
  // and the AI also break off a run rather than cross known AA (a plane told to hit something under it still goes in)
  const careful = p.cas || this.side !== G.player, dng = A.dangers(this.side);
  if (G.time < (p.pass || 0)) { want = this.heading; if (careful) want = A.avoid(this, want, this.x + Math.cos(want) * 1500, this.y + Math.sin(want) * 1500); }
  else if (chase && !chase.airborne) { if (careful) want = A.avoid(this, want, gx, gy); }
  else want = A.avoid(this, want, gx, gy, chase ? A.threats(this.side) : dng, careful ? 0 : (orbit || 300) * 1.3);
  // on maps without the wide rear area, planes may still swing out past the edge to turn
  const b0 = A.box, M = G.ext ? 0 : A.PLANE_M, b = b0 && { x0: b0.x0 - M, y0: b0.y0 - M, x1: b0.x1 + M, y1: b0.y1 + M };
  if (b && (this.x < b.x0 + 150 || this.y < b.y0 + 150 || this.x > b.x1 - 150 || this.y > b.y1 - 150)) want = Math.atan2(T.WY / 2 - this.y, T.WX / 2 - this.x);
  // circling the station: throttled back to loiter speed; otherwise full speed
  const vn = orbit && dist < orbit * 2 && !p.rtb ? v * A.LOITER : v;
  const tr = A.turnRate(this, vn) * dt;
  { const nw = G.notchWant && G.notchWant(this); if (nw != null) want = nw; } // notching a radar missile comes before anything else
  this.heading += U.clamp(U.angDiff(this.heading, want), -tr, tr);
  this.x += Math.cos(this.heading) * vn * dt; this.y += Math.sin(this.heading) * vn * dt;
  if (b) { this.x = U.clamp(this.x, b.x0, b.x1); this.y = U.clamp(this.y, b.y0, b.y1); }
  this.alt += U.clamp(wantAlt - this.alt, -(p.rtb && p.approach ? 60 : 15) * dt, 10 * dt);
  this.speedNow = vn;
};

// ---- observation balloons: towed aloft by the winch lorry at walking pace (as they were); nothing else to do but watch
Unit.prototype.balloonUpdate = function (dt) {
  const d = this.def;
  this.firedT -= dt; this.lastHitT += dt; this.speedNow = 0;
  if (this.lastHitT > 4) this.supp = Math.max(0, this.supp - 4 * dt);
  while (this.orders.length && this.orders[0].t !== 'move') this.orders.shift();
  const o = this.orders[0];
  let want = d.alt;
  if (o) {
    const dist = U.dist(this.x, this.y, o.x, o.y);
    if (dist < 4) this.orders.shift();
    else {
      const v = d.speed / 3.6, a = Math.atan2(o.y - this.y, o.x - this.x), step = Math.min(dist, v * dt);
      this.heading = a; this.x = U.clamp(this.x + Math.cos(a) * step, 5, T.WX - 5); this.y = U.clamp(this.y + Math.sin(a) * step, 5, T.WY - 5); this.speedNow = v;
    }
  }
  this.alt += U.clamp(want - this.alt, -6 * dt, (d.climb || 4) * dt);
};
A.balloonRows = u => {
  const d = u.def, up = u.alt >= d.alt - 5 && !u.orders.length;
  return `<div class="row ${up ? 'good' : 'warn'}">${up || u.alt >= d.alt - 5 ? `${u.orders.length ? `Under tow at ${d.speed} km/h, ` : ''}Up at ${Math.round(u.alt)} m: observers see up to ${(d.optics / 1000).toFixed(1)} km, over hills and into valleys` : u.orders.length ? `Under tow at ${u.def.speed} km/h` : `Winching up: ${Math.round(u.alt)} of ${d.alt} m`}</div><div class="row dim">Hydrogen-filled: fighters and AA bring it down in a few hits. It can only see, not fight</div>`;
};
AI.balloon = function (u, primary, base) {
  const z = primary[0]; if (!z) return;
  // well back from the fight (but never past our own base): close enough to watch the zone and beyond it
  const dest = AI.toward(z, base, Math.min(3500, u.def.optics * 0.45, U.dist(z.x, z.y, base.x, base.y) * 0.6));
  if (!u.orders.length && U.dist(u.x, u.y, dest.x, dest.y) > 600) G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: 'normal' }, false);
};
// ---- the land around the map, drawn from the continent at P metres a pixel
A.renderOuter = (M, RES) => { const W0 = T.WX + 2 * M, H0 = T.WY + 2 * M; return A.renderRegion(-M, -M, W0, H0, Math.max(8, Math.ceil(Math.max(W0, H0) / RES))); };
// a picture of the land from (X0, Y0), W0 × H0 metres, at P metres a pixel
A.renderRegion = function (X0, Y0, W0, H0, P) {
  const PW = Math.ceil(W0 / P), PH = Math.ceil(H0 / P);
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(PW, PH), dd = img.data;
  const toW = (x, y) => T.toW(x, y);
  // continent fields every FS pixels, read bilinearly
  const FS = 4, FX = Math.ceil(PW / FS) + 2, FY = Math.ceil(PH / FS) + 2, KS = ['L', 'M', 'H', 'F', 'A', 'S'], F = {};
  for (const k of KS) F[k] = new Float32Array(FX * FY);
  for (let j = 0; j < FY; j++) for (let i = 0; i < FX; i++) {
    const [X, Y] = toW(X0 + i * FS * P, Y0 + j * FS * P), s = WG.sample(U.clamp(X, 0.5, WG.SX - 0.5), U.clamp(Y, 0.5, WG.SY - 0.5));
    for (const k of KS) F[k][j * FX + i] = s[k];
  }
  const bil = (f, px, py) => {
    const gx = px / FS, gy = py / FS, i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * FX + i;
    return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + FX] * (1 - u) + f[k + FX + 1] * u) * v;
  };
  const n2 = WG.d2, n3 = WG.d3, nz = U.noise(911);
  const hh = new Float32Array(PW * PH), ty = new Uint8Array(PW * PH), bio = new Uint8Array(PW * PH), s = { L: 0, M: 0, H: 0, S: 0, F: 0, A: 0 };
  for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    const k = py * PW + px, x = X0 + (px + 0.5) * P, y = Y0 + (py + 0.5) * P;
    for (const q of KS) s[q] = bil(F[q], px + 0.5, py + 0.5);
    const [X, Y] = toW(x, y), xm = X * 1000, ym = Y * 1000;
    const h = WG.heightOf(s, WG.detail(xm, ym));
    hh[k] = h;
    if (h < 0 || WG.isLake(X, Y)) { ty[k] = T.WATER; continue; }
    // biome and woods: the same rules as the battle map
    const f = n2(xm / 700, ym / 700, 4, 0.55), g = n3(xm / 160 + 50, ym / 160, 2, 0.5), jit = (n3(xm / 90, ym / 90, 2, 0.5) - 0.5) * 0.3;
    if (s.A + jit > 0.55) bio[k] = T.DESERT;
    else if (h > T.SNOWLINE + jit * 250 && s.M > 0.45) bio[k] = T.SNOW;
    else if (s.S + jit > 0.45) bio[k] = T.SWAMP;
    const fb = (s.F - 0.45) * 0.3 + s.M * 0.06 + (bio[k] === T.SWAMP ? 0.05 : 0), fa = bio[k] === T.DESERT ? 0.35 : bio[k] === T.SNOW ? 0.12 : 0;
    if (f + fb - fa > 0.62 || (g > 0.75 && f + fb - fa > 0.52)) ty[k] = T.FOREST;
  }
  const Lt = [-0.55, -0.6, 0.58], ll = Math.hypot(...Lt); Lt[0] /= ll; Lt[1] /= ll; Lt[2] /= ll;
  const maxH = Math.max(T.maxH, 60);
  for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    const k = py * PW + px, h = hh[k], t = ty[k], bi = bio[k];
    const hl = hh[px > 0 ? k - 1 : k], hr = hh[px < PW - 1 ? k + 1 : k], hu = hh[py > 0 ? k - PW : k], hd = hh[py < PH - 1 ? k + PW : k];
    const gx = (hr - hl) / (2 * P) * 2.2, gy = (hd - hu) / (2 * P) * 2.2, nl = Math.hypot(gx, gy, 1);
    const shade = U.clamp(0.62 + 0.55 * ((-gx * Lt[0] - gy * Lt[1] + Lt[2]) / nl - 0.55), 0.45, 1.25);
    const e = U.clamp(h / maxH, 0, 1), v = nz(px / 3, py / 3, 2) - 0.5;
    let r, g, b;
    if (t === T.WATER) { const dep = h < 0 ? U.clamp(-h / 6, 0, 1) : 0.45; r = 70 - dep * 25; g = 112 - dep * 25; b = 142 - dep * 15; }
    else if (t === T.FOREST) {
      if (bi === T.SNOW) { r = 70 + v * 30; g = 96 + v * 34; b = 84 + v * 24; }
      else if (bi === T.DESERT) { r = 120 + v * 30; g = 124 + v * 34; b = 70 + v * 20; }
      else { r = 50 + v * 30; g = 84 + v * 40; b = 44 + v * 20; }
    } else if (bi === T.DESERT) { r = 206 + v * 16 - e * 20; g = 182 + v * 14 - e * 18; b = 126 + v * 10 - e * 10; }
    else if (bi === T.SNOW) { r = 226 + v * 12; g = 230 + v * 12; b = 236 + v * 10; }
    else if (bi === T.SWAMP) { r = 92 + v * 16; g = 112 + v * 16; b = 74 + v * 10; }
    else { r = U.lerp(116, 178, e) + v * 14; g = U.lerp(146, 164, e) + v * 14; b = U.lerp(78, 112, e) + v * 8; }
    const sh = t === T.WATER ? 1 : shade, o = k * 4;
    dd[o] = r * sh; dd[o + 1] = g * sh; dd[o + 2] = b * sh; dd[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // rivers, towns and roads from the continent
  const cs = [toW(X0, Y0), toW(X0 + W0, Y0), toW(X0, Y0 + H0), toW(X0 + W0, Y0 + H0)];
  const x0 = Math.min(...cs.map(c => c[0])), x1 = Math.max(...cs.map(c => c[0])), y0 = Math.min(...cs.map(c => c[1])), y1 = Math.max(...cs.map(c => c[1]));
  const px = (X, Y) => { const [x, y] = T.toL(X, Y); return [(x - X0) / P, (y - Y0) / P]; };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = (pts, w, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, w / P); ctx.beginPath();
    pts.forEach((q, i) => { const [a, c] = px(q.x, q.y); if (i) ctx.lineTo(a, c); else ctx.moveTo(a, c); });
    ctx.stroke();
  };
  for (const rv of WG.linesNear(WG.rivers, WG.riverBuckets, x0 - 1, y0 - 1, x1 + 1, y1 + 1)) {
    const p = WG.smooth(rv, 3);
    for (let i = 1; i < p.length; i++) line([p[i - 1], p[i]], U.clamp(Math.sqrt(p[i].q) * 1.3, 8, 70), 'rgb(70,112,142)');
  }
  const towns = WG.towns.filter(t => t.x > x0 - 2 && t.x < x1 + 2 && t.y > y0 - 2 && t.y < y1 + 2).concat(WG.villagesIn(x0, y0, x1, y1));
  for (const t of towns) {
    const [a, c] = px(t.x, t.y), rr = t.r / P, rnd = U.rng((t.x * 1000 + t.y * 7) | 0);
    ctx.fillStyle = 'rgba(150,146,134,0.9)'; ctx.beginPath(); ctx.arc(a, c, rr * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(112,104,94,0.9)';
    for (let i = 0; i < rr * rr * 0.4; i++) { const an = rnd() * 6.283, dr = Math.sqrt(rnd()) * rr * 0.8; ctx.fillRect(a + Math.cos(an) * dr, c + Math.sin(an) * dr, Math.max(1, 18 / P), Math.max(1, 14 / P)); }
  }
  for (const rd of WG.linesNear(WG.roads, WG.roadBuckets, x0 - 1, y0 - 1, x1 + 1, y1 + 1)) line(WG.smooth(rd, 2), rd.cls === 'highway' ? 14 : 9, 'rgb(186,172,138)');
  // the ground itself, kept so heights, woods and sight lines work off the map too (see T.heightAt, T.coverAt)
  cv.grid = { hh, ty, X0, Y0, P, W: PW, H: PH };
  return cv;
};
// height and land cover off the battle map, from the rear-area pictures (the sharp 4 km ring first, then the whole airspace)
A.gridAt = function (x, y) {
  for (const cv of [A.near, A.outer]) {
    const g = cv && cv.grid; if (!g) continue;
    const fx = (x - g.X0) / g.P - 0.5, fy = (y - g.Y0) / g.P - 0.5;
    if (fx >= 0 && fy >= 0 && fx < g.W - 1 && fy < g.H - 1) return { g, fx, fy };
  }
  return null;
};
A.heightOff = function (x, y) {
  const r = A.gridAt(x, y); if (!r) return null;
  const { g, fx, fy } = r, i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, k = j * g.W + i, h = g.hh;
  return h[k] + (h[k + 1] - h[k]) * tx + (h[k + g.W] - h[k]) * ty + (h[k] - h[k + 1] - h[k + g.W] + h[k + g.W + 1]) * tx * ty;
};
A.typeOff = function (x, y) {
  const r = A.gridAt(x, y); if (!r) return null;
  const { g, fx, fy } = r; return g.ty[Math.round(fy) * g.W + Math.round(fx)];
};
// dim the land outside the battle area a little, and mark its edge
A.drawOuter = function (c) {
  if (A.outer) c.drawImage(A.outer, -A.M, -A.M, T.WX + 2 * A.M, T.WY + 2 * A.M);
  if (A.near) c.drawImage(A.near, -4000, -4000, T.WX + 8000, T.WY + 8000);
  // sharp ground around each airfield, rendered the first time it is drawn (feathered so it blends in)
  for (const f of G.units) {
    if (!f.alive || !f.def.airfield || f.def.type === 'boat' || A.onMap(f.x, f.y)) continue; // (not carriers: no airstrip to blend in)
    if (!f._patch) {
      const R = 1500, cv = A.renderRegion(f.x - R, f.y - R, 2 * R, 2 * R, 8), x = cv.getContext('2d');
      x.globalCompositeOperation = 'destination-in';
      const g = x.createRadialGradient(cv.width / 2, cv.height / 2, cv.width * 0.3, cv.width / 2, cv.height / 2, cv.width / 2);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height);
      f._patch = { cv, R };
    }
    c.drawImage(f._patch.cv, f.x - f._patch.R, f.y - f._patch.R, 2 * f._patch.R, 2 * f._patch.R);
  }
};
A.drawEdge = function (c, px) {
  if (!A.outer) return;
  const M = A.M, W = T.WX, H = T.WY;
  c.fillStyle = 'rgba(10,12,8,0.28)';
  c.fillRect(-M, -M, W + 2 * M, M); c.fillRect(-M, H, W + 2 * M, M); c.fillRect(-M, 0, M, H); c.fillRect(W, 0, M, H);
  c.strokeStyle = 'rgba(240,232,196,0.6)'; c.lineWidth = 2 * px; c.setLineDash([14 * px, 8 * px]); c.strokeRect(0, 0, W, H); c.setLineDash([]);
};
// a base's short name for the panel: "Airfield 2", "Carrier 1"
A.baseName = function (f) {
  const same = G.units.filter(x => x.alive && x.side === f.side && x.def.airfield && !!x.def.carrier === !!f.def.carrier);
  return (f.def.carrier ? 'Carrier ' : 'Airfield ') + (same.indexOf(f) + 1);
};
// the Base button: assign the selected planes to the next base they can use
A.cycleBase = function (sel) {
  const pl = sel.filter(u => u.pl && u.side === G.player);
  if (!pl.length) return;
  const opts = A.fields(pl[0].side, pl[0].def); if (opts.length < 2) return;
  const cur = pl[0].pl.base && pl[0].pl.base.alive ? pl[0].pl.base : A.field(pl[0]), nx = opts[(opts.indexOf(cur) + 1) % opts.length];
  for (const u of pl) if (A.fields(u.side, u.def).includes(nx)) u.pl.base = nx;
  G.msg(`${pl.length > 1 ? pl.length + ' aircraft' : pl[0].def.name} assigned to ${A.baseName(nx)}${pl.some(u => u.pl.state === 'park' && u.pl.field !== nx) ? ': moves there after its next sortie' : ''}`, G.player);
};
// airfields: a grass strip with hangars
A.drawFields = function (c) {
  for (const f of G.units) {
    if (!f.alive || !f.def.airfield || f.def.carrier || (f.side !== G.player && !G.spectate && !f.visible[G.player])) continue;
    c.save(); c.translate(f.x, f.y); c.rotate(f.heading || 0);
    c.fillStyle = 'rgba(176,186,120,0.92)'; c.fillRect(-230, -22, 460, 44);
    c.strokeStyle = 'rgba(240,240,220,0.7)'; c.lineWidth = 2; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(-210, 0); c.lineTo(210, 0); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(92,84,72,0.95)'; c.fillRect(-150, -80, 60, 36); c.fillRect(-70, -80, 60, 36);
    c.restore();
  }
};
// the rear zone during deployment
A.drawZone = function (c, s, px) {
  if (!G.ext) return;
  const z = A.zone(s);
  c.strokeStyle = s === 'B' ? 'rgba(120,170,255,0.7)' : 'rgba(255,130,110,0.7)'; c.lineWidth = 1.5 * px; c.setLineDash([4 * px, 6 * px]);
  c.strokeRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); c.setLineDash([]);
  c.fillStyle = s === 'B' ? 'rgba(80,140,255,0.05)' : 'rgba(255,90,70,0.04)'; c.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
  c.font = `${13 * px}px Segoe UI, sans-serif`; c.fillStyle = 'rgba(230,236,220,0.75)'; c.textAlign = 'center'; c.textBaseline = 'top';
  c.fillText('Rear area: ' + [G.air && 'airfield, air defence, helicopters', G.navy && 'boats (on water)'].filter(Boolean).join(', '), (z.x0 + z.x1) / 2, z.y0 + 8 * px);
};
// the selected plane's state, for the unit panel
A.rows = function (u) {
  const d = u.def, p = u.pl;
  const fuel = `<span class="dim">Fuel</span> <span class="${p.fuel < d.fuel * 0.25 ? 'bad' : p.fuel < d.fuel * 0.5 ? 'warn' : ''}">${Math.round(p.fuel / d.fuel * 100)}%</span> (${Math.floor(p.fuel / 60)}:${String(Math.floor(p.fuel % 60)).padStart(2, '0')} of flying)`;
  let st;
  const reb = p.base && p.base.alive && p.state === 'park' && p.field !== p.base ? `<div class="row warn">Reassigned to ${A.baseName(p.base)}: lands there after its next sortie</div>` : '';
  if (p.state === 'park') st = !A.field(u) ? '<span class="bad">No airfield</span>' : (p.station || p.tg) ? '<span class="warn">On the airfield, refuelling and rearming; takes off when ready</span>' : '<span class="dim">On the airfield. Give it a move order to send it out: it circles there, attacks enemy aircraft nearby, and bombs targets if it carries bombs</span>';
  else if (p.rtb) st = '<span class="warn">Returning to the airfield</span>';
  else if (p.tg) st = `<span class="good">Attacking ${p.tg.airborne ? 'aircraft' : 'ground target'}: ${p.tg.visible[G.player] ? G.uname(p.tg) : 'unseen'}</span>`;
  else st = '<span class="dim">On station, circling</span>';
  return `<div class="row">${fuel}</div><div class="row">${st}</div>${reb}<div class="row dim">${{ fighter: 'Fighter: hunts enemy aircraft near its station', bomber: 'Bomber: bombs ground targets near its station', attack: 'Ground attack: bombs, then strafes, ground targets near its station', recon: 'Reconnaissance: flies high and sees far' }[d.role] || ''}. Height ${Math.round(u.alt)} m, ${Math.round(d.speed)} km/h</div>`;
};

// ---- AI: stations for its planes, and where its airfield goes
AI.plane = function (u, foes, primary, base) {
  const p = u.pl, z = primary[u.id % Math.max(1, primary.length)] || { x: T.WX / 2, y: T.WY / 2 };
  if (p.station && G.time < (u.ai.planT || 0)) return;
  u.ai.planT = G.time + 25 + Math.random() * 10;
  let st;
  if (u.def.role === 'fighter') st = AI.toward(z, base, 700);
  else if (u.def.role === 'recon') st = z;
  else {
    // bombers: the visible enemy nearest the zone it is after, or the zone itself
    let best = null, bd = 1800;
    for (const f of foes) { if (f.airborne || f.def.type === 'boat') continue; const d = U.dist(f.x, f.y, z.x, z.y); if (d < bd) { bd = d; best = f; } }
    st = best ? { x: best.x, y: best.y } : z;
  }
  p.station = { x: st.x + (Math.random() - 0.5) * 300, y: st.y + (Math.random() - 0.5) * 300 };
  // strike aircraft fly auto CAS: anything they can see, kept clear of known air defence
  if (u.def.role !== 'fighter' && u.def.role !== 'recon') p.cas = true;
};
// auto CAS for the player's planes: free to strike anywhere over the battlefield, routing round known AA
A.setCAS = function (sel) {
  const s = sel.filter(u => u.def.plane);
  if (!s.length) return;
  const v = !s.every(u => u.pl.cas);
  for (const u of s) {
    const p = u.pl; p.cas = v; p.tg = null; p.forced = false;
    if (v) { p.go = true; p.rtb = false; if (!p.station) p.station = { x: G.west(u.side) ? T.WX * 0.3 : T.WX * 0.7, y: T.WY / 2 }; }
  }
  G.msg(`Auto CAS ${v ? 'on' : 'off'} (${s.length} aircraft)` + (v ? ': striking whatever is spotted, steering clear of known air defence' : ''));
};
AI.placeField = function () {
  if (!G.air || A.fields(AI.side).length) return;
  const d = AI.pick(x => x.airfield, true);
  if (!d) return;
  for (let n = 0; n < 200; n++) {
    const x = AI.mx(T.WX + A.M * (0.45 + Math.random() * 0.3)), y = T.WY / 2 + (Math.random() - 0.5) * T.WY * (0.5 + n / 200);
    if (G.inDeploy(AI.side, x, y, d) && G.buy(d.key, AI.side, x, y)) return;
  }
  // a carrier, and all of that is land: the rear water nearest the fighting (it moves out to sea from there)
  if (d.carrier) { const s = AI.spot(0, 0, d); if (s) G.buy(d.key, AI.side, s.x, s.y); }
};
