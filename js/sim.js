'use strict';
// ---------- simulation ----------
const G = {
  units: [], projectiles: [], effects: [], smokes: [], wrecks: [], msgs: [], bridges: [], ruins: [],
  time: 0, phase: 'deploy', player: 'B', paused: false, nextId: 1,
  SPEEDS: [1, 2, 4, 8, 16, 32, 64], speedIdx: 0,
  sides: {
    B: { pts: 2000, score: 0, killPts: 0, lossPts: 0, income: 0, lost: {}, rifles: 0, crew: 0 },
    R: { pts: 2000, score: 0, killPts: 0, lossPts: 0, income: 0, lost: {}, rifles: 0, crew: 0 },
  },
  visT: 0, zoneT: 0, secT: 0, VICTORY: 4000, TIME_LIMIT: 1800, winner: null,
  cam: { x: 900, y: 2000, z: 0.25 },
};
G.enemy = s => s === 'B' ? 'R' : 'B';
// ---- free starting kit: two rear depots (which never run dry) and three of the side's cheapest air defence, placed
// anywhere in the deployment zone for nothing; whatever is still unplaced when the battle starts is set down for you
G.EARLY_ERAS = new Set(['nap', 'mid', 'col']);
G.REAR_N = 2; G.FREE_AA_N = 3;
// combat engineers (every era's unit files are loaded by now): the only units that can rebuild a destroyed depot
for (const d of Object.values(DEFS)) if (d.type === 'inf' && /engineer|sap+er|pionier|pioneer|sapeur|génie|genie/i.test(d.name)) d.eng = true;
G.freeAA = side => {
  const l = (G.rosterDefs ? G.rosterDefs(side) : []).filter(d => d.cat === 'AA' && !d.static && !d.airfield && d.type !== 'boat' && d.buy !== false);
  return l.sort((a, b) => G.totalCost(a) - G.totalCost(b))[0] || null;
};
G.freeLeft = (side, k) => { G.free = G.free || {}; if (!G.free[side]) G.free[side] = { rear: G.REAR_N, aa: G.freeAA(side) ? G.FREE_AA_N : 0 }; return G.free[side][k]; };
G.placeFree = function (side, k, x, y) {
  if (G.freeLeft(side, k) <= 0) return null;
  let u;
  if (k === 'rear') { u = G.spawn('b_depot', side, x, y); u.rear = true; u.supply = u.def.supply; u.heading = G.west(side) ? 0 : Math.PI; }
  else { const d = G.freeAA(side); if (!d) return null; u = G.spawn(d.key, side, x, y); u.paid = 0; u.free = true; }
  G.free[side][k]--;
  return u;
};
// set down whatever free kit is left: rear depots well back in the zone, the air defence near them
G.autoFree = function (side) {
  const z = G.deployZone(side), back = G.west(side) ? z.x0 + 220 : z.x1 - 220, dir = G.west(side) ? 1 : -1;
  const spot = (x0, y0, def) => {
    for (let r = 0; r < 700; r += 40) for (let a = 0; a < 12; a++) {
      const x = U.clamp(x0 + Math.cos(a / 12 * Math.PI * 2) * r, z.x0 + 30, z.x1 - 30), y = U.clamp(y0 + Math.sin(a / 12 * Math.PI * 2) * r, 60, T.WY - 60);
      if (G.inDeploy(side, x, y, def) && G.placeOK(def, x, y) && !G.units.some(u => u.alive && U.dist(u.x, u.y, x, y) < 40)) return { x, y };
    }
    return null;
  };
  const rears = () => G.units.filter(u => u.alive && u.side === side && u.rear);
  for (let i = 0; G.freeLeft(side, 'rear') > 0 && i < 4; i++) {
    const p = spot(back, T.WY * (rears().length % 2 ? 0.7 : 0.3), DEFS.b_depot); if (p) G.placeFree(side, 'rear', p.x, p.y);
  }
  const aa = G.freeAA(side);
  for (let i = 0; aa && G.freeLeft(side, 'aa') > 0 && i < 6; i++) {
    const r = rears(), at = r.length ? r[i % r.length] : { x: back, y: T.WY / 2 };
    const p = spot(at.x + dir * (150 + i * 40), at.y + (i % 2 ? 120 : -120), aa); if (p) G.placeFree(side, 'aa', p.x, p.y); else break;
  }
};
G.speed = () => G.SPEEDS[G.speedIdx];
// G.swap (Swap sides in the menu): BLUFOR deploys at the east end and REDFOR at the west. G.west(s): side s starts at x = 0
G.west = s => (s === 'B') !== !!G.swap;
G.deployZone = s => G.west(s) ? { x0: 0, x1: 800, y0: 0, y1: T.WY } : { x0: T.WX - 800, x1: T.WX, y0: 0, y1: T.WY };
G.placeOK = (def, x, y) => def.type === 'heli' || (def.type === 'boat' ? T.typeAt(x, y) === T.WATER : T.steepAt(x, y) < Path.steepLimit(def.transport ? DEFS[def.transport].move : def.move));
// inside a side's deployment zone, on ground the unit can be placed on (water for boats, land for everyone else)
G.inDeploy = (s, x, y, def) => { const z = G.deployZone(s); return x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1 && (T.typeAt(x, y) === T.WATER) === (!!def && def.type === 'boat'); };
G.msg = (text, side) => { G.msgs.push({ text, side, t: performance.now() }); if (G.msgs.length > 7) G.msgs.shift(); };
G.totalCost = def => def.cost + (def.transport ? DEFS[def.transport].cost : 0);
G.fx = e => { e.t = 0; G.effects.push(e); };

// each side's deck (from its orbats): key -> { max, used }. Without one (tests), every buyable unit of the side's colour
G.roster = null;
G.avail = function (side, key) {
  const r = G.roster && G.roster[side];
  if (!r) { const d = DEFS[key]; return d && d.buy && d.side === side ? Infinity : 0; }
  const e = r.get(key); return e ? e.max - e.used : 0;
};
G.rosterDefs = side => G.roster && G.roster[side] ? [...G.roster[side].keys()].map(k => DEFS[k]) : UNIT_LIST.filter(d => d.buy && d.side === side);
// bridging: a span laid by a bridge-layer vehicle (one per vehicle)
G.BRIDGE_TIME = 20;
// a bridge centred near (wx, wy) along the terrain grid: horizontal (ang 0 / π) or vertical, on whole cells
G.bridgeSnap = function (wx, wy, ang) {
  const C = T.CELL;
  return Math.abs(Math.cos(ang)) > 0.5 ? { x: Math.round(wx / C) * C, y: Math.floor(wy / C) * C + C / 2 } : { x: Math.floor(wx / C) * C + C / 2, y: Math.round(wy / C) * C };
};
// a bridge layer with no bridges left drives back to the nearest rear depot (or its own back edge) and leaves the field
G.withdraw = function (u) {
  u.withdraw = true;
  const r = L.nearestRear(u, 0);
  const t = r ? { x: r.x, y: r.y } : { x: G.west(u.side) ? 40 : T.WX - 40, y: U.clamp(u.y, 40, T.WY - 40) };
  u.withdrawTo = t; u.orders = [{ t: 'move', x: t.x, y: t.y, mode: 'fast' }]; u.path = null;
};
G.withdrawTick = function () {
  for (const u of G.units) {
    if (!u.alive || !u.withdraw || u.mountedIn) continue;
    const t = u.withdrawTo;
    if (U.dist(u.x, u.y, t.x, t.y) < 120) { u.alive = false; u.gone = true; if (u.side === G.player) G.msg(u.def.name + ' has gone back to the rear'); continue; }
    if (!u.orders.length) u.orders = [{ t: 'move', x: t.x, y: t.y, mode: 'fast' }]; // keeps going back unless told otherwise
  }
};
// smoke: a gun or mortar with no smoke round of its own fires smoke from its ordinary ammunition (any tube can; rocket
// launchers can't). A unit that has a dedicated smoke weapon uses that one
G.tubeSmoke = w => w.ind && w.k !== 'SMOKE' && !w.rkt && !/rocket|mlrs|katyusha|nebelwerfer|grad|uragan|smerch|bm-\d/i.test(w.n);
G.forMission = (u, s, smoke) => !s.w.ind ? false : !smoke ? s.w.k !== 'SMOKE' : s.w.k === 'SMOKE' || (G.tubeSmoke(s.w) && !u.weapons.some(o => o.w.k === 'SMOKE' && o.ammo > 0));
G._smk = new Map();
G.smokeOf = w => { let v = G._smk.get(w); if (!v) { v = Object.assign({}, w, { k: 'SMOKE', n: w.n + ' (smoke)', he: 0, ap: 0 }); G._smk.set(w, v); } return v; };
// a short hop from where u stands to (px,py) that never crosses ground it can't cross (a river bank, the water, a cliff):
// the stuck-unit nudge used to check only the landing spot, so a tank stuck at a narrow river hopped to the far bank
G.hopClear = function (u, px, py) {
  const mv = u.def.move, am = !!u.def.amph, n = Math.ceil(U.dist(u.x, u.y, px, py) / 3);
  for (let k = 1; k <= n; k++) { const x = u.x + (px - u.x) * k / n, y = u.y + (py - u.y) * k / n; if (!Path.subOK(mv, am, U.clamp((y / T.CELL) | 0, 0, T.NY - 1) * T.NX + U.clamp((x / T.CELL) | 0, 0, T.NX - 1))) return false; }
  return true;
};
G.layBridge = function (x, y, ang, by) {
  const box = T.layBridge(x, y, ang);
  Path.patch(box.x0, box.y0, box.x1, box.y1);
  G.bridges.push({ x, y, ang, len: T.BRIDGE_L, w: T.BRIDGE_W, side: by ? by.side : null, baked: T.bakeBridge(x, y, ang) });
  if (by) { by.bridges--; if (by.side === G.player) G.msg(by.def.name + ': bridge laid' + (by.bridges <= 0 ? ', all bridges used: heading back to the rear' : '')); if (by.bridges <= 0) G.withdraw(by); }
  // routes planned before the bridge existed: plan again so units can use it
  for (const u of G.units) if (u.alive && u.path && !u.isHeli && u.def.move !== 'boat') u.path = null;
};
// borrowing: once an orbat's copies of a unit are used up, up to as many again can be borrowed from a
// neighbouring front at double the price
G.BORROW_MULT = 2;
G.borrowLeft = function (side, key) {
  const e = G.roster && G.roster[side] && G.roster[side].get(key);
  return e ? e.max - (e.borrowed || 0) : 0;
};
G.buyCost = (def, borrow) => G.totalCost(def) * (borrow ? G.BORROW_MULT : 1);
G.buy = function (key, side, x, y, borrow) {
  const def = DEFS[key], c = G.buyCost(def, borrow);
  if (borrow ? G.avail(side, key) > 0 || G.borrowLeft(side, key) <= 0 : G.avail(side, key) <= 0) return null;
  let field = null;
  if (def.plane) { field = A.fields(side, def)[0]; if (!field) return null; x = field.x; y = field.y; }
  else if (def.type !== 'heli' && (G.waterAt(x, y) !== (def.type === 'boat') || !G.placeOK(def, x, y))) return null;
  if (G.sides[side].pts < c) return null;
  G.sides[side].pts -= c;
  const e = G.roster && G.roster[side] && G.roster[side].get(key);
  if (e) { if (borrow) e.borrowed = (e.borrowed || 0) + 1; else e.used++; }
  const u = G.spawn(key, side, x, y);
  u.paid = c; if (borrow) u.borrowed = true;
  if (field) A.park(u, field);
  return u;
};
// can this unit be at (x,y)? false for water it can't cross (always true if it is already wading, so it can get out)
G.canStand = function (u, x, y) {
  if (u.isHeli) return true;
  if (u.def.move === 'boat') { // stays on the water; a boat that has ended up ashore may only move back towards it
    if (T.boatOK(x, y)) return true;
    return !T.boatOK(u.x, u.y) && T.waterDist(x, y) < T.waterDist(u.x, u.y);
  }
  // steep ground / cliffs: can't step in, but can always step out (or along) if already there
  const lim = Path.steepLimit(u.def.move);
  if (T.steepAt(x, y) >= lim && T.steepAt(u.x, u.y) < lim) return false;
  if (!T.wetAt(x, y) || T.wetAt(u.x, u.y)) return true;
  return Path.terrainFactor(u.def.move, T.WATER, u.def.amph, 0, T.riverAt(x, y)) > 0 && (u.crossReady || u.crossing);
};
G.spawn = function (key, side, x, y) {
  const def = DEFS[key];
  const u = new Unit(def, side, x, y);
  G.units.push(u);
  if (def.transport) {
    const tr = new Unit(DEFS[def.transport], side, x, y);
    G.units.push(tr);
    tr.passenger = u; u.mountedIn = tr;
    return tr;
  }
  return u;
};
G.sell = function (u) { // deployment phase refund
  if (G.phase !== 'deploy' || !u.alive) return;
  G.sides[u.side].pts += u.paid != null ? u.paid : u.def.cost + (u.passenger ? u.passenger.def.cost : 0);
  const e = G.roster && G.roster[u.side] && G.roster[u.side].get((u.passenger || u).def.key);
  if (e) { if (u.borrowed) { if (e.borrowed > 0) e.borrowed--; } else if (e.used > 0) e.used--; }
  u.alive = false; if (u.passenger) u.passenger.alive = false;
  G.units = G.units.filter(x => x.alive);
};
G.unload = function (tr) {
  const p = tr.passenger; if (!p) return null;
  tr.passenger = null; p.mountedIn = null;
  p.x = U.clamp(tr.x - Math.cos(tr.heading) * 12, 2, T.WX - 2);
  p.y = U.clamp(tr.y - Math.sin(tr.heading) * 12, 2, T.WY - 2);
  p.heading = tr.heading; p.orders = []; p.path = null;
  // an unarmed truck, tractor or limber that has dropped off its gun or its squad turns into a small supply carrier
  // (shells for the gun it brought, ammunition for the infantry it carried, and anyone nearby)
  if (p.isInf && tr.def.type === 'veh' && !tr.def.weapons.length && !tr.def.supply) {
    tr.def = G.towSupDef(tr.def); tr.supply = tr.def.supply;
  }
  return p;
};
G.towSupDef = function (d) {
  const k = d.key + '_sup';
  if (!DEFS[k]) DEFS[k] = Object.assign({}, d, { key: k, name: d.name.replace(/\s*\((Troops|Tow|Tractor)\)/, '') + ' (supplies)', supply: d.speed < 25 ? 40 : 80, towSup: true, buy: false });
  return DEFS[k];
};
G.order = function (units, order, queue) {
  if (order.x != null && !(isFinite(order.x) && isFinite(order.y))) return; // a bad position (NaN): never send anyone there
  for (const u of units) {
    if (u.routed || u.mountedIn || u.def.static) continue;
    if (!queue) { u.orders = []; u.path = null; u.spCap = 0; }
    u.orders.push(Object.assign({}, order));
  }
};
// area attack: every unit gets its own spot inside the area (keeping the formation, squeezed to half the radius) and engages whatever it sees there
G.issueArea = function (units, x, y, r, queue) {
  units = units.filter(u => !u.routed && !u.mountedIn && !u.def.static);
  if (!units.length) return;
  let cx = 0, cy = 0;
  for (const u of units) { cx += u.x; cy += u.y; }
  cx /= units.length; cy /= units.length;
  let maxOff = 1;
  for (const u of units) maxOff = Math.max(maxOff, Math.hypot(u.x - cx, u.y - cy));
  const sc = units.length === 1 ? 0 : Math.min(1, r * 0.5 / maxOff);
  for (const u of units) {
    const ax = U.clamp(x + (u.x - cx) * sc, 20, T.WX - 20), ay = U.clamp(y + (u.y - cy) * sc, 20, T.WY - 20);
    G.order([u], { t: 'area', x, y, r, ax, ay }, queue);
  }
};
// move preserving rough formation
// a group's formation spot: where it was last sent (its icon sits there)
G.grpSpot = {};
G.setGrpSpot = (units, x, y) => { for (const u of units) if (u.grp) G.grpSpot[u.grp] = { x, y }; };
G.issueMove = function (units, x, y, mode, queue) {
  units = units.filter(u => !u.routed && !u.mountedIn && !u.def.static);
  if (!units.length) return;
  G.setGrpSpot(units, x, y);
  let cx = 0, cy = 0;
  for (const u of units) { cx += u.x; cy += u.y; }
  cx /= units.length; cy /= units.length;
  let maxOff = 1;
  for (const u of units) maxOff = Math.max(maxOff, Math.hypot(u.x - cx, u.y - cy));
  const limit = 30 + 30 * Math.sqrt(units.length);
  const sc = units.length === 1 ? 0 : Math.min(1, limit / maxOff);
  // grouped units move at the speed of the slowest member of their group in this order
  const caps = {};
  for (const u of units) if (u.grp) caps[u.grp] = Math.min(caps[u.grp] || Infinity, u.def.speed);
  // during deployment: a plain move inside your zone repositions the unit; a move outside it,
  // or any Shift-queued / special move, is planned and carried out when the battle starts
  const plan = G.phase === 'deploy' && (queue || mode !== 'normal' || !G.inDeploy(units[0].side, x, y, units[0].def));
  for (const u of units) {
    if (!queue && (G.phase !== 'deploy' || plan)) u.spCap = u.grp ? caps[u.grp] : 0;
    const bb = A.orderBox(u), tx = U.clamp(x + (u.x - cx) * sc, bb.x0, bb.x1), ty = U.clamp(y + (u.y - cy) * sc, bb.y0, bb.y1);
    if (G.phase === 'deploy' && !plan) {
      if (G.inDeploy(u.side, tx, ty, u.def)) { u.x = tx; u.y = ty; }
      continue;
    }
    if (!queue) { u.orders = []; u.path = null; }
    u.orders.push({ t: 'move', x: tx, y: ty, mode });
  }
  if (G.phase !== 'deploy' || plan) G.fx({ k: 'ping', x, y, life: 0.6, col: mode === 'attack' ? '#ff6a50' : mode === 'fast' ? '#7fd8ff' : mode === 'reverse' ? '#e6d36a' : '#8fef7f' });
};

