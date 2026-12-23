'use strict';
// ---------- logistics: ammo state, supply depots, auto-resupply, truck supply runs ----------
const L = {
  LOW: 0.3,          // a unit counts as low when its average ammo is under 30% (or a main weapon under 25%)
  DEPOT_SETUP: 8,    // seconds a depot truck needs to set up
  DEPOT_REGEN: 8,    // supply per second a depot receives from the rear
  DEPOT_RATE: 60,    // supply per second a depot can hand out
  TRUCK_REFILL: 40,  // supply per second a depot loads onto each truck
  CLIENT_AMMO: 0.7,  // trucks serve units below this ammo level
  STILL_T: 20,       // seconds without moving before a unit counts as stationary
  t: 0,
};

L.ammoFrac = function (u) {
  let a = 0, n = 0;
  for (const s of u.weapons) { if (s.max > 0) { a += s.ammo / s.max; n++; } }
  return n ? a / n : 1;
};
L.lowAmmo = u => L.ammoFrac(u) < L.LOW ||
  u.weapons.some((s, i) => s.max > 0 && s.ammo / s.max < 0.25 && (i === 0 || s.w.ind || s.w.ms || s.w.ap >= 8));
// badly damaged vehicles (a third of their strength or less) go back too: the depot patches them up while they rearm.
// Infantry can't be made whole there, so they stay
L.HURT = 0.33;
L.hurt = u => !u.isInf && u.hp < u.def.hp * L.HURT;
L.needsSup = u => L.lowAmmo(u) || L.hurt(u);
L.isTruck = u => u.def.supply > 0 && !u.def.depot;
L.depots = side => G.units.filter(u => u.alive && u.side === side && u.def.depot);
// rear depots (the two free ones) are fed from off the map and never run dry; forward depots (set up by depot
// trucks) only have what trucks bring them from the rear
L.rears = side => L.depots(side).filter(d => d.rear);
L.nearestRear = function (u, minSupply) {
  let best = null, bd = Infinity;
  for (const d of L.rears(u.side)) { if (d.supply < (minSupply || 1)) continue; const dd = U.dist(u.x, u.y, d.x, d.y); if (dd < bd) { bd = dd; best = d; } }
  return best;
};
// who can rebuild a ruined depot: combat engineers; a side whose orbats have none uses ordinary infantry, at half speed
L.hasEng = side => { L._eng = L._eng || {}; if (L._eng[side] == null) L._eng[side] = (G.rosterDefs ? G.rosterDefs(side) : []).some(d => d.eng); return L._eng[side]; };
L.canRepair = u => !!u && (u.def.eng || (!L.hasEng(u.side) && u.isInf && !u.def.supply && !u.def.cmd && u.def.speed > 0));
L.repairRate = u => u.def.eng ? 1 : 0.5;
L.FWD_WANT = 0.7;   // trucks top up a forward depot that has less than this share of its stock
L.REPAIR_T = 60;    // seconds for one engineer unit to rebuild a depot (two or three together are quicker)
// air defence also draws ammunition from its own side's airfields, which keep their own stocks for it (see L.fieldTick)
L.FIELD_R = 400;
L.fieldServes = (f, u) => f.def.airfield && u.def.cat === 'AA';
L.nearestDepot = function (u, minSupply) {
  let best = null, bd = Infinity;
  const src = u.def.cat === 'AA' ? L.depots(u.side).concat(G.units.filter(f => f.alive && f.side === u.side && f.def.airfield)) : L.depots(u.side);
  for (const d of src) {
    if (d.def.airfield) { const dd = U.dist(u.x, u.y, d.x, d.y); if (dd < bd) { bd = dd; best = d; } continue; }
    if (d.supply < (minSupply || 1) || (u.isHeli && d.noHeli)) continue;
    const dd = U.dist(u.x, u.y, d.x, d.y);
    if (dd < bd) { bd = dd; best = d; }
  }
  return best;
};