// form a line from (x0,y0) to (x1,y1); units take the slots in the order they stand along the line,
// so paths do not cross, and face away from where they came from once they arrive
// formation shapes for a dragged order. Line / Arc / Wedge use the drag as the front; Circle and the two
// Scatter shapes use the press point as the centre and the drag length as the radius.
G.SHAPES = ['Line', 'Arc', 'Wedge', 'Circle', 'Scatter (circle)', 'Scatter (square)'];
// flip (middle mouse while dragging) inverts the shape: an arc or wedge bends back (a crescent or V opening towards the
// enemy, each unit in an arc facing in towards its middle) while still facing forward; a line turns round; a circle
// faces inward; a scatter faces back along the drag
G.lineSlots = function (units, x0, y0, x1, y1, shape, seed, flip) {
  shape = shape || 0;
  const n = units.length, len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const dx = (x1 - x0) / len, dy = (y1 - y0) / len;
  let cx = 0, cy = 0;
  for (const u of units) { cx += u.x; cy += u.y; }
  cx /= n; cy /= n;
  const pts = []; let face;
  if (shape <= 2) {
    // facing: the front's normal that points away from the units
    let nx = -dy, ny = dx;
    if (((x0 + x1) / 2 - cx) * nx + ((y0 + y1) / 2 - cy) * ny < 0) { nx = -nx; ny = -ny; }
    if (flip && shape === 0) { nx = -nx; ny = -ny; }
    face = Math.atan2(ny, nx);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    if (shape === 0 || n === 1) for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5; pts.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, face }); }
    else if (shape === 1) { // arc bulging forward; each unit faces out from the arc's centre
      const bs = flip ? -1 : 1, h = len * 0.25, R = (len * len / 4 + h * h) / (2 * h), ox = mx - bs * nx * (R - h), oy = my - bs * ny * (R - h);
      const a0 = Math.atan2(y0 - oy, x0 - ox); let da = Math.atan2(y1 - oy, x1 - ox) - a0;
      while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      for (let i = 0; i < n; i++) { const a = a0 + da * i / (n - 1); pts.push({ x: ox + Math.cos(a) * R, y: oy + Math.sin(a) * R, face: flip ? a + Math.PI : a }); }
    } else { // wedge: point forward at the middle
      const ax = mx + (flip ? -1 : 1) * nx * len * 0.3, ay = my + (flip ? -1 : 1) * ny * len * 0.3, l1 = Math.hypot(ax - x0, ay - y0), tot = l1 * 2;
      for (let i = 0; i < n; i++) {
        const d = tot * i / (n - 1);
        pts.push(d <= l1 ? { x: x0 + (ax - x0) * d / l1, y: y0 + (ay - y0) * d / l1, face } : { x: ax + (x1 - ax) * (d - l1) / l1, y: ay + (y1 - ay) * (d - l1) / l1, face });
      }
    }
  } else {
    const r = len; face = Math.atan2(dy, dx);
    if (shape === 3) { // all-round defence, facing outward
      for (let i = 0; i < n; i++) { const a = face + i / n * Math.PI * 2; pts.push({ x: x0 + Math.cos(a) * r, y: y0 + Math.sin(a) * r, face: a }); }
    } else { // random but evenly spread (best-of-k candidates), stable for one drag; facing the drag direction
      const rnd = U.rng(seed || 1), sq = shape === 5;
      const cand = () => {
        if (!sq) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r; return [Math.cos(a) * d, Math.sin(a) * d]; }
        const u = (rnd() * 2 - 1) * r, v = (rnd() * 2 - 1) * r; return [u * dx - v * dy, u * dy + v * dx];
      };
      const loc = [];
      for (let i = 0; i < n; i++) {
        let best = null, bd = -1;
        for (let k = 0; k < 12; k++) { const c = cand(); let md = Infinity; for (const p of loc) md = Math.min(md, Math.hypot(p[0] - c[0], p[1] - c[1])); if (md > bd) { bd = md; best = c; } }
        loc.push(best);
      }
      for (const [u, v] of loc) pts.push({ x: x0 + u, y: y0 + v, face });
    }
  }
  if (flip && shape >= 3) { face += Math.PI; for (const p of pts) p.face += Math.PI; }
  // assign units to points: line-like shapes keep their left-to-right order, the rest go nearest-first
  let slots;
  if (shape <= 2) {
    const sorted = units.slice().sort((a, b) => (a.x * dx + a.y * dy) - (b.x * dx + b.y * dy));
    slots = sorted.map((u, i) => ({ u, ...pts[i] }));
  } else {
    const free = units.slice(); slots = [];
    const order = pts.slice().sort((p, q) => Math.hypot(q.x - cx, q.y - cy) - Math.hypot(p.x - cx, p.y - cy)); // far points first
    for (const p of order) { let bi = 0, bd = Infinity; free.forEach((u, i) => { const d = Math.hypot(u.x - p.x, u.y - p.y); if (d < bd) { bd = d; bi = i; } }); slots.push({ u: free.splice(bi, 1)[0], ...p }); }
  }
  return { face, slots, pts };
};
// Ctrl while ordering: the formation keeps its place but faces faceTo (an angle) instead; all-round defence turns whole
G.faceSlots = function (r, faceTo) {
  if (faceTo == null) return r;
  const d = faceTo - r.face;
  for (const s of r.slots) s.face = r.pts.length && s.face !== r.face ? s.face + d : faceTo;
  for (const p of r.pts) p.face = p.face !== r.face ? p.face + d : faceTo;
  r.face = faceTo;
  return r;
};
G.issueLine = function (units, x0, y0, x1, y1, mode, queue, shape, seed, flip, faceTo) {
  units = units.filter(u => !u.routed && !u.mountedIn && !u.def.static);
  if (!units.length) return;
  G.setGrpSpot(units, (x0 + x1) / 2, (y0 + y1) / 2);
  const { slots } = G.faceSlots(G.lineSlots(units, x0, y0, x1, y1, shape, seed, flip), faceTo);
  const caps = {};
  for (const u of units) if (u.grp) caps[u.grp] = Math.min(caps[u.grp] || Infinity, u.def.speed);
  const mx = shape >= 3 ? x0 : (x0 + x1) / 2, my = shape >= 3 ? y0 : (y0 + y1) / 2;
  const plan = G.phase === 'deploy' && (queue || mode !== 'normal' || !G.inDeploy(units[0].side, mx, my, units[0].def));
  for (const { u, x, y, face } of slots) {
    const bb = A.orderBox(u), tx = U.clamp(x, bb.x0, bb.x1), ty = U.clamp(y, bb.y0, bb.y1);
    if (!queue && (G.phase !== 'deploy' || plan)) u.spCap = u.grp ? caps[u.grp] : 0;
    if (G.phase === 'deploy' && !plan) {
      if (G.inDeploy(u.side, tx, ty, u.def)) { u.x = tx; u.y = ty; u.heading = face; }
      continue;
    }
    if (!queue) { u.orders = []; u.path = null; }
    u.orders.push({ t: 'move', x: tx, y: ty, mode, face });
  }
  if (G.phase !== 'deploy' || plan) {
    const col = mode === 'attack' ? '#ff6a50' : mode === 'fast' ? '#7fd8ff' : mode === 'reverse' ? '#e6d36a' : '#8fef7f';
    for (const s of slots) G.fx({ k: 'ping', x: s.x, y: s.y, life: 0.6, col });
  }
};