// ---- the sea side of supply ----
// a depot is coastal for a boat when open water the boat can reach lies within ~180 m of it; the spot is
// remembered per depot and per stretch of water
L.coastSpot = function (u, d) {
  const CP = Path.comps && Path.comps.boat, NC = Path.NC, NGX = Path.NGX;
  const comp = CP ? CP[U.clamp((u.y / NC) | 0, 0, Path.NGY - 1) * NGX + U.clamp((u.x / NC) | 0, 0, NGX - 1)] : 0;
  d.coast = d.coast || {};
  if (d.coast[comp] === undefined) {
    const p = AI.waterNear(u, d.x, d.y, 0);
    d.coast[comp] = p && U.dist(p.x, p.y, d.x, d.y) <= 180 ? p : null;
  }
  return d.coast[comp];
};
L.nearestCoastDepot = function (u, minSupply) {
  let best = null, bd = Infinity;
  for (const d of L.depots(u.side)) {
    if (d.supply < (minSupply || 1)) continue;
    const p = L.coastSpot(u, d); if (!p) continue;
    const dd = U.dist(u.x, u.y, p.x, p.y);
    if (dd < bd) { bd = dd; best = { depot: d, x: p.x, y: p.y }; }
  }
  return best;
};
L.isBoat = u => u.def.type === 'boat';

// ---- depots ----
L.establish = function (units) {
  for (const u of units) {
    if (!u.alive || !u.def.depotKit || u.mountedIn) continue;
    if (G.phase === 'deploy') { L.convert(u); continue; }
    u.orders = [{ t: 'depot', t0: 0 }]; u.path = null;
    if (u.side === G.player) G.msg(`${u.def.name}: setting up depot (${L.DEPOT_SETUP} s)`);
  }
};
L.convert = function (u) {
  const d = G.spawn('b_depot', u.side, u.x, u.y); // depots are shared by every nation
  d.supply = Math.min(d.def.supply, d.def.supply * 0.5 + u.supply);
  d.heading = u.heading;
  u.alive = false; // packed up into the depot, not destroyed
  if (typeof UI !== 'undefined' && UI.sel.includes(u)) { UI.deselect(u); UI.sel.push(d); }
  if (u.side === G.player) G.msg('Supply depot established');
};

// ---- order types handled here; everything else goes to the normal order code ----
L.ORDERS = {
  depot(u, o, dt) {
    o.t0 += dt;
    if (o.t0 >= L.DEPOT_SETUP) L.convert(u);
  },
  // drive to a depot, rearm and repair, then return to where the unit was
  resupply(u, o, dt) {
    if (!o.depot.alive) {
      if (L.isBoat(u)) { const c = L.boatSource(u); if (!c) { u.nextOrder(); return; } o.depot = c.depot; o.wx = c.x; o.wy = c.y; }
      else { const nd = L.nearestDepot(u, 20); if (!nd) { u.nextOrder(); return; } o.depot = nd; }
    }
    const d = o.depot, dsup = d.def.airfield ? 100 : d.supply;
    const gx = o.wx != null ? o.wx : d.x, gy = o.wy != null ? o.wy : d.y;  // boats wait on the water by the depot
    const near = d.def.airfield ? L.FIELD_R * 0.6 : 110;
    if (U.dist(u.x, u.y, gx, gy) > (o.wx != null ? 40 : near) && U.dist(u.x, u.y, d.x, d.y) > near) { u.goTo(gx, gy, 'fast', dt, false); return; }
    o.wait = (o.wait || 0) + dt;
    const full = L.ammoFrac(u) > 0.98 && (u.isInf || u.hp >= u.def.hp - 0.05);
    if (full || dsup < 5 || o.wait > (u.isHeli ? G.HELI_RELOAD + 60 : 90)) {
      u.orders = o.rest && o.rest.length ? o.rest : [{ t: 'move', x: o.rx, y: o.ry, mode: 'fast', face: o.face, area: o.area || null }];
      u.path = null;
      if (u.side === G.player && full) G.msg(`${u.def.name} resupplied, returning to the line`);
    }
  },
  // supply truck run: go to a client and wait while it rearms, or go to the depot and refill
  // engineers rebuild a destroyed depot: stand among the ruins for L.REPAIR_T seconds (shared by up to three units)
  repair(u, o, dt) {
    const r = o.ruin;
    if (!G.ruins.includes(r)) { u.nextOrder(); return; }
    if (U.dist(u.x, u.y, r.x, r.y) > 30) { u.goTo(r.x, r.y, 'normal', dt, false); return; }
    const crew = G.units.filter(e => e.alive && e.side === u.side && e.orders[0] && e.orders[0].t === 'repair' && e.orders[0].ruin === r && U.dist(e.x, e.y, r.x, r.y) <= 30);
    const n = Math.min(3, crew.length), rate = crew.slice(0, 3).reduce((a, e) => a + L.repairRate(e), 0) / Math.max(1, crew.slice(0, 3).length);
    r.rep += dt / n * Math.min(n, 1 + (n - 1) * 0.6) * rate;
    if (r.rep < L.REPAIR_T) return;
    G.ruins.splice(G.ruins.indexOf(r), 1);
    const d = G.spawn('b_depot', r.side, r.x, r.y); d.heading = r.heading; d.rear = r.rear; d.supply = r.rear ? d.def.supply : 0;
    if (r.side === G.player) G.msg(`${u.def.name} rebuilt the ${r.rear ? 'rear' : 'forward'} depot` + (r.rear ? '' : ': it is empty until trucks bring supply'), r.side);
    u.nextOrder();
  },
  // a carrier with engineers aboard drives them to the ruins and drops them off to start work
  engDrop(u, o, dt) {
    const r = o.ruin, p = u.passenger;
    if (!G.ruins.includes(r) || !p) { u.nextOrder(); return; }
    if (U.dist(u.x, u.y, r.x, r.y) > 60) { u.goTo(r.x, r.y, 'fast', dt, false); return; }
    u.nextOrder();
    const e = G.unload(u); if (e) e.orders = [{ t: 'repair', ruin: r }];
  },
  logi(u, o, dt) {
    const tg = o.target;
    if (!tg || !tg.alive || tg.mountedIn) { u.nextOrder(); return; }
    const near = o.refill ? 110 : 120;
    if (o.wx != null) { if (U.dist(u.x, u.y, o.wx, o.wy) > 40 && U.dist(u.x, u.y, tg.x, tg.y) > near) { u.goTo(o.wx, o.wy, 'fast', dt, false); return; } }
    else if (U.dist(u.x, u.y, tg.x, tg.y) > near) { u.goTo(tg.x, tg.y, 'fast', dt, !o.refill); return; }
    o.wait = (o.wait || 0) + dt;
    if (o.deliver) { if (u.supply < 5 || tg.supply >= tg.def.supply * 0.98 || o.wait > 150) u.nextOrder(); }
    else if (o.refill) { if (u.supply >= u.def.supply * 0.98 || tg.supply < 5 || (tg.def.depot && !tg.rear && L.rears(u.side).length && tg.supply <= tg.def.supply * L.FWD_FLOOR + 1) || o.wait > 120) u.nextOrder(); }
    else if (L.ammoFrac(tg) > 0.95 || u.supply < 5 || o.wait > 60) u.nextOrder();
  },
};
{
  const baseDoOrders = Unit.prototype.doOrders;
  Unit.prototype.doOrders = function (dt) {
    const o = this.orders[0];
    if (!o || !L.ORDERS[o.t]) return baseDoOrders.call(this, dt);
    this.forced = null; this.fireMission = null;
    L.ORDERS[o.t](this, o, dt);
  };
}

// ---- artillery auto-fire: idle guns shell the best visible target in range ----
L.artyTarget = function (u) {
  let range = 0, minR = 1e9;
  for (const s of u.weapons) if (s.w.ind && s.w.k !== 'SMOKE' && s.ammo > 0) { range = Math.max(range, s.w.rg); minR = Math.min(minR, s.w.mn || 0); }
  if (!range) return null;
  const foes = G.units.filter(f => f.alive && !f.mountedIn && f.side !== u.side && !f.airborne && f.visible[u.side]);
  let best = null, bs = 0;
  for (const f of foes) {
    const d = U.dist(u.x, u.y, f.x, f.y);
    if (d > range || d < Math.max(minR, 300)) continue;
    // don't shell targets that are close to our own troops
    if (G.units.some(o => o.alive && o.side === u.side && !o.mountedIn && U.dist(o.x, o.y, f.x, f.y) < 150)) continue;
    let sc = 1 + (f.speedNow < 1 ? 1 : 0) + (f.isInf ? 0.5 : 0) + (f.def.cat === 'ART' ? 1.5 : 0) + (f.def.cat === 'AA' ? 0.8 : 0);
    for (const g of foes) if (g !== f && U.dist(g.x, g.y, f.x, f.y) < 150) sc += 1;
    if (sc > bs) { bs = sc; best = f; }
  }
  return best;
};

// ---- counter-battery: the freshest radar fix in range that this gun hasn't answered yet ----
L.isArty = u => u.weapons.some(s => s.w.ind && s.w.k !== 'SMOKE');
L.cbTarget = function (u) {
  let best = null, bt = -Infinity;
  for (const e of G.located[u.side]) {
    if (!e.u.alive || G.time - e.t > 60 || (e.fired.get(u) || 0) >= e.n) continue;
    const d = U.dist(u.x, u.y, e.x, e.y);
    if (!u.weapons.some(s => s.w.ind && s.w.k !== 'SMOKE' && s.ammo > 0 && d <= s.w.rg && d >= (s.w.mn || 0))) continue;
    if (e.t > bt) { bt = e.t; best = e; }
  }
  return best;
};