// ---------------- Unit ----------------
class Unit {
  constructor(def, side, x, y) {
    this.id = G.nextId++; this.def = def; this.side = side; this.x = x; this.y = y;
    this.heading = G.west(side) ? 0 : Math.PI;
    this.hp = def.hp; this.supp = 0; this.routed = false; this.alive = true;
    this.speedNow = 0; this.alt = def.balloon ? def.alt : def.type === 'heli' && !def.plane ? 45 : 0;
    if (def.plane) this.pl = { state: 'park', fuel: def.fuel, field: null, station: null, tg: null };
    this.weapons = def.weapons.map(([k, am]) => {
      const w = W[k]; if (!w) throw new Error('Unknown weapon ' + k);
      // 19th-century armies hardly needed resupply in a single battle: their rate of fire was low against the rounds a
      // man carried and the caissons that followed the guns, so muskets and rifles get four times the load, guns double
      const early = G.EARLY_ERAS.has(def.era) && w.am < 999 ? (w.ind ? 2 : 4) : 1;
      const a = Math.round((am != null ? am : w.am) * early);
      return { w, ammo: a, max: a, cool: Math.random(), target: null, salvo: 0, retT: Math.random() * 0.5, losT: -9, losOK: false };
    });
    this.orders = []; this.path = null; this.pathIdx = 0; this.pathGoal = null; this.pathMode = null; this.repathT = 0;
    this.stance = 0; // 0 fire at will, 1 return fire, 2 hold fire
    this.firedT = 0; this.lastHitT = 99;
    this.visible = { B: side === 'B', R: side === 'R', S: true }; this.lastSeen = { B: null, R: null }; this.grace = { B: 0, R: 0 }; // visible.S: the spectator sees everything
    this.passenger = null; this.mountedIn = null; this.supply = def.supply || 0; this.bridges = def.bridge || 0;
    this.autoSup = false; this.autoLog = def.supply > 0 && !def.depot && side !== G.player; this.stillT = 0; // supply runs: the player switches them on per truck, the AI always runs them
    this.forced = null; this.fireMission = null; this.ai = null; this.atkLos = false; this.atkLosT = -9;
  }
  get isInf() { return this.def.type === 'inf'; }
  get isHeli() { return this.def.type === 'heli'; }
  // a helicopter on (or just above) the ground is a ground target: air defence can't lock it, everything else can hit it
  get airborne() { return this.def.type === 'heli' && this.alt > 8; }
  eyeH() { return T.heightAt(this.x, this.y) + (this.isHeli ? Math.max(3, this.alt) : this.isInf ? 1.8 : 3); }
  topH() { return T.heightAt(this.x, this.y) + (this.isHeli ? Math.max(3.5, this.alt) : this.isInf ? 1.2 : 2.5); }
  state() { return this.routed ? 'Routed' : this.supp > 70 ? 'Pinned' : this.supp > 40 ? 'Shaken' : this.supp > 10 ? 'Stressed' : 'Calm'; }