// ---- automatic behaviour, run from G.step ----
L.tick = function (dt) {
  for (const s of ['B', 'R']) G.located[s] = G.located[s].filter(e => e.u.alive && G.time - e.t < 120);
  for (const u of G.units) {
    if (!u.alive || u.mountedIn) continue;
    u.stillT = u.speedNow < 0.3 ? (u.stillT || 0) + dt : 0;
  }
  L.t -= dt;
  if (L.t > 0) return;
  L.t = 0.5;
  const claimed = new Set();
  // units being served are spoken for (one truck each); depots take as many trucks as they have room for: inc is what
  // is already on its way to each (loads being delivered, and the full load of a truck filling up for it)
  claimed.inc = new Map();
  for (const u of G.units) {
    const o = u.alive && u.orders[0]; if (!o || o.t !== 'logi') continue;
    if (o.deliver) claimed.inc.set(o.target, (claimed.inc.get(o.target) || 0) + u.supply);
    else if (o.forDepot) claimed.inc.set(o.forDepot, (claimed.inc.get(o.forDepot) || 0) + u.def.supply);
    else if (!o.refill) claimed.add(o.target);
  }
  for (const u of G.units) {
    if (!u.alive || u.mountedIn || u.routed || u.def.static) continue;
    if (u.autoSup && !L.isTruck(u)) {
      const busy = u.orders[0] && u.orders[0].t === 'resupply';
      if (!busy && L.needsSup(u) && L.isBoat(u)) {
        // boats: a coastal depot's water spot, or a supply boat with something left
        const c = L.boatSource(u);
        if (c) {
          const post = u.post && U.dist(u.post.x, u.post.y, u.x, u.y) < 3000 ? u.post : { x: u.x, y: u.y, face: u.heading };
          u.orders = [{ t: 'resupply', depot: c.depot, wx: c.x, wy: c.y, rx: post.x, ry: post.y, face: post.face, rest: [] }]; u.path = null;
          if (u.side === G.player) G.msg(`${u.def.name} ${L.lowAmmo(u) ? 'low on ammo' : typeof FUEL !== 'undefined' && FUEL.low(u) ? 'low on fuel' : 'badly damaged'}, going to resupply`);
        }
      } else if (!busy && L.needsSup(u)) {
        const d = L.nearestDepot(u, 20);
        if (d) {
          // where to come back to: the rest of its own move orders (e.g. still driving to its line slot),
          // otherwise its post — the last spot it was ordered to — otherwise where it is now
          const rest = u.orders.filter(o => o.t === 'move' && !o.auto && !o.rout);
          const post = u.post && U.dist(u.post.x, u.post.y, u.x, u.y) < 1500 ? u.post : { x: u.x, y: u.y, face: u.faceDir != null ? u.faceDir : u.heading };
          u.orders = [{ t: 'resupply', depot: d, rx: post.x, ry: post.y, face: post.face, area: post.area || null, rest }]; u.path = null;
          if (u.side === G.player) G.msg(`${u.def.name} ${L.lowAmmo(u) ? 'low on ammo' : typeof FUEL !== 'undefined' && FUEL.low(u) ? 'low on fuel' : 'badly damaged'}, returning to ${d.def.airfield ? 'the airfield' : 'depot'}`);
        }
      }
    }
    if (u.isInf && !(u.orders[0] && u.orders[0].sabotage)) L.sabotageSeek(u);
    if (u.autoLog && L.isTruck(u) && !u.orders.length) (L.isBoat(u) ? L.planBoatRun : L.planRun)(u, claimed);
    // idle engineers go and rebuild a destroyed depot of their own within 400 m (the AI sends them from anywhere: AI.engineer)
    if (u.def.eng && !u.orders.length && u.side === G.player && G.phase === 'battle') { const r = L.nearestRuin(u, 400); if (r) L.repairOrder([u], r, false); }  // (infantry standing in for missing engineers only go when told)
    if (!u.orders.length && u.crossT != null) u.crossT = null; // stopped before crossing: preparation is lost
    // AI units re-plan when fresh losses show up on the route ahead
    if (u.side !== G.player && u.path && u.pathDV !== Path.dangerVer[u.side]) {
      u.pathDV = Path.dangerVer[u.side];
      if ((u.dangerRepathT || 0) < G.time && Path.dangerAhead(u) > 3) { u.path = null; u.repathT = 0; u.dangerRepathT = G.time + 12; }
    }
    // after dodging artillery: once it has been quiet for 25 s, go back to the line
    if (u.dodgeHome && !u.orders.length && G.time - (u.shelledT || 0) > 25) {
      const h = u.dodgeHome; u.dodgeHome = null;
      if (U.dist(u.x, u.y, h.x, h.y) > 25) {
        G.order([u], { t: 'move', x: h.x, y: h.y, mode: 'normal', face: h.face, auto: true, area: h.area || null }, false);
        if (u.side === G.player && (L.homeMsgT || 0) < G.time) { G.msg(`${u.def.name} returning to its position`, u.side); L.homeMsgT = G.time + 6; }
      }
    }
    if (u.isHeli) u.supNear = G.units.some(s => s.alive && s.side === u.side && s.supply > 0 && !s.isHeli && !s.mountedIn && !s.noHeli && U.dist(s.x, s.y, u.x, u.y) < 200);
    // counter-battery fire comes first: it interrupts any other fire mission (a player's one resumes afterwards)
    const cb = u.side === G.player ? u.cbFire : L.isArty(u);
    if (cb && u.stance !== 2 && G.phase === 'battle' && (!u.orders.length || (u.orders[0].t === 'fire' && !u.orders[0].cb))) {
      const e = L.cbTarget(u);
      if (e) {
        e.fired.set(u, e.n);
        if (u.orders[0] && u.orders[0].auto) u.orders.shift();
        u.orders.unshift({ t: 'fire', x: e.x, y: e.y, smoke: false, n: 3, cb: true, auto: true });
        if (u.side === G.player && (L.cbMsgT || 0) < G.time) { G.msg(`${u.def.name}: counter-battery fire`, u.side); L.cbMsgT = G.time + 8; }
      }
    }
    if (u.autoArty && !u.orders.length && u.stance !== 2 && G.phase === 'battle') {
      const t = L.artyTarget(u);
      if (t) G.order([u], { t: 'fire', x: t.x, y: t.y, smoke: false, n: 2, auto: true, tg: t }, false);
    }
  }
};
// send engineers to rebuild a ruin; those riding in a carrier are driven there first
L.repairOrder = function (units, ruin, queue) {
  for (const u of units) {
    if (!L.canRepair(u)) continue;
    if (u.mountedIn) G.order([u.mountedIn], { t: 'engDrop', ruin }, queue);
    else G.order([u], { t: 'repair', ruin }, queue);
  }
};
L.nearestRuin = function (u, maxD) {
  let best = null, bd = maxD || Infinity;
  for (const r of G.ruins) { if (r.side !== u.side) continue; const dd = U.dist(u.x, u.y, r.x, r.y); if (dd < bd) { bd = dd; best = r; } }
  return best;
};
// a supply truck's next job: refill at a rear depot when low; serve units short of ammo; carry supply up to a forward
// depot that is running low (one truck per depot); otherwise top up and wait by a rear depot
// where a truck running ammo to units fills up: the nearest depot with stock to spare, a forward depot too while it holds
// more than L.FWD_FLOOR of its capacity (nearer the fighting than driving all the way back to a rear depot)
L.FWD_FLOOR = L.FWD_WANT; // never below what would call for a delivery, or trucks would carry it straight back
L.nearestStock = function (u) {
  let best = null, bd = Infinity;
  for (const d of L.depots(u.side)) {
    if (G.ext && !A.onMap(d.x, d.y)) continue;
    if (d.rear ? d.supply < 20 : d.supply < d.def.supply * L.FWD_FLOOR + 50) continue;
    const dd = U.dist(u.x, u.y, d.x, d.y); if (dd < bd) { bd = dd; best = d; }
  }
  return best;
};
// how much more a forward depot can take: up to 95% of its capacity, less what is already on its way to it
L.depotRoom = (d, claimed) => d.rear ? 0 : d.def.supply * 0.95 - d.supply - ((claimed.inc && claimed.inc.get(d)) || 0);
// what a truck's supply runs are for (u.logMode, the player's toggle on each truck):
//   'depot' (the player's default): carries supply from the rear depots up to the forward depots, nothing else. It
//           only ever loads at a rear depot, so it can never take from a forward depot.
//   'units': runs ammo out to units (artillery, and anything that has sat still a while) short of it, loading at the
//            nearest depot with stock, forward depots included; it never unloads into a depot.
//   'both' (AI trucks): depots first, then units.
// With every rear depot gone, a depot truck falls back to unit runs from what the forward depots have left.
L.logMode = u => u.logMode || (u.side === G.player ? 'depot' : 'both');
L.planRun = function (u, claimed) {
  const rears = L.rears(u.side).length > 0;
  const mode = !rears ? 'units' : u.logMode || (u.side === G.player ? 'depot' : 'both');
  const depot = L.nearestRear(u, 20) || (rears ? null : L.nearestDepot(u, 20));
  const stock = mode === 'units' ? (L.nearestStock(u) || depot) : depot;
  if (mode === 'units') u.lastLoad = null;
  if (u.supply < u.def.supply * 0.25) {
    // low: fill up at a rear depot when a forward depot needs carrying to (that's what the load is for), else the nearest stock
    const needFwd = L.depots(u.side).some(d => L.depotRoom(d, claimed) > 0 && d.supply < d.def.supply * L.FWD_WANT);
    const src = mode === 'units' ? stock : needFwd || mode === 'depot' ? depot : stock;
    if (src) u.orders = [{ t: 'logi', target: src, refill: true }];
    return;
  }
  // first, forward depots: a truck with a good load carries it to the forward depot with the most room still to fill
  // (counting trucks already on their way there), any that is under 95%, so the depots are kept topped up before
  // units are served directly. A truck under half full fills up at a rear depot first, if a depot is running low (<70%)
  if (rears && mode !== 'units') {
    let fwd = null, bs = -Infinity;
    for (const d of L.depots(u.side)) {
      if (d.rear || d === u.lastLoad || (G.ext && !A.onMap(d.x, d.y))) continue;
      const room = L.depotRoom(d, claimed); if (room <= 0) continue;
      const sc = room / d.def.supply - U.dist(u.x, u.y, d.x, d.y) / 20000; // emptiest first, nearer breaks ties
      if (sc > bs) { bs = sc; fwd = d; }
    }
    if (fwd && u.supply > u.def.supply * 0.5) {
      claimed.inc.set(fwd, (claimed.inc.get(fwd) || 0) + u.supply);
      u.orders = [{ t: 'logi', target: fwd, deliver: true }]; return;
    }
    if (fwd && depot && fwd.supply < fwd.def.supply * L.FWD_WANT) {
      claimed.inc.set(fwd, (claimed.inc.get(fwd) || 0) + u.def.supply);
      u.orders = [{ t: 'logi', target: depot, refill: true, forDepot: fwd }]; return;
    }
  }
  // then clients: artillery, or anything that has been stationary for a while, that is short of ammo
  if (mode === 'depot') { // nothing to carry: fill up at the rear if under half, else wait by the nearest forward depot
    if (u.supply < u.def.supply * 0.5 && depot) { u.orders = [{ t: 'logi', target: depot, refill: true }]; return; }
    let w = null, wd = Infinity;
    for (const d of L.depots(u.side)) { if (d.rear || (G.ext && !A.onMap(d.x, d.y))) continue; const dd = U.dist(u.x, u.y, d.x, d.y); if (dd < wd) { wd = dd; w = d; } }
    w = w || depot;
    if (w && U.dist(u.x, u.y, w.x, w.y) > 250) u.orders = [{ t: 'move', x: w.x, y: w.y + 80, mode: 'fast' }];
    return;
  }
  let best = null, bd = Infinity;
  for (const c of G.units) {
    if (!c.alive || c.mountedIn || c.side !== u.side || c.def.supply || c.isHeli || c.def.move === 'boat' || claimed.has(c)) continue; // trucks can't reach boats
    if (G.ext && !A.onMap(c.x, c.y)) continue; // nor anything out in the rear areas, off the map (it's restocked from behind)
    if (c.def.cat !== 'ART' && (c.stillT || 0) < L.STILL_T) continue;
    if (L.ammoFrac(c) > L.CLIENT_AMMO) continue;
    const dd = U.dist(u.x, u.y, c.x, c.y);
    if (dd < bd) { bd = dd; best = c; }
  }
  if (best) { claimed.add(best); u.orders = [{ t: 'logi', target: best }]; return; }
  // nothing to do: a truck that is down to half fills up at the nearest stock; otherwise it waits where it is near a depot
  // (never driving all the way back with a near-full load just to top it off)
  if (!depot) return;
  if (u.supply < u.def.supply * 0.5 && stock) u.orders = [{ t: 'logi', target: stock, refill: true }];
  else if (U.dist(u.x, u.y, depot.x, depot.y) > 250) u.orders = [{ t: 'move', x: depot.x, y: depot.y + 80, mode: 'fast' }];
};

// where a boat gets ammo: the nearest coastal depot's water spot, or the nearest supply boat that has some
L.boatSource = function (u) {
  const c = L.nearestCoastDepot(u, 20);
  let best = c ? { depot: c.depot, x: c.x, y: c.y, d: U.dist(u.x, u.y, c.x, c.y) } : null;
  for (const s of G.units) {
    if (s === u || !s.alive || s.side !== u.side || !L.isBoat(s) || !(s.supply > 50)) continue;
    const dd = U.dist(u.x, u.y, s.x, s.y);
    if (!best || dd < best.d) best = { depot: s, x: null, y: null, d: dd };
  }
  return best;
};
// supply boat run: serve the nearest friendly boat short of ammo, else refill at a coastal depot, else keep
// station near the fleet (anything within 200 m of it on the shore is supplied too)
L.planBoatRun = function (u, claimed) {
  const coast = L.nearestCoastDepot(u, 20);
  if (u.supply < u.def.supply * 0.25) {
    if (coast) u.orders = [{ t: 'logi', target: coast.depot, refill: true, wx: coast.x, wy: coast.y }];
    else if (u.side === G.player && (u.noCoastMsgT || 0) < G.time) { u.noCoastMsgT = G.time + 60; G.msg(`${u.def.name} is low and has no coastal depot to refill at: set up a depot near the shore`, u.side); }
    if (coast || u.supply <= 0) return;
  }
  let best = null, bd = Infinity;
  for (const c of G.units) {
    if (!c.alive || c.mountedIn || c.side !== u.side || !L.isBoat(c) || c.def.supply || claimed.has(c)) continue;
    if (L.ammoFrac(c) > L.CLIENT_AMMO && c.hp >= c.def.hp - 0.05) continue;
    const dd = U.dist(u.x, u.y, c.x, c.y);
    if (dd < bd) { bd = dd; best = c; }
  }
  if (best) { claimed.add(best); u.orders = [{ t: 'logi', target: best }]; return; }
  if (coast && u.supply < u.def.supply * 0.98) { u.orders = [{ t: 'logi', target: coast.depot, refill: true, wx: coast.x, wy: coast.y }]; return; }
  // idle: wait a little behind the middle of the fleet (or by the coastal depot when there is no fleet)
  const fleet = G.units.filter(c => c.alive && c.side === u.side && L.isBoat(c) && !c.def.supply);
  if (!fleet.length) { if (coast && U.dist(u.x, u.y, coast.x, coast.y) > 150) u.orders = [{ t: 'move', x: coast.x, y: coast.y, mode: 'fast' }]; return; }
  let fx = 0, fy = 0; for (const c of fleet) { fx += c.x; fy += c.y; } fx /= fleet.length; fy /= fleet.length;
  const back = u.side === 'B' ? -400 : 400, p = AI.waterNear(u, fx + back, fy, u.id * 7);
  if (p && U.dist(u.x, u.y, p.x, p.y) > 300) u.orders = [{ t: 'move', x: p.x, y: p.y, mode: 'fast' }];
};