  update(dt) {
    if (this.mountedIn) { this.x = this.mountedIn.x; this.y = this.mountedIn.y; return; }
    if (this.def.plane) { this.planeUpdate(dt); if (this.alive) this.doWeapons(dt); return; }
    if (this.def.balloon) { this.balloonUpdate(dt); return; }
    this.firedT -= dt; this.lastHitT += dt; this.repathT -= dt;
    if (this.isHeli) {
      // set down beside supply when idle and short of ammo; stay down until full or ordered off; climbing back takes a few seconds
      const o0 = this.orders[0], atDepot = o0 && o0.t === 'resupply' && o0.depot && U.dist(this.x, this.y, o0.depot.x, o0.depot.y) <= 110;
      const want = (!this.orders.length || atDepot) && this.speedNow < 1 && this.supNear && this.weapons.some(s => s.ammo < s.max) ? 0 : 45;
      this.alt += U.clamp(want - this.alt, -9 * dt, 12 * dt);
    }
    if (this.lastHitT > 4) this.supp = Math.max(0, this.supp - (this.routed ? 7 : 4) * dt);
    // armoured crews button up under fire rather than run: still suppressed, but they never rout
    if (!this.isInf && this.def.armor && this.def.armor[0] >= 4) this.supp = Math.min(this.supp, 90);
    if (!this.routed && this.supp >= 100) {
      // fall back ~250 m towards our own side, then rally and return to the post
      this.routed = true;
      this.rallyHome = this.dodgeHome || (this.post ? { ...this.post } : { x: this.x, y: this.y, face: this.faceDir != null ? this.faceDir : this.heading });
      this.dodgeHome = null;
      this.orders = [{ t: 'move', x: U.clamp(this.x + (G.west(this.side) ? -250 : 250), 150, T.WX - 150), y: this.y, mode: 'fast', rout: true }];
      this.path = null;
      if (this.side === G.player) G.msg(this.def.name + ' is routing!', this.side);
    } else if (this.routed && this.supp < 45) {
      this.routed = false; this.orders = []; this.path = null;
      const h = this.rallyHome; this.rallyHome = null;
      if (h && U.dist(this.x, this.y, h.x, h.y) > 25) {
        G.order([this], { t: 'move', x: h.x, y: h.y, mode: 'normal', face: h.face, auto: true, area: h.area || null }, false);
        if (this.side === G.player) G.msg(this.def.name + ' rallied, returning to its position', this.side);
      }
    }
    this.speedNow = 0;
    if (this.def.charge && G.phase === 'battle') this.chargeCheck();
    if (this.orders.length) { if (this.orders[0].t !== 'move' || this.orders[0].face == null) this.faceDir = null; }
    this.doOrders(dt);
    // idle after a line order: turn to face the way the line points
    if (this.faceDir != null && !this.orders.length && !this.isEngaged()) {
      const da = U.angDiff(this.heading, this.faceDir), tr = (this.isInf ? 3 : this.def.turn || 1) * dt;
      if (Math.abs(da) < 0.01) this.faceDir = null; else this.heading += U.clamp(da, -tr, tr);
    }
    if (this.passenger) { this.passenger.x = this.x; this.passenger.y = this.y; }
    this.doWeapons(dt);
  }
  nextOrder() { this.orders.shift(); this.path = null; }
  // shock troops (cavalry, spearmen, warriors): rush a visible enemy within def.charge metres when idle,
  // attack-moving, holding an area, or already fighting at range; a plain move order from the player wins.
  // Arriving in contact hits the target's morale with def.shock suppression
  chargeCheck() {
    const o = this.orders[0];
    if (o && o.charge) {
      const tg = o.target;
      if (tg && tg.alive && !o.hit && U.dist(this.x, this.y, tg.x, tg.y) < 30) {
        o.hit = true; G.charges = (G.charges || 0) + 1; tg.supp = Math.min(100, tg.supp + (this.def.shock || 25) * (tg.isInf ? 1 : 0.4)); tg.lastHitT = 0;
        if (tg.side === G.player && (G.chargeMsgT || 0) < G.time) { G.msg(`${tg.def.name} charged by ${this.def.name}!`, tg.side); G.chargeMsgT = G.time + 6; }
      }
      return;
    }
    if (this.routed || this.mountedIn || this.stance !== 0 || this.supp > 60) return;
    if ((this.dodgeUntil || 0) > G.time) return;
    const ai = this.side !== G.player;  // the AI's own units charge off any advance; the player's only when attack-moving or idle
    if (o && !(o.auto || o.t === 'area' || (o.t === 'move' && (o.mode === 'attack' || (ai && !o.rout))))) return;
    if (G.time < (this.chargeScanT || 0)) return;
    this.chargeScanT = G.time + 1;
    let best = null, bd = this.def.charge;
    for (const e of G.units) {
      if (!e.alive || e.side === this.side || e.mountedIn || e.isHeli || e.def.type === 'boat' || !e.visible[this.side]) continue;
      const d = U.dist(this.x, this.y, e.x, e.y);
      if (d < bd && this.maxRangeVs(e) > 0) { bd = d; best = e; }
    }
    if (!best) return;
    // remember where we charged from: an idle unit (or one holding an area) goes back there and faces the same way afterwards
    const idle = !o || o.t === 'area' || o.auto;
    const home = idle && this.post && U.dist(this.post.x, this.post.y, this.x, this.y) < 200 ? this.post : { x: this.x, y: this.y, face: this.faceDir != null ? this.faceDir : this.heading, area: o && o.t === 'area' ? null : (this.post && this.post.area) || null };
    if (idle && !this.orders.some(x => x.chargeHome)) this.orders.unshift({ t: 'move', x: home.x, y: home.y, face: home.face, mode: 'normal', auto: true, chargeHome: true, area: home.area || null });
    this.orders.unshift({ t: 'attack', target: best, auto: true, charge: true, hx: this.x, hy: this.y });
    this.path = null;
  }
  isEngaged() { return this.weapons.some(s => s.target && s.losOK && s.ammo > 0 && !s.w.ind); }
  maxRangeVs(tg) {
    let r = 0;
    for (const s of this.weapons) {
      if (s.ammo <= 0 || s.w.ind || G.value(s.w, tg) <= 0) continue;
      r = Math.max(r, tg.airborne ? (s.w.rh || 0) : (s.w.rg || 0));
    }
    return r;
  }
  doOrders(dt) {
    const o = this.orders[0];
    this.forced = o && o.t === 'attack' ? o.target : null;
    this.fireMission = o && o.t === 'fire' ? o : null;
    if (!o) return;
    if (o.t === 'move') {
      if (o.mode === 'attack' && this.isEngaged()) return;
      if (this.goTo(o.x, o.y, o.mode, dt, false)) {
        this.faceDir = o.face != null && this.orders.length === 1 ? o.face : null;
        // remember the unit's post (its place in the line) so it can go back after a resupply trip
        if (!o.auto && !o.rout && this.orders.length === 1) { this.post = { x: o.x, y: o.y, face: o.face != null ? o.face : null, area: o.area || null }; this.dodgeHome = null; }
        // back from resupply / dodging: take up the area attack again
        if (o.area && this.orders.length === 1) { this.orders = [{ t: 'area', ...o.area }]; this.path = null; return; }
        this.nextOrder();
      }
    } else if (o.t === 'area') {
      // area attack: go to the area, then hunt down any enemy seen inside it (and a little beyond its edge)
      const ok = e => e && e.alive && !e.mountedIn && e.side !== this.side && e.visible[this.side] && U.dist(e.x, e.y, o.x, o.y) <= o.r + 150 && this.maxRangeVs(e) > 0;
      if (G.time >= (o.scanT || 0)) {
        o.scanT = G.time + 1;
        if (!ok(o.tg)) {
          let best = null, bd = Infinity;
          for (const e of G.units) { if (!ok(e)) continue; const d = U.dist(this.x, this.y, e.x, e.y); if (d < bd) { bd = d; best = e; } }
          o.tg = best;
        }
      }
      if (ok(o.tg)) {
        const tg = o.tg, d = U.dist(this.x, this.y, tg.x, tg.y);
        if (d <= this.maxRangeVs(tg) * 0.92) {
          if (G.time - this.atkLosT > 0.5) { this.atkLosT = G.time; this.atkLos = LOS.between(this, tg); }
          if (this.atkLos) { this.path = null; return; }
        }
        o.held = false;
        this.goTo(tg.x, tg.y, 'normal', dt, true);
        return;
      }
      o.tg = null;
      if (o.held) { if (this.orders.length > 1) this.nextOrder(); return; } // area clear: queued orders go on
      if (this.goTo(o.ax, o.ay, 'normal', dt, false)) {
        o.held = true; this.path = null;
        this.post = { x: o.ax, y: o.ay, face: null, area: { x: o.x, y: o.y, r: o.r, ax: o.ax, ay: o.ay } }; this.dodgeHome = null;
      }
    } else if (o.t === 'attack') {
      const tg = o.target;
      if (!tg.alive || tg.mountedIn || !tg.visible[this.side]) { this.nextOrder(); return; }
      const r = this.maxRangeVs(tg);
      const d = U.dist(this.x, this.y, tg.x, tg.y);
      if (r <= 0 && tg.def.depot && G.canSabotage(this)) {
        // no explosives: get in among the crates and wreck them (see L.sabotageTick); stay until it goes up
        if (d > 8) this.goTo(tg.x, tg.y, 'fast', dt, true);
        return;
      }
      if (r <= 0) { this.nextOrder(); return; }
      if (o.charge) {
        // close to contact and stay in the mêlée until the target breaks
        // horsemen ride down a broken unit nearby; foot troops let it go
        // ...but never more than 450 m (horse) / 250 m (foot) from where the charge began
        const leash = this.def.speed >= 25 ? 450 : 250;
        if (this.supp > 80 || U.dist(this.x, this.y, o.hx, o.hy) > leash || (tg.routed && ((this.def.speed < 25 && this.def.charge < 200) || d > 150))) { this.nextOrder(); return; }
        if (d > 9) this.goTo(tg.x, tg.y, 'fast', dt, true);
        return;
      }
      if (d <= r * 0.92) {
        if (G.time - this.atkLosT > 0.5) { this.atkLosT = G.time; this.atkLos = LOS.between(this, tg); }
        if (this.atkLos) return;
      }
      this.goTo(tg.x, tg.y, 'normal', dt, true);
    } else if (o.t === 'fire') {
      let any = false, inR = false;
      for (const s of this.weapons) {
        if (s.ammo <= 0 || !G.forMission(this, s, !!o.smoke)) continue;
        any = true;
        const d = U.dist(this.x, this.y, o.x, o.y);
        if (d <= s.w.rg && d >= (s.w.mn || 0)) inR = true;
      }
      if (!any || (o.n && (o.done || 0) >= o.n)) { this.nextOrder(); return; }
      if (!inR) { if (this.side === G.player) G.msg(this.def.name + ': target out of range'); this.nextOrder(); }
    } else if (o.t === 'bridge') {
      // bridge layer: drive to the near end, spend a while launching the span, then the deck is there for everyone
      if (this.bridges <= 0) { this.nextOrder(); return; }
      const ex = o.x - Math.cos(o.ang) * (T.BRIDGE_L / 2 + 8), ey = o.y - Math.sin(o.ang) * (T.BRIDGE_L / 2 + 8);
      if (!o.at) {
        if (!this.goTo(ex, ey, 'normal', dt, false)) return;
        if (U.dist(this.x, this.y, ex, ey) > 45) { if (this.side === G.player) G.msg(this.def.name + ': cannot reach the end of that bridge'); this.nextOrder(); return; }
        o.at = true; o.layT = 0; this.path = null;
        if (this.side === G.player) G.msg(this.def.name + ': launching bridge…');
      }
      { const da = U.angDiff(this.heading, o.ang), tr = (this.def.turn || 1) * dt; this.heading += U.clamp(da, -tr, tr); }
      o.layT += dt;
      if (o.layT >= G.BRIDGE_TIME) { G.layBridge(o.x, o.y, o.ang, this); this.nextOrder(); }
    } else if (o.t === 'board') {
      const tr = o.target;
      if (!tr.alive || tr.passenger || tr.side !== this.side || !this.isInf) { this.nextOrder(); return; }
      if (U.dist(this.x, this.y, tr.x, tr.y) < 20) {
        tr.passenger = this; this.mountedIn = tr; this.orders = []; this.path = null;
        if (typeof UI !== 'undefined') UI.deselect(this);
        return;
      }
      this.goTo(tr.x, tr.y, 'normal', dt, true);
    }
  }
  // follow a path toward (x,y); returns true when arrived
  goTo(x, y, mode, dt, dynamic) {
    // boats leaving or coming back onto the map: path to the map edge nearest the goal, then sail straight over open water
    // (through a "gate": water just inside the map edge, chosen for the shortest trip)
    // (ground units too: off the map they drive straight, so they leave and come back on through a gate on their own bank)
    const offBoat = G.ext && !this.isHeli && !this.def.plane && (!A.onMap(x, y) || !A.onMap(this.x, this.y));
    let sx = x, sy = y;
    // just sailed onto the map: forget the route to the entry point and plan the real one from here
    // (not while sailing the first leg, to the gate itself: that call is on-map to on-map, and clearing the gate there made the
    // boat pick a new gate every step and creep along the map edge, never leaving)
    if (!offBoat && this._gate && !this._gateLeg) { this._gate = null; this.path = null; }
    if (offBoat) {
      const key = x + ',' + y + (A.onMap(this.x, this.y) ? 'i' : 'o');
      if (A.onMap(this.x, this.y) && this.def.move !== 'boat') this._offComp = AI.cellComp(this.def, this.x, this.y); // the bank it leaves from
      if (!this._gate || this._gate.key !== key) this._gate = { key, e: A.gate(this, x, y) };
      const e = this._gate.e, dg = e ? U.dist(this.x, this.y, e.x, e.y) : 0;
      if (A.onMap(this.x, this.y)) { if (e && dg > 20) { this._gateLeg = true; try { this.goTo(e.x, e.y, mode, dt, dynamic); } finally { this._gateLeg = false; } return false; } }
      else if (A.onMap(x, y) && e && dg > 20) { sx = e.x; sy = e.y; }
      if (!this.path || this.path.length !== 1 || this.pathGoal.x !== sx || this.pathGoal.y !== sy) {
        this.path = [{ x: sx, y: sy }]; this.pathIdx = 0; this.pathGoal = { x: sx, y: sy }; this.pathMode = mode; this.repathT = 2; this.pathStart = { x: this.x, y: this.y };
      }
      if (sx !== x && U.dist(this.x, this.y, sx, sy) < 25) return false; // at the gate: next step it is on the map and plans normally
    }
    const want = !this.path || this.pathMode !== mode || (dynamic && this.repathT <= 0 && U.dist(this.pathGoal.x, this.pathGoal.y, x, y) > 40);
    // pathfinding budget per step, so many units re-planning at once can't stall a frame: units with a route keep driving it until next step
    if (want && !this.isHeli && this.path && this.pathMode === mode && G.pathMs > 4) { /* defer */ }
    else if (want) {
      const pt0 = performance.now();
      this.path = this.isHeli || !A.onMap(this.x, this.y) ? [{ x, y }] : (Path.find(this, x, y, mode === 'fast') || [{ x, y }]);
      this.pathIdx = 0; this.pathGoal = { x, y }; this.pathMode = mode; this.repathT = 2; this.pathStart = { x: this.x, y: this.y };
      G.pathMs += performance.now() - pt0;
    }
    if (this.isHeli && dynamic) { this.path = [{ x, y }]; this.pathIdx = 0; }
    const wp = this.path[this.pathIdx];
    const last = this.pathIdx >= this.path.length - 1;
    const dx = wp.x - this.x, dy = wp.y - this.y, d = Math.hypot(dx, dy);
    if (d < (last ? 3 : 12)) { if (last) { if (this.partialPath && U.dist(this.x, this.y, x, y) > 60) { this.path = null; this.partialPath = false; return false; } return true; } this.pathIdx++; return false; }
    const desired = Math.atan2(dy, dx);
    const rev = mode === 'reverse' && !this.isInf && !this.isHeli;
    const face = rev ? desired + Math.PI : desired;
    let align = 1, deckA = null;
    if (this.isInf) this.heading = desired;
    else {
      const da = U.angDiff(this.heading, face), tr = this.def.turn * dt;
      this.heading += U.clamp(da, -tr, tr);
      align = Math.cos(U.angDiff(this.heading, face));
    }
    // river crossing: stop at the bank for 1–2 minutes to prepare (BMPs seal up, infantry find a ford / rig lines), then cross slowly
    if (!this.isHeli && this.def.move !== 'boat') {
      const wetHere = T.wetAt(this.x, this.y);
      let ax = this.x + dx / d * 14, ay = this.y + dy / d * 14; deckA = null;
      // the route clips the water beside a bridge (route cells are coarser than the deck): keep to the deck instead of wading
      if (!wetHere && T.wetAt(ax, ay)) {
        // first choice: rejoin the planned leg (checked clear at 10 m detail) a little ahead, by a line that is itself clear,
        // so a tank nudged onto the edge of a bridge deck drives back to the route instead of shuffling into the bank
        let dk = null;
        const a0 = this.pathIdx > 0 ? this.path[this.pathIdx - 1] : this.pathStart, mv = this.def.move, am = !!this.def.amph;
        const clear = (px, py) => { const n = Math.ceil(U.dist(this.x, this.y, px, py) / 3); for (let k = 1; k <= n; k++) { const x = this.x + (px - this.x) * k / n, y = this.y + (py - this.y) * k / n; if (!Path.subOK(mv, am, U.clamp((y / T.CELL) | 0, 0, T.NY - 1) * T.NX + U.clamp((x / T.CELL) | 0, 0, T.NX - 1))) return false; } return true; };
        if (a0) {
          const sx = wp.x - a0.x, sy = wp.y - a0.y, L = Math.hypot(sx, sy);
          if (L > 1) {
            const t0 = U.clamp(((this.x - a0.x) * sx + (this.y - a0.y) * sy) / (L * L), 0, 1);
            for (const look of [40, 28, 18, 10, 4]) { const t = Math.min(1, t0 + look / L), px = a0.x + sx * t, py = a0.y + sy * t; if (U.dist(this.x, this.y, px, py) > 2 && clear(px, py)) { dk = { x: px, y: py }; break; } }
          }
        }
        if (!dk) dk = T.deckToward(this.x, this.y, wp.x, wp.y, 28);
        if (dk) {
          const a = Math.atan2(dk.y - this.y, dk.x - this.x); deckA = a;
          if (this.isInf) this.heading = a; else { const tr = this.def.turn * dt * 1.5; this.heading += U.clamp(U.angDiff(this.heading, a), -tr, tr); align = Math.cos(U.angDiff(this.heading, a)); }
          ax = this.x + Math.cos(a) * 14; ay = this.y + Math.sin(a) * 14;
        }
      }
      // only where the route itself is in the water (a route cell with a bridge or road in it is a bridge crossing: slide along the deck)
      const navWet = Path.wet[U.clamp(Math.floor(ay / Path.NC), 0, Path.NGY - 1) * Path.NGX + U.clamp(Math.floor(ax / Path.NC), 0, Path.NGX - 1)] === 1;
      const wetAhead = !wetHere && navWet && T.wetAt(ax, ay) && Path.terrainFactor(this.def.move, T.WATER, this.def.amph, 0, T.riverAt(ax, ay)) > 0;
      if (wetHere) this.crossing = true;
      else if (wetAhead && !this.crossReady) {
        if (this.crossT == null) {
          this.crossT = (this.def.swim || 120) * (0.9 + Math.random() * 0.2);
          if (this.side === G.player && (G.crossMsgT || 0) < G.time) { G.msg(`${this.def.name} preparing to cross the river`, this.side); G.crossMsgT = G.time + 8; }
        }
        this.crossT -= dt; this.speedNow = 0;
        if (this.crossT > 0) return false;
        this.crossReady = true; this.crossT = null;
      } else if (!wetAhead) { if (this.crossing) { this.crossing = false; this.crossReady = false; } this.crossT = null; }
    }
    // progress watchdog: under way but not getting anywhere (jostled off the route at a bridge end or a shore,
    // dithering along an edge): plan again from here; if that keeps failing, step onto the nearest clear point of the route
    if (!this.isHeli && A.onMap(this.x, this.y)) {
      this.wdT = (this.wdT || 0) + dt;
      if (!this.wdP) this.wdP = { x: this.x, y: this.y };
      if (this.wdT > 4) {
        if (U.dist(this.x, this.y, this.wdP.x, this.wdP.y) < 3 && d > 15 && (this.supp || 0) < 60) {
          this.wdN = (this.wdN || 0) + 1;
          if (this.wdN >= 3) {
            const a0 = this.pathIdx > 0 ? this.path[this.pathIdx - 1] : this.pathStart || { x: this.x, y: this.y };
            let best = null, bd = Infinity;
            for (let r = 4; r <= 24 && !best; r += 4) for (let k = 0; k < 16; k++) {
              const px = this.x + Math.cos(k / 16 * 6.283) * r, py = this.y + Math.sin(k / 16 * 6.283) * r;
              if (!G.canStand(this, px, py) || !G.hopClear(this, px, py) || !Path.straightOK(Path.factors[this.def.move + (this.def.amph && this.def.move !== 'foot' ? '_a' : '')] || Path.factors.foot, 1, { x: px, y: py }, wp, 0, this.def.move, !!this.def.amph)) continue;
              const dd = U.dist(px, py, wp.x, wp.y); if (dd < bd) { bd = dd; best = { x: px, y: py }; }
            }
            if (best) { this.x = best.x; this.y = best.y; }
            this.wdN = 0;
          }
          this.path = null; this.repathT = 0;
          this.wdT = 0; this.wdP = { x: this.x, y: this.y };
          return false; // re-plans next step
        } else this.wdN = 0;
        this.wdT = 0; this.wdP = { x: this.x, y: this.y };
      }
    }
    let sp = (this.spCap ? Math.min(this.spCap, this.def.speed) : this.def.speed) / 3.6 * Path.moveFactor(this);
    if (rev) sp *= 0.4;
    if (!this.routed) { if (this.supp > 70) sp *= 0.5; else if (this.supp > 40) sp *= 0.8; }
    sp *= align > 0.9 ? 1 : align > 0.3 ? align * 0.6 : 0.05;
    if (last) sp = Math.min(sp, d * 1.5 + 0.5);
    const step = Math.min(sp * dt, d);
    // never step from land into water this unit can't cross: slide along the bank instead, and re-plan if properly stuck
    let mx = dx / d * step, my = dy / d * step;
    if (deckA != null) { mx = Math.cos(deckA) * step; my = Math.sin(deckA) * step; }
    if (!this.isHeli && !G.canStand(this, this.x + mx, this.y + my)) {
      // pushed off the planned line (which is known to be clear): head back onto it, a little ahead of where we are
      let found = false;
      const a0 = this.pathIdx > 0 ? this.path[this.pathIdx - 1] : this.pathStart;
      if (a0) {
        const sx = wp.x - a0.x, sy = wp.y - a0.y, L2 = sx * sx + sy * sy;
        if (L2 > 1) {
          const t = U.clamp(((this.x - a0.x) * sx + (this.y - a0.y) * sy) / L2 + 12 / Math.sqrt(L2), 0, 1);
          const cx = a0.x + sx * t - this.x, cy = a0.y + sy * t - this.y, cd = Math.hypot(cx, cy);
          if (cd > 0.5) { const ex = cx / cd * step, ey = cy / cd * step; if (G.canStand(this, this.x + ex, this.y + ey)) { mx = ex; my = ey; found = true; } }
        }
      }
      // otherwise steer along the edge, turning up to 90°; keep to whichever side worked last so it doesn't dither
      if (!found) for (const da of [0.4, 0.8, 1.2, 1.57, -0.4, -0.8, -1.2, -1.57]) {
        const a = desired + da * (this.slideSide || 1), ex = Math.cos(a) * step, ey = Math.sin(a) * step;
        if (G.canStand(this, this.x + ex, this.y + ey)) { mx = ex; my = ey; found = true; if (da < 0) this.slideSide = -(this.slideSide || 1); break; }
      }
      if (!found) {
        if (G.canStand(this, this.x + mx, this.y)) my = 0;
        else if (G.canStand(this, this.x, this.y + my)) mx = 0;
        else { mx = 0; my = 0; }
      }
      if (!mx && !my) {
        this.blockT = (this.blockT || 0) + dt; this.speedNow = 0;
        if (this.blockT > 1.5) {
          this.blockT = 0;
          if ((last && d < 40) || (this.blockRepathT || 0) > G.time) return true; // close enough, or already re-planned recently: give up on this leg
          this.blockRepathT = G.time + 6; this.path = null; this.repathT = 0;
        }
        return false;
      }
    } else this.blockT = 0;
    const bx = A.bounds(this);
    this.x = U.clamp(this.x + mx, bx.x0, bx.x1);
    this.y = U.clamp(this.y + my, bx.y0, bx.y1);
    this.speedNow = sp;
    return false;
  }
  canHit(w, tg, d) {
    if (w.ship && (tg.def.type !== 'boat' || tg.airborne)) return false; // anti-ship missiles: boats only
    const r = tg.airborne ? (w.rh || 0) : (w.rg || 0);
    if (w.fwd && Math.abs(U.angDiff(this.heading, Math.atan2(tg.y - this.y, tg.x - this.x))) > (w.bomb ? 0.5 : 0.3)) return false; // fixed guns and bombs: only where the nose points
    if (tg.airborne) d = Math.hypot(d, tg.alt - (this.airborne ? this.alt : 0)); // range to an aircraft counts its height
    return r > 0 && d <= r && d >= (w.mn || 0);
  }
  pickTarget(s) {
    const w = s.w;
    if (this.forced) {
      const f = this.forced, d = U.dist(this.x, this.y, f.x, f.y);
      if (f.alive && !f.mountedIn && this.canHit(w, f, d) && G.value(w, f) > 0) return f;
    }
    // the visible enemies within reach of any of our direct-fire weapons, shared by all of them and kept for half a second
    if (!this._near || G.time >= this._nearT || G.time < this._nearT - 1) {
      this._nearT = G.time + 0.4 + Math.random() * 0.2;
      if (this._maxR == null) { this._maxR = 0; for (const ws of this.weapons) if (!ws.w.ind) this._maxR = Math.max(this._maxR, ws.w.rg || 0, ws.w.rh || 0); }
      const R2 = (this._maxR + 60) * (this._maxR + 60);
      this._near = [];
      for (const e of G.units) {
        if (e.side === this.side || !e.alive || e.mountedIn || !e.visible[this.side]) continue;
        const dx = e.x - this.x, dy = e.y - this.y;
        if (dx * dx + dy * dy <= R2) this._near.push(e);
      }
    }
    const cands = [];
    for (const e of this._near) {
      if (!e.alive || e.mountedIn || !e.visible[this.side]) continue;
      const d = U.dist(this.x, this.y, e.x, e.y);
      if (!this.canHit(w, e, d)) continue;
      if (this.stance === 1 && e.firedT <= 0) continue;
      const v = G.value(w, e);
      if (v <= 0) continue;
      const range = e.airborne ? w.rh : w.rg;
      cands.push([v * (1.3 - d / range) * (e === s.target ? 1.25 : 1), e]);
    }
    cands.sort((a, b) => b[0] - a[0]);
    for (let i = 0; i < Math.min(3, cands.length); i++) {
      const e = cands[i][1];
      if (LOS.between(this, e)) { s.losT = G.time; s.losOK = true; return e; }
    }
    return null;
  }
  doWeapons(dt) {
    if (this.routed || (this.isHeli && this.alt < 40)) { for (const s of this.weapons) s.target = null; return; }
    const moving = this.speedNow > 0.4;
    for (const s of this.weapons) {
      const w = s.w;
      if (s.cool > 0) s.cool -= dt;
      if (w.burst && s.heat > 0) s.heat = Math.max(0, s.heat - dt / w.rs); // the crew cools down between missions
      if (s.ammo <= 0) { s.target = null; continue; }
      if (w.ind) {
        const fm = this.fireMission;
        if (!fm || !G.forMission(this, s, !!fm.smoke) || moving || s.cool > 0) continue;
        // a mission on a unit: while it is seen, aim where it will be when the rounds land (its course and speed over
        // the shells' flight time, judged with some error by the observer); out of sight, the last aim point stands
        let ax = fm.x, ay = fm.y;
        const tg = fm.tg;
        if (tg && tg.alive && !tg.mountedIn && tg.visible[this.side]) {
          const d0 = U.dist(this.x, this.y, tg.x, tg.y), tof = 2.5 + d0 / 350, v = tg.speedNow || 0;
          const lead = v > 0.3 ? tof * v * (0.75 + Math.random() * 0.5) : 0;
          const back = tg.orders[0] && tg.orders[0].mode === 'reverse' ? -1 : 1; // backing up: moving against its heading
          ax = tg.x + Math.cos(tg.heading) * lead * back; ay = tg.y + Math.sin(tg.heading) * lead * back;
          fm.x = tg.x; fm.y = tg.y; // the mission follows it
        }
        const d = U.dist(this.x, this.y, ax, ay);
        if (d > w.rg || d < (w.mn || 0)) continue;
        G.fireShell(this, fm.smoke && w.k !== 'SMOKE' ? Object.assign(Object.create(s), { w: G.smokeOf(w) }) : s, ax, ay, d);
        s.ammo--; s.salvo++; this.firedT = 4;
        if (s.salvo >= (w.sal || 1)) { s.salvo = 0; s.heat = (s.heat || 0) + 1; s.cool = w.burst && s.heat > w.burst ? w.rs : w.rt; fm.done = (fm.done || 0) + 1; }
        else s.cool = w.si || 0.3;
        continue;
      }
      if (this.stance === 2 && !this.forced) { s.target = null; continue; }
      s.retT -= dt;
      const t0 = s.target;
      if (s.retT <= 0 || (t0 && (!t0.alive || t0.mountedIn || !t0.visible[this.side]))) {
        s.retT = w.fwd ? 0.15 : 0.6 + Math.random() * 0.4;
        s.target = this.pickTarget(s);
      }
      const tg = s.target;
      if (!tg) continue;
      const d = U.dist(this.x, this.y, tg.x, tg.y);
      if (!this.canHit(w, tg, d)) { s.target = null; continue; }
      if (G.time - s.losT > 0.5) { s.losT = G.time; s.losOK = LOS.between(this, tg); }
      if (!s.losOK) { if (tg !== this.forced) s.target = null; continue; }
      if (s.cool > 0) continue;
      if (moving && !w.mov) continue;
      G.fire(this, s, tg, d, moving);
    }
  }
}