// ---- sabotage: enemy infantry in among a depot's crates wreck it in 120 s (faster with more of them, up to
// three units); the work is lost slowly when nobody is at it. Infantry without explosives are sent to do it
L.SAB_T = 120; L.SAB_R = 25;
L.sabotageTick = function () {
  for (const d of G.units) {
    if (!d.alive || !(d.def.depot || d.def.airfield)) continue;
    let n = 0, by = null;
    for (const u of G.units) {
      if (!u.alive || u.side === d.side || u.routed || !G.canSabotage(u)) continue;
      if (U.dist(u.x, u.y, d.x, d.y) <= L.SAB_R) { n++; by = u; }
    }
    if (n) {
      if (!d.sab && d.side === G.player) G.msg(`Enemy infantry are sabotaging your ${d.def.airfield ? 'airfield' : 'supply depot'}!`, d.side);
      d.sab = (d.sab || 0) + Math.min(3, n);
      if (d.sab >= L.SAB_T) { G.fx({ k: 'boom', x: d.x, y: d.y, r: 25, life: 1.2 }); G.kill(d, by.side); if (by.side === G.player) G.msg(`Enemy ${d.def.airfield ? 'airfield' : 'supply depot'} destroyed`, by.side); }
    } else if (d.sab) d.sab = Math.max(0, d.sab - 0.5);
  }
};
// infantry that can't hurt a depot any other way go after one they can see within 300 m, when they are idle or
// advancing and not busy shooting; afterwards an idle unit returns to where it was
L.sabotageSeek = function (u) {
  if (!G.canSabotage(u) || u.supp > 50 || G.phase !== 'battle') return;
  const o = u.orders[0], ai = u.side !== G.player;
  if (o && !(o.auto && o.t !== 'attack') && !(o.t === 'move' && (o.mode === 'attack' || (ai && !o.rout))) && o.t !== 'area') return;
  if (u.weapons.some(s => s.target)) return;
  let best = null, bd = 300;
  for (const d of G.units) {
    if (!d.alive || !(d.def.depot || d.def.airfield) || d.side === u.side || !d.visible[u.side]) continue;
    if (u.maxRangeVs(d) > 0) continue; // it has explosives or AT weapons: it shoots instead
    const dd = U.dist(u.x, u.y, d.x, d.y);
    if (dd < bd) { bd = dd; best = d; }
  }
  if (!best) return;
  const idle = !o || o.t === 'area' || o.auto;
  if (idle && !u.orders.some(x => x.chargeHome)) u.orders.unshift({ t: 'move', x: u.x, y: u.y, face: u.faceDir != null ? u.faceDir : u.heading, mode: 'normal', auto: true, chargeHome: true });
  u.orders.unshift({ t: 'attack', target: best, auto: true, sabotage: true }); u.path = null;
};

// ---- once per second: rear depots load trucks and are restocked from off the map; forward depots are unloaded into
// by trucks sent to them (a forward depot never loads trucks, or they would just carry its stock about) ----
L.depotTick = function () {
  const anyRear = { B: L.rears('B').length > 0, R: L.rears('R').length > 0 };
  for (const d of G.units) {
    if (!d.alive || !d.def.depot) continue;
    const loads = d.rear || !anyRear[d.side]; // with every rear depot gone, forward depots hand out what they have left
    for (const t of G.units) {
      if (!t.alive || t.side !== d.side || !L.isTruck(t) || t.mountedIn || L.isBoat(t)) continue;
      if (U.dist(d.x, d.y, t.x, t.y) > 200) continue;
      const o = t.orders[0];
      if (!d.rear && o && o.t === 'logi' && o.deliver && o.target === d) {
        const n = Math.min(L.TRUCK_REFILL, t.supply, d.def.supply - d.supply);
        if (n > 0) { t.supply -= n; d.supply += n; }
      } else if (loads && !(o && o.deliver)) {
        const n = Math.min(L.TRUCK_REFILL, t.def.supply - t.supply, d.supply);
        if (n > 0) { t.supply += n; d.supply -= n; t.lastLoad = null; }
      } else if (!d.rear && o && o.t === 'logi' && o.refill && o.target === d && !o.forDepot && t.logMode !== 'depot' && !(t.side === G.player && !t.logMode)) {
        // a forward depot fills a truck that came to it for a unit run, keeping its floor
        const n = Math.min(L.TRUCK_REFILL, t.def.supply - t.supply, d.supply - d.def.supply * L.FWD_FLOOR);
        if (n > 0) { t.supply += n; d.supply -= n; t.lastLoad = d; }
      }
    }
    if (d.rear) d.supply = Math.min(d.def.supply, d.supply + L.DEPOT_REGEN);
  }
};