// ---------------- combat ----------------
G.expDmg = function (w, e) {
  const def = e.def;
  if ((def.depot || def.airfield) && w.k === 'SA') return 0; // bullets and blades don't hurt a depot: it has to be blown up, shelled or sabotaged
  if (def.type === 'inf') return (w.he || 0.15) * (w.ap >= 8 ? 0.3 : 1);
  if (w.k === 'AA') return e.airborne ? w.he : 0;
  // rifles hurt only unarmoured facings: a vehicle with a plated front (HMMWV, armoured car) is still a target from the side or rear
  if (w.k === 'SA') { const a = def.armor; return a[0] === 0 ? w.he * 0.5 : a[1] === 0 ? w.he * 0.35 : a[2] === 0 ? w.he * 0.15 : 0; }
  const arm = Math.round(def.armor[0] * 0.6 + def.armor[1] * 0.4);
  let a = 0;
  if (w.ap > 0) { const diff = w.ap - arm; a = diff >= 0 ? 1 + diff * 0.3 + (w.big && arm > 2 ? w.he : 0) : Math.max(0, 1 + diff * 0.35); }
  return a + (w.he || 0) * Math.max(0, 1 - arm * 0.4);
};
G.value = function (w, e) {
  const x = G.expDmg(w, e);
  if (x <= 0.02) return 0;
  return x / Math.max(1, e.hp) * (0.5 + e.def.cost / 60) + (e.firedT > 0 ? 0.2 : 0);
};
// on-map name: a squad out of its vehicle drops a trailing "(Jeep)" / "(M113)" that names its own transport
G.uname = function (u) {
  const d = u.def, tr = d.transport && DEFS[d.transport];
  if (!tr || d.type !== 'inf' || u.mountedIn) return d.name;
  const m = d.name.match(/^(.*\S)\s*\(([^()]+)\)$/);
  if (!m) return d.name;
  const inner = m[2].trim(), tn = tr.name.toLowerCase();
  if (/^(truck|lorry|jeep|carrier|half-?track|apc|ifv|trucks)$/i.test(inner)) return m[1];
  // "(NVA)", "(KPA)", "(Iraq)": a nation or army tag that vehicles and guns carry too, not a vehicle
  if (!G._tags) { G._tags = new Set(); for (const e of UNIT_LIST) { const t = e.type !== 'inf' && !e.passengers && e.name.match(/\(([^()]+)\)$/); if (t) G._tags.add(t[1].toLowerCase()); } }
  if (G._tags.has(inner.toLowerCase())) return d.name;
  const word = inner.split(/[\s,]+/)[0].toLowerCase();
  return tn.includes(word) ? m[1] : d.name;
};
G.canSabotage = u => u.isInf && !u.mountedIn && !u.def.static && u.def.speed > 0 && !u.weapons.some(s => s.w.ind) && !u.def.supply;
G.isMG = w => w._mg != null ? w._mg : (w._mg = (w.k === 'SA' || (w.k === 'KE' && (w.ap || 0) <= 1)) && w.rt <= 1.2 && w.rg >= 600 && !w.ms);
// calibrated to WW2 experience: light flak fired thousands of rounds per aircraft brought down (about 1 kill per 3,000
// bursts from a lone 20 mm gun here, ~20,000 rounds for quad .50s). Guns sited together cover each other and catch a
// plane jinking away from one in another's sights, so a battery of 2-3 within G.AA_MASS_R hits a little more per round
G.AA_K = 0.014;
G.AA_MASS_R = 300; G.AA_MASS = [1, 1.5, 2];
G.aaMass = function (sh) {
  if (sh.def.cat !== 'AA') return G.AA_MASS[0];
  if (sh._aaMT > G.time - 1 && sh._aaMT <= G.time) return sh._aaM;
  let n = 0;
  for (const o of G.units) if (o.alive && o.side === sh.side && o.def.cat === 'AA' && !o.mountedIn && !o.isHeli && U.dist(o.x, o.y, sh.x, sh.y) < G.AA_MASS_R) n++;
  sh._aaMT = G.time; return (sh._aaM = G.AA_MASS[Math.min(3, Math.max(1, n)) - 1]);
}; // see the aircraft rule at the end
G.hitChance = function (sh, w, tg, d, moving) {
  const r = tg.airborne ? w.rh : w.rg;
  let p = w.acc * (moving ? (w.mov || 0) : 1);
  p *= 1 - 0.45 * (d / r);
  if (sh.supp > 70) p *= 0.45; else if (sh.supp > 40) p *= 0.7;
  if (tg.speedNow > 2 && !(tg.isInf && G.isMG(w))) p *= 0.8;
  if (tg.airborne && w.k !== 'AA') p *= 0.6;
  if (tg.isInf && T.cover(tg.x, tg.y)) p *= 0.6;
  // guns against aeroplanes: aimed by eye or predictor at something crossing the sky at 100-300 m/s, so nearly every
  // round misses (WW2 gunners fired hundreds to thousands of rounds per kill). What matters is how fast it crosses the
  // gunner's view: one diving straight at the gun, or flying straight away, barely moves in the sights and is far easier
  if (tg.def.plane && !w.ms && G.time >= 0) {
    const v = tg.speedNow || tg.def.speed / 3.6, a = Math.atan2(sh.y - tg.y, sh.x - tg.x);
    const cross = v * Math.abs(Math.sin(U.angDiff(tg.heading, a))) + v * 0.15;
    p *= G.AA_K * U.clamp(60 / Math.max(20, cross), 0.12, 2) * G.aaMass(sh);
    if (w.rt >= 3) p *= 0.15; // heavy flak (88s and the like), made for bombers high up, can hardly track a low fast plane
    return U.clamp(p, 0.00003, 0.6);
  }
  return U.clamp(p, 0.03, 0.95);
};
G.facingArmor = function (tg, fx, fy) {
  const a = Math.atan2(fy - tg.y, fx - tg.x);
  const rel = Math.abs(U.angDiff(tg.heading, a)), ar = tg.def.armor;
  return rel < Math.PI / 4 ? ar[0] : rel > Math.PI * 3 / 4 ? ar[2] : ar[1];
};
G.applyHit = function (tg, w, fx, fy, d, mult, top, bySide) {
  if (!tg.alive || tg.mountedIn) return;
  if ((tg.def.depot || tg.def.airfield) && w.k === 'SA') return;
  const def = tg.def;
  let dmg;
  if (def.type === 'inf') { dmg = (w.he || 0.15) * mult; if (T.cover(tg.x, tg.y)) dmg *= 0.65; }
  else if (w.k === 'AA') dmg = (w.he || 0) * mult;
  else {
    const arm = top ? def.armor[3] : G.facingArmor(tg, fx, fy);
    let ap = w.ap || 0;
    if (w.k === 'KE' && w.rg && ap > 3) ap *= 1 + 0.2 * (1 - U.clamp(d / w.rg, 0, 1)); // KE gains penetration up close
    let a = 0;
    if (ap > 0) { const diff = ap - arm; a = diff >= 0 ? 1 + diff * 0.3 + (w.big && arm > 2 ? w.he : 0) : Math.max(0, 1 + diff * 0.35); } // a battleship's shell through the armour bursts inside
    dmg = (a + (w.he || 0) * Math.max(0, 1 - arm * 0.4)) * mult;
  }
  const men0 = def.type === 'inf' ? Math.ceil(tg.hp - 1e-6) : 0;
  tg.hp -= dmg;
  const sh = G.shooter;
  if (sh && sh.side !== tg.side && def.type === 'inf' && G.phase === 'battle') {
    const lost = men0 - Math.max(0, Math.ceil(tg.hp - 1e-6));
    if (lost > 0) { sh.kills = sh.kills || { units: {}, rifles: 0 }; sh.kills.rifles += lost; }
  }
  tg.supp = Math.min(100, tg.supp + (w.sup || 0) * mult * (def.type === 'inf' ? 1 : 0.6));
  tg.lastHitT = 0;
  if (tg.hp <= 0.05) G.kill(tg, bySide);
};
// Blast and fragments. w.rad is the lethal radius against men standing in the open (155 mm ≈ 40 m,
// 105 mm ≈ 32 m, 81 mm ≈ 25 m). Harm falls off steeply with distance (most casualties are close to
// the burst; at the lethal radius only a few fragments still strike), cover and lying pinned cut it.
// Soft vehicles are hurt by fragments out to ~10–15 m; armour only by near-direct hits.
// Suppression reaches the casualty radius, 2.5× the lethal radius.
G.areaDamage = function (x, y, w, bySide, top, fx, fy) {
  const R2 = w.rad * 2.5;
  for (const u of G.units) {
    if (!u.alive || u.mountedIn || u.airborne) continue;
    const d = u.def.hull ? G.hullDist(u, x, y) : U.dist(x, y, u.x, u.y);
    if (d > R2) continue;
    let a;
    if (u.isInf) a = w.rad * 0.5 * (u.supp > 60 ? 0.85 : 1); // pinned men are lying flat
    else if (w.dp) a = w.rad * 0.6; // dual-purpose bomblets: shaped charges that strike the roof directly, armour or not
    else { const arm = u.def.armor ? u.def.armor[3] : 0; a = w.rad * 0.25 / (1 + arm * 1.5); }
    const m = 1 / (1 + (d / a) * (d / a));
    if (m > 0.06) G.applyHit(u, w, fx != null ? fx : x, fy != null ? fy : y, 0, m, top, bySide);
    else { u.supp = Math.min(100, u.supp + (w.sup || 0) * 0.5 * (1 - d / R2) * (u.isInf ? 1 : 0.6)); u.lastHitT = 0; }
  }
};
// idle units only relocate when shells keep landing right on them: each burst close to a unit adds
// to its "bracketed" count (decays over ~20 s); in the open it moves after 3, in cover after 5.
// The move is short (60–110 m), sideways or back, prefers cover and stays near its post.
G.dodge = function (x, y, w) {
  const R = Math.max(45, w.rad * 1.5);
  for (const u of G.units) {
    if (!u.alive || u.mountedIn || u.isHeli || u.def.static || u.routed || u.noDodge) continue;
    if (u.orders.length && !u.orders[0].auto) continue; // busy with the player's orders
    const d = U.dist(x, y, u.x, u.y);
    if (d > R) continue;
    u.shelledT = G.time;
    u.bracket = (u.bracket || 0) * Math.exp(-(G.time - (u.bracketT || G.time)) / 20) + (d < w.rad ? 1 : 0.5);
    u.bracketT = G.time;
    if ((u.dodgeUntil || 0) > G.time) continue;
    if (u.bracket < (u.def.move === 'boat' ? 1.5 : T.cover(u.x, u.y) ? 5 : 3)) continue; // boats manoeuvre at once
    const fwd = G.deployZone(u.side).x0 < G.deployZone(u.side === 'B' ? 'R' : 'B').x0 ? 1 : -1;
    const back = fwd > 0 ? Math.PI : 0;
    const home = u.dodgeHome || u.post || { x: u.x, y: u.y };
    let best = null, bs = -1e9;
    for (let k = 0; k < 12; k++) {
      const a = back + (Math.random() - 0.5) * Math.PI, r = 60 + Math.random() * 50; // within ±90° of straight back
      const nx = U.clamp(u.x + Math.cos(a) * r, 30, T.WX - 30), ny = U.clamp(u.y + Math.sin(a) * r, 30, T.WY - 30);
      if ((nx - u.x) * fwd > 5) continue;
      const ty = T.typeAt(nx, ny);
      if ((u.def.move === 'boat' ? ty !== T.WATER || !T.boatOK(nx, ny) : ty === T.WATER) || U.dist(nx, ny, home.x, home.y) > 130) continue; // boats dodge on the water, everyone else on land; never drift far from the post
      const clear = U.dist(nx, ny, x, y) > w.rad * 1.3 ? 2 : 0;
      const sc = clear + (T.cover(nx, ny) ? 1.5 : 0) + (ty === T.TOWN ? 1 : 0) - Math.max(0, U.dist(nx, ny, home.x, home.y) - 90) / 30;
      if (sc > bs) { bs = sc; best = { x: nx, y: ny }; }
    }
    if (!best) continue;
    u.bracket = 0;
    u.dodgeUntil = G.time + 30;
    if (!u.dodgeHome) u.dodgeHome = u.post ? { ...u.post } : { x: u.x, y: u.y, face: u.faceDir != null ? u.faceDir : u.heading };
    G.order([u], { t: 'move', x: best.x, y: best.y, mode: 'fast', face: u.heading, auto: true }, false);
    if (u.side === G.player && (G.dodgeMsgT || 0) < G.time) { G.msg(`${u.def.name} relocating out of artillery fire`, u.side); G.dodgeMsgT = G.time + 6; }
  }
};
G.fire = function (sh, s, tg, d, moving) {
  const w = s.w;
  sh.firedT = 3;
  const hit = Math.random() < G.hitChance(sh, w, tg, d, moving);
  G.fx({ k: 'flash', x: sh.x, y: sh.y, life: 0.12, big: w.ap >= 10 && !w.ms });
  if (w.ms) {
    G.projectiles.push({ kind: 'missile', x: sh.x, y: sh.y, sx: sh.x, sy: sh.y, tx: tg.x, ty: tg.y, tg, w, hit, side: sh.side, by: sh, speed: w.ms, dist: d, trail: [] });
  } else if (w.rad) {
    let ix = tg.x, iy = tg.y;
    if (!hit) { const sc = 12 + d * 0.05; ix += U.gauss(Math.random) * sc; iy += U.gauss(Math.random) * sc; }
    G.fx({ k: 'tracer', x1: sh.x, y1: sh.y, x2: ix, y2: iy, life: 0.2, side: sh.side, heavy: true });
    G.shooter = sh; G.areaDamage(ix, iy, w, sh.side, false, sh.x, sh.y); G.shooter = null;
    G.fx({ k: 'shell', x: ix, y: iy, r: w.rad, life: 4 + w.rad / 15, a0: Math.random() * 6.3 });
  } else {
    let ex = tg.x, ey = tg.y;
    if (!hit) { ex += (Math.random() - 0.5) * 30; ey += (Math.random() - 0.5) * 30; }
    G.fx({ k: 'tracer', x1: sh.x, y1: sh.y, x2: ex, y2: ey, life: 0.18, side: sh.side, heavy: w.ap >= 8 });
    // machine guns: a burst into men standing in the open sweeps the whole group (grazing fire), so it hits
    // much harder and pins them; against men in cover or under 150 m it is just another weapon
    let mult = 1;
    if (tg.isInf && G.isMG(w) && !T.cover(tg.x, tg.y)) mult = (w.mov === 0 || !moving && sh.isInf ? 2.6 : 2) * (d > 150 ? 1 : 0.8);
    if (hit) { G.shooter = sh; G.applyHit(tg, w, sh.x, sh.y, d, mult, false, sh.side); G.shooter = null; }
    else { tg.supp = Math.min(100, tg.supp + w.sup * 0.25 * (tg.isInf ? 1 : 0.5)); tg.lastHitT = 0; }
    if (hit && w.ap >= 8) G.fx({ k: 'boom', x: tg.x, y: tg.y, r: 5, life: 0.35 });
  }
  s.ammo--; s.salvo++;
  if (s.salvo < (w.sal || 1)) s.cool = w.si || 0.15;
  else { s.salvo = 0; s.cool = w.rt * (sh.supp > 70 ? 1.6 : sh.supp > 40 ? 1.25 : 1) * (0.9 + Math.random() * 0.2); }
};
G.fireShell = function (sh, s, x, y, d) {
  const w = s.w;
  // observed fire: with an enemy seen within 100 m of the aim point, each further round on the same spot is
  // adjusted onto it (to about half the unobserved spread); moving the aim point starts the adjustment again
  const seen = G.units.some(e => e.alive && e.side !== sh.side && e.visible && e.visible[sh.side] && U.dist(e.x, e.y, x, y) < 100);
  if (!s.adj || U.dist(s.adj.x, s.adj.y, x, y) > 80) s.adj = { x, y, n: 0 };
  if (seen) s.adj.n++;
  const adjF = Math.max(0.5, 1 - 0.12 * s.adj.n);
  const disp = w.disp * (0.35 + 0.65 * Math.min(1, d / 6000)) * adjF;
  const ix = x + U.gauss(Math.random) * disp * 0.35, iy = y + U.gauss(Math.random) * disp * 0.35;
  G.projectiles.push({ kind: 'shell', x0: sh.x, y0: sh.y, x: ix, y: iy, t: 0, tof: 2.5 + d / 350, w, side: sh.side, by: sh });
  G.radarDetect(sh);
  G.fx({ k: 'flash', x: sh.x, y: sh.y, life: 0.25, big: true });
};
// counter-battery radar: a stationary radar tracks enemy shells back to the gun that fired them.
// Each detection refines the fix; fixes go stale 2 minutes after the gun last fired.
G.located = { B: [], R: [] };
G.radarDetect = function (sh) {
  const foe = sh.side === 'B' ? 'R' : 'B';
  let radar = null, rd = Infinity;
  for (const r of G.units) {
    if (!r.alive || r.side !== foe || !r.def.radar || r.mountedIn || r.emcon || r.speedNow > 0.5) continue;
    const d = U.dist(r.x, r.y, sh.x, sh.y);
    if (d <= r.def.radar && d < rd) { rd = d; radar = r; }
  }
  // no radar: a gun someone can see firing is located all the same (spotted directly, so the fix is tight from the start)
  const seen = !radar && sh.visible && sh.visible[foe];
  if (!radar && !seen) return;
  const list = G.located[foe];
  let e = list.find(e => e.u === sh);
  if (!e) {
    e = { u: sh, n: 0, fired: new Map() }; list.push(e);
    if (foe === G.player) G.msg(radar ? `Radar: enemy artillery located ${(rd / 1000).toFixed(1)} km out` : 'Enemy artillery spotted firing', foe);
  }
  e.n++; e.t = G.time;
  e.err = radar ? (20 + rd * 0.006) / Math.sqrt(e.n) : 15; // radar: ~110 m at 15 km on the first shot, tightening with each one
  e.x = sh.x + U.gauss(Math.random) * e.err; e.y = sh.y + U.gauss(Math.random) * e.err;
};
G.kill = function (u, bySide) {
  if (!u.alive) return;
  u.alive = false; u.hp = 0;
  // a destroyed depot leaves its ruins: combat engineers can rebuild it (L.ORDERS.repair)
  if (u.def.depot) G.ruins.push({ side: u.side, x: u.x, y: u.y, heading: u.heading, rear: !!u.rear, rep: 0 });
  const cost = u.def.cost;
  if (bySide && bySide !== u.side) G.sides[bySide].killPts += cost;
  G.sides[u.side].lossPts += cost;
  if (Path.danger && !u.isHeli) Path.addDanger(u.side, u.x, u.y, cost / 50);
  // crew: half to all of a destroyed vehicle's crew are casualties
  const crewLost = !u.isInf && u.def.crew && G.phase === 'battle' ? Math.max(1, Math.round(u.def.crew * (0.5 + Math.random() * 0.5))) : 0;
  if (crewLost && !u.def.static) G.sides[u.side].crew += crewLost;
  const sh = G.shooter;
  if (sh && sh.side !== u.side && G.phase === 'battle') { sh.kills = sh.kills || { units: {}, rifles: 0 }; sh.kills.units[u.def.key] = (sh.kills.units[u.def.key] || 0) + 1; sh.kills.crew = (sh.kills.crew || 0) + crewLost; }
  // the after-action report: vehicles by type; infantry as rifles (one hit point = one man)
  if (G.phase === 'battle' && !u.def.static) {
    const S = G.sides[u.side];
    if (u.isInf) S.rifles += u.def.hp; else S.lost[u.def.key] = (S.lost[u.def.key] || 0) + 1;
  }
  G.wrecks.push({ x: u.x, y: u.y, h: u.heading, inf: u.isInf, side: u.side });
  if (G.wrecks.length > 400) G.wrecks.shift();
  G.fx({ k: 'boom', x: u.x, y: u.y, r: u.isInf ? 6 : 18, life: u.isInf ? 0.5 : 1.4 });
  if (u.passenger) {
    const p = u.passenger;
    u.passenger = null; p.mountedIn = null;
    p.x = u.x + (Math.random() - 0.5) * 16; p.y = u.y + (Math.random() - 0.5) * 16;
    p.hp *= 0.55; p.supp = Math.min(100, p.supp + 60); p.orders = []; p.lastHitT = 0;
    if (p.hp < 0.5) G.kill(p, bySide);
  }
  if (u.def.cat === 'TNK' || u.isHeli || u.def.cmd || u.def.cat === 'ART')
    G.msg((u.side === G.player ? 'Lost: ' : 'Destroyed: ') + u.def.name, u.side);
  if (typeof UI !== 'undefined') UI.deselect(u);
};

// ---------------- spotting ----------------
G.detRange = function (o, e) {
  let r = o.def.optics;
  if (e.airborne) r = Math.max(r, 2000) * 1.4 * (o.airborne ? 1.6 : 1); // pilots search the sky: another aircraft shows up ~5 km out
  r /= e.def.stealth;
  if (!e.airborne && T.cover(e.x, e.y)) r *= e.isInf ? 0.5 : 0.7;
  if (e.firedT > 0) r *= e.isInf ? 2 : 2.2;
  if (e.speedNow > 3) r *= 1.15;
  if (o.airborne && !e.airborne) r *= 1.1;
  return r;
};
G.updateVisibility = function (dt) {
  for (const S of ['B', 'R']) {
    const obs = G.units.filter(u => u.alive && !u.mountedIn && u.side === S);
    let maxOpt = 0; for (const o of obs) maxOpt = Math.max(maxOpt, o.def.optics);
    // observers bucketed into 400 m cells, each knowing its best optics, so far cells are skipped whole
    const CS = 400, cells = new Map();
    for (const o of obs) {
      const ci = Math.floor(o.x / CS), cj = Math.floor(o.y / CS), k = ci * 4096 + cj;
      let c = cells.get(k); if (!c) { c = { x: ci * CS + CS / 2, y: cj * CS + CS / 2, opt: 0, air: false, list: [] }; cells.set(k, c); }
      c.list.push(o); if (o.def.optics > c.opt) c.opt = o.def.optics; if (o.airborne) c.air = true;
    }
    const cellList = [...cells.values()];
    for (const e of G.units) {
      if (!e.alive || e.mountedIn || e.side === S) continue;
      // everything about the target that scales every observer's range (same factors as G.detRange)
      let f = 1 / e.def.stealth;
      if (!e.airborne && T.cover(e.x, e.y)) f *= e.isInf ? 0.5 : 0.7;
      if (e.firedT > 0) f *= e.isInf ? 2 : 2.2;
      if (e.speedNow > 3) f *= 1.15;
      const reach = (e.airborne ? Math.max(maxOpt, 2000) * 1.4 * 1.6 : maxOpt * 1.1) * f;
      let seen = false;
      const last = e.spotter && e.spotter[S];
      const test = o => {
        const dx = o.x - e.x, dy = o.y - e.y, d2 = dx * dx + dy * dy;
        if (d2 < 1600) return true;
        if (d2 > reach * reach) return false;
        let r = (e.airborne ? Math.max(o.def.optics, 2000) * 1.4 * (o.airborne ? 1.6 : 1) : o.def.optics) * f;
        if (o.airborne && !e.airborne) r *= 1.1;
        return d2 <= r * r && LOS.between(o, e);
      };
      if (last && last.alive && !last.mountedIn && test(last)) seen = true;
      else {
        // the observers in range, best placed first (distance against their optics), and at most 8 sight lines per pass
        const R2 = reach * reach, near = [];
        for (const c of cellList) {
          const cr = (e.airborne ? Math.max(c.opt, 2000) * 1.4 * (c.air ? 1.6 : 1) : c.opt * (c.air ? 1.1 : 1)) * f + 290;  // 290: half a cell's diagonal
          const cx = c.x - e.x, cy = c.y - e.y;
          if (cx * cx + cy * cy > cr * cr) continue;
          for (const o of c.list) { if (o === last) continue; const dx = o.x - e.x, dy = o.y - e.y, d2 = dx * dx + dy * dy; if (d2 <= R2) near.push([d2 / (o.def.optics * o.def.optics), o]); }
        }
        if (near.length > 1) near.sort((a, b) => a[0] - b[0]);
        for (let i = 0; i < near.length && i < 8; i++) { const o = near[i][1]; if (test(o)) { seen = true; (e.spotter = e.spotter || {})[S] = o; break; } }
      }
      // air-search radars of SAM batteries see aircraft far beyond eyes, where the radar has a line to them
      if (!seen && e.airborne) for (const r of G.samRadars ? G.samRadars(S) : []) {
        const dx = r.x - e.x, dy = r.y - e.y;
        if (dx * dx + dy * dy + (e.alt || 0) ** 2 <= r.def.airRadar * r.def.airRadar && LOS.between(r, e)) { seen = true; break; }
      }
      // ship and coastal search radars: aircraft and boats out to their range
      if (!seen && G.radarSees && G.radarSees(S, e)) seen = true;
      if (seen) { e.grace[S] = 0.6; e.lastSeen[S] = { x: e.x, y: e.y, t: G.time }; e.visible[S] = true; if (A.fixedAA(e)) (e.known = e.known || {})[S] = { x: e.x, y: e.y }; }
      else { e.grace[S] -= dt; e.visible[S] = e.grace[S] > 0; }
    }
  }
};