// airfields rearm and patch up the air defence around them (within L.FIELD_R), from their own stocks
L.fieldTick = function () {
  for (const f of G.units) {
    if (!f.alive || !f.def.airfield) continue;
    for (const u of G.units) {
      if (!u.alive || u.mountedIn || u.side !== f.side || !L.fieldServes(f, u) || U.dist(f.x, f.y, u.x, u.y) > L.FIELD_R) continue;
      for (const ws of u.weapons) if (ws.ammo < ws.max) ws.ammo = Math.min(ws.max, ws.ammo + Math.max(1, Math.ceil(ws.max * 0.05)));
      if (u.hp < u.def.hp) u.hp = Math.min(u.def.hp, u.hp + 0.1);
    }
  }
};

// warships out in the rear water area restock from the fleet's own colliers and ammunition ships: a full load in L.FLEET_T seconds
L.FLEET_T = 240;
L.fleetTick = function () {
  for (const u of G.units) {
    if (!u.alive || !u.def.warship || A.onMap(u.x, u.y)) continue;
    for (const s of u.weapons) if (s.ammo < s.max) { s.acc = (s.acc || 0) + s.max / L.FLEET_T; const n = Math.floor(s.acc); if (n) { s.ammo = Math.min(s.max, s.ammo + n); s.acc -= n; } }
    if (u.hp < u.def.hp) u.hp = Math.min(u.def.hp, u.hp + u.def.hp / (L.FLEET_T * 3));
  }
};