// ---------------- zones, economy, supply ----------------
// a side with no command unit left alive and none left to call up: its infantry take zones instead, so the battle can still be won
G.cmdOut = { B: false, R: false };
G.checkCmdOut = function () {
  for (const s of ['B', 'R']) {
    const out = !G.units.some(u => u.alive && u.side === s && u.def.cmd) && !(G.roster && G.roster[s] && [...G.roster[s].keys()].some(k => DEFS[k].cmd && G.avail(s, k) > 0));
    if (out && !G.cmdOut[s] && G.phase === 'battle') G.msg(`${s === 'B' ? 'BLUFOR' : 'REDFOR'} has no command units left: its infantry take zones now`, s);
    G.cmdOut[s] = out;
  }
};
G.updateZones = function () {
  if (G.phase === 'battle') G.checkCmdOut();
  for (const z of T.zones) {
    if (z.wet == null) z.wet = T.wetAt(z.x, z.y);
    // a zone on the shore, with open water inside its circle: boats can take it too
    if (z.shore == null) { z.shore = false; for (let a = 0; a < 16 && !z.shore; a++) for (const f of [0.4, 0.7]) { const x = z.x + Math.cos(a / 16 * Math.PI * 2) * z.r * f, y = z.y + Math.sin(a / 16 * Math.PI * 2) * z.r * f; if (T.wetAt(x, y) && T.wetAt(x + 15, y) && T.wetAt(x - 15, y) && T.wetAt(x, y + 15) && T.wetAt(x, y - 15) && !T.riverAt(x, y)) { z.shore = true; break; } } }
    let b = false, r = false;
    for (const u of G.units) {
      if (!u.alive || u.mountedIn || !(u.def.cmd || ((z.wet || z.shore) && u.def.type === 'boat' && !u.def.supply) || (G.cmdOut[u.side] && u.isInf))) continue;
      if (U.dist(u.x, u.y, z.x, z.y) <= z.r) { if (u.side === 'B') b = true; else r = true; }
    }
    z.contested = b && r;
    const nw = b && !r ? 'B' : r && !b ? 'R' : z.owner;
    if (nw !== z.owner) { z.owner = nw; G.msg(`Zone ${z.name} (${z.label}) taken by ${nw === 'B' ? 'BLUFOR' : 'REDFOR'}`, nw); }
  }
};
G.economy = function () {
  for (const s of ['B', 'R']) {
    let v = 0;
    for (const z of T.zones) if (z.owner === s) v += z.val;
    const inc = (4 + v) * (G.incMul != null ? G.incMul : 1) * (s !== G.player ? (G.aiMul || 1) : 1);
    G.sides[s].pts += inc; G.sides[s].income = inc; G.sides[s].score += v;
  }
};
G.HELI_RELOAD = 75;
// supply used per round reloaded, by what the round is: small-arms ammunition is cheap; tank and autocannon rounds by
// their weight (penetration and explosive); missiles a fixed amount; artillery shells by their size
G.roundCost = function (w) {
  if (w.ms) return 6;
  if (w.ind) return 2 + (w.he || 0) * 1.5;
  if (w.k === 'SA') return 0.08;
  if ((w.am || 0) >= 150) return 0.12; // machine guns and other belt-fed weapons: bullets, not shells
  if (w.k === 'AA') return 0.5 + (w.he || 0) * 0.5;
  return 0.4 + (w.ap || 0) * 0.2 + (w.he || 0) * 1.2;
};
G.supplyTick = function () {
  for (const su of G.units) {
    if (!su.alive || su.mountedIn || su.supply <= 0) continue;
    let budget = Math.min(su.supply, su.def.depot ? L.DEPOT_RATE : 15), spent = 0;
    for (const u of G.units) {
      if (u === su || !u.alive || u.mountedIn || u.side !== su.side || u.isHeli && (u.alt > 1 || su.noHeli)) continue;
      if (U.dist(su.x, su.y, u.x, u.y) > 200) continue;
      // helicopters must be on the ground (see Unit.update); a full reload takes HELI_RELOAD seconds
      for (const ws of u.weapons) {
        const miss = ws.max - ws.ammo;
        if (miss <= 0) continue;
        const per = G.roundCost(ws.w);
        let n = Math.min(miss, Math.floor(budget / per));
        // helicopters and artillery reload at a fixed pace, however much supply is at hand
        const rate = u.isHeli ? ws.max / G.HELI_RELOAD : ws.w.rl ? 1 / ws.w.rl : 0;
        if (rate) { ws.rf = Math.min((ws.rf || 0) + rate, Math.max(1, rate * 2)); n = Math.min(n, Math.floor(ws.rf)); ws.rf -= Math.max(0, n); }
        if (n > 0) { ws.ammo += n; budget -= n * per; spent += n * per; }
      }
      if (!u.isInf && u.hp < u.def.hp && budget >= 3) { u.hp = Math.min(u.def.hp, u.hp + 0.1); budget -= 3; spent += 3; }
      if (u.passenger) for (const ws of u.passenger.weapons) { const m = ws.max - ws.ammo, pc = G.roundCost(ws.w); if (m > 0 && budget > pc) { const n = Math.min(m, Math.floor(budget / pc)); ws.ammo += n; budget -= n * pc; spent += n * pc; } }
      if (budget <= 0.5) break;
    }
    su.supply = Math.max(0, su.supply - spent);
  }
};

// ---------------- main step ----------------
G.step = function (dt) {
  G.pathMs = 0;
  G.time += dt;
  for (let i = 0; i < G.units.length; i++) { const u = G.units[i]; if (u.alive) u.update(dt); }
  L.tick(dt);
  // separation
  // separation: bucket units into 22 m cells and only compare neighbours
  const arr = G.units.filter(u => u.alive && !u.mountedIn), grid = new Map(), CELL = 22;
  for (let i = 0; i < arr.length; i++) {
    const a = arr[i]; a._si = i;
    const k = Math.floor(a.x / CELL) * 8192 + Math.floor(a.y / CELL);
    const c = grid.get(k); if (c) c.push(a); else grid.set(k, [a]);
  }
  for (let i = 0; i < arr.length; i++) {
    const a = arr[i], cx = Math.floor(a.x / CELL), cy = Math.floor(a.y / CELL);
    for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) {
    const cell = grid.get(gx * 8192 + gy);
    if (!cell) continue;
    for (const b of cell) {
      if (b._si <= i || a.isHeli !== b.isHeli || a.def.plane || b.def.plane) continue;
      const dx = b.x - a.x; if (dx > 22 || dx < -22) continue;
      const dy = b.y - a.y; if (dy > 22 || dy < -22) continue;
      const minD = a.isHeli ? 20 : (a.isInf && b.isInf) ? 5 : (a.isInf || b.isInf) ? 7 : 11;
      const d = Math.hypot(dx, dy);
      if (d < minD && d > 0.01) {
        const p = (minD - d) / 2 / d * Math.min(1, dt * 8);
        // don't shove anyone into water it can't cross
        if (G.canStand(a, a.x - dx * p, a.y - dy * p)) { a.x -= dx * p; a.y -= dy * p; }
        if (G.canStand(b, b.x + dx * p, b.y + dy * p)) { b.x += dx * p; b.y += dy * p; }
      }
    }
    }
  }
  // projectiles
  for (const p of G.projectiles) {
    if (p.kind === 'missile') {
      const tg = p.tg;
      if (tg.alive && !tg.mountedIn) { p.tx = tg.x; p.ty = tg.y; }
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), st = p.speed * dt;
      p.trail.push([p.x, p.y]); if (p.trail.length > 10) p.trail.shift();
      if (d <= st) {
        p.dead = true;
        if (p.hit && tg.alive && !tg.mountedIn) { G.shooter = p.by; G.applyHit(tg, p.w, p.sx, p.sy, p.dist, 1, false, p.side); G.shooter = null; G.fx({ k: 'boom', x: p.tx, y: p.ty, r: 7, life: 0.5 }); }
        else { const mx = p.tx + (Math.random() - 0.5) * 40, my = p.ty + (Math.random() - 0.5) * 40; G.fx({ k: 'boom', x: mx, y: my, r: 5, life: 0.4 }); if (tg.alive) { tg.supp = Math.min(100, tg.supp + p.w.sup * 0.3); tg.lastHitT = 0; } }
      } else { p.x += dx / d * st; p.y += dy / d * st; }
    } else if (p.kind === 'shell') {
      p.t += dt;
      if (p.t >= p.tof) {
        p.dead = true;
        if (p.w.k === 'SMOKE') G.smokes.push({ x: p.x, y: p.y, r: 10, max: 70, t: 0, life: 150 }); // a screen lasts about two and a half minutes
        else if (p.w.sub) { // cluster rocket: its bomblets burst all over a wide patch
          G.shooter = p.by;
          for (let k = 0; k < p.w.sub; k++) {
            const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * p.w.subR, bx = p.x + Math.cos(a) * r, by = p.y + Math.sin(a) * r;
            G.areaDamage(bx, by, p.w.subW, p.side, true);
            G.fx({ k: 'shell', x: bx, y: by, r: p.w.subW.rad, life: 2.5, a0: Math.random() * 6.3 });
          }
          G.shooter = null; G.dodge(p.x, p.y, { rad: p.w.subR / 1.5 });
        }
        else { G.shooter = p.by; G.areaDamage(p.x, p.y, p.w, p.side, true); G.shooter = null; G.dodge(p.x, p.y, p.w); G.fx({ k: 'shell', x: p.x, y: p.y, r: p.w.rad, life: 4 + p.w.rad / 15, a0: Math.random() * 6.3 }); }
      }
    }
  }
  G.projectiles = G.projectiles.filter(p => !p.dead);
  for (const e of G.effects) e.t += dt;
  G.effects = G.effects.filter(e => e.t < e.life);
  for (const s of G.smokes) { s.t += dt; s.r = Math.min(s.max, s.r + 30 * dt); }
  G.smokes = G.smokes.filter(s => s.t < s.life);

  G.visT -= dt; if (G.visT <= 0) { G.visT = 0.25; G.updateVisibility(0.25); }
  G.zoneT -= dt; if (G.zoneT <= 0) { G.zoneT = 0.5; G.updateZones(); }
  G.secT -= dt;
  if (G.secT <= 0) {
    G.secT = 1;
    G.economy(); G.supplyTick(); G.withdrawTick(); L.depotTick(); L.fieldTick(); L.sabotageTick(); L.fleetTick(); if (Path.danger) Path.decayDanger(1);
    G.units = G.units.filter(u => u.alive);
    G.checkEnd();
  }
  AI.run(dt);
};
G.OCC_N = 5; G.OCC_T = 600;
G.mode = 'score'; G.WIPE = 60; G.HOLD = 180; G.holdSide = null; G.holdT = 0;
// runs once per second
G.checkEnd = function () {
  if (G.winner) return;
  const b = G.sides.B.score, r = G.sides.R.score;
  if (G.mode === 'annihilation') {
    // wipe-out: a side with no unit left on the field (depots, airfields and other buildings don't count) for G.WIPE seconds loses
    const end = w => { G.winner = w; G.phase = 'over'; UI.showEnd(); };
    const alive = s => G.units.some(u => u.alive && u.side === s && !u.def.static && !u.def.depot && !u.def.airfield);
    G.wipeT = G.wipeT || { B: 0, R: 0 };
    for (const s of ['B', 'R']) {
      if (alive(s)) { G.wipeT[s] = 0; continue; }
      if (G.wipeT[s] === 0) G.msg(`${s === 'B' ? 'BLUFOR' : 'REDFOR'} has nothing left on the field — ${G.WIPE} s to bring on reinforcements`, s);
      G.wipeT[s]++;
    }
    // or a complete victory short of wiping them out: ALL of holding every zone, every enemy depot on the map destroyed, and 5 or
    // more of our units inside the enemy's deployment zone for 10 minutes running
    G.occT = G.occT || { B: 0, R: 0 };
    for (const s of ['B', 'R']) {
      const e = s === 'B' ? 'R' : 'B', z = G.deployZone(e);
      const inZone = G.units.filter(u => u.alive && !u.mountedIn && u.side === s && !u.def.static && !u.isHeli && u.x >= z.x0 && u.x <= z.x1 && u.y >= z.y0 && u.y <= z.y1).length;
      const zones = T.zones.length > 0 && T.zones.every(q => q.owner === s && !q.contested), depots = !L.depots(e).some(d => !G.ext || A.onMap(d.x, d.y)); // depots on the map (rear depots off it are out of reach of ground troops)
      G.occ = G.occ || {}; G.occ[s] = { inZone, zones, depots };
      if (inZone >= G.OCC_N && zones && depots) {
        if (G.occT[s] === 0) G.msg(`${s === 'B' ? 'BLUFOR' : 'REDFOR'} holds every zone, has destroyed every depot and has ${G.OCC_N}+ units in the enemy deployment zone: ${G.OCC_T / 60} minutes to victory`, s);
        G.occT[s]++;
        if (G.occT[s] >= G.OCC_T) { end(s); return; }
      } else G.occT[s] = 0;
    }
    const dead = ['B', 'R'].filter(s => G.wipeT[s] >= G.WIPE);
    if (dead.length) { end(dead.length === 2 ? 'draw' : dead[0] === 'B' ? 'R' : 'B'); return; }
    if (G.time >= G.TIME_LIMIT) { const kb = G.sides.B.killPts, kr = G.sides.R.killPts; end(kb === kr ? 'draw' : kb > kr ? 'B' : 'R'); }
    return;
  }
  if (G.mode === 'conquest') {
    // capture all: hold every zone (none contested) for G.HOLD seconds; at the time limit, most zones wins
    const end = w => { G.winner = w; G.phase = 'over'; UI.showEnd(); };
    const all = ['B', 'R'].find(s => T.zones.every(z => z.owner === s && !z.contested));
    const name = s => s === 'B' ? 'BLUFOR' : 'REDFOR';
    if (all) {
      if (G.holdSide !== all) { G.holdSide = all; G.holdT = 0; G.msg(`${name(all)} holds every zone — ${G.HOLD / 60} min to victory`, all); }
      if (++G.holdT >= G.HOLD) { end(all); return; }
    } else if (G.holdSide) { G.msg(`${name(G.holdSide)} lost full control`, G.holdSide === 'B' ? 'R' : 'B'); G.holdSide = null; G.holdT = 0; }
    if (G.time >= G.TIME_LIMIT) {
      const zb = T.zones.filter(z => z.owner === 'B').length, zr = T.zones.filter(z => z.owner === 'R').length;
      end(zb !== zr ? (zb > zr ? 'B' : 'R') : b === r ? 'draw' : b > r ? 'B' : 'R');
    }
    return;
  }
  if (b >= G.VICTORY || r >= G.VICTORY || G.time >= G.TIME_LIMIT) {
    G.winner = b === r ? 'draw' : b > r ? 'B' : 'R';
    G.phase = 'over';
    UI.showEnd();
  }
};
G.startBattle = function () {
  LOS.cache.clear();
  if (G.phase !== 'deploy') return;
  if (!G.spectate && !G.units.some(u => u.side === G.player && u.def.cmd)) G.msg('Tip: you have no command unit — you will not be able to capture zones.');
  AI.deployAll();
  for (const s of ['B', 'R']) G.autoFree(s);
  G.phase = 'battle';
  G.updateVisibility(1);
  G.msg('Battle started. Capture zones with command units.');
};
