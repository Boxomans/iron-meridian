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
L.isTruck = u => u.def.supply > 0 && !u.def.depot;
L.depots = side => G.units.filter(u => u.alive && u.side === side && u.def.depot);
L.nearestDepot = function (u, minSupply) {
  let best = null, bd = Infinity;
  for (const d of L.depots(u.side)) {
    if (d.supply < (minSupply || 1) || (u.isHeli && d.noHeli)) continue;
    const dd = U.dist(u.x, u.y, d.x, d.y);
    if (dd < bd) { bd = dd; best = d; }
  }
  return best;
};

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
      const nd = L.nearestDepot(u, 20);
      if (!nd) { u.nextOrder(); return; }
      o.depot = nd;
    }
    const d = o.depot;
    if (U.dist(u.x, u.y, d.x, d.y) > 110) { u.goTo(d.x, d.y, 'fast', dt, false); return; }
    o.wait = (o.wait || 0) + dt;
    const full = L.ammoFrac(u) > 0.98 && (u.isInf || u.hp >= u.def.hp - 0.05);
    if (full || d.supply < 5 || o.wait > (u.isHeli ? G.HELI_RELOAD + 60 : 90)) {
      u.orders = o.rest && o.rest.length ? o.rest : [{ t: 'move', x: o.rx, y: o.ry, mode: 'fast', face: o.face, area: o.area || null }];
      u.path = null;
      if (u.side === G.player && full) G.msg(`${u.def.name} resupplied, returning to the line`);
    }
  },
  // supply truck run: go to a client and wait while it rearms, or go to the depot and refill
  logi(u, o, dt) {
    const tg = o.target;
    if (!tg || !tg.alive || tg.mountedIn) { u.nextOrder(); return; }
    const near = o.refill ? 110 : 120;
    if (U.dist(u.x, u.y, tg.x, tg.y) > near) { u.goTo(tg.x, tg.y, 'fast', dt, !o.refill); return; }
    o.wait = (o.wait || 0) + dt;
    if (o.refill) { if (u.supply >= u.def.supply * 0.98 || tg.supply < 5 || o.wait > 120) u.nextOrder(); }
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
  for (const u of G.units) { const o = u.alive && u.orders[0]; if (o && o.t === 'logi' && !o.refill) claimed.add(o.target); }
  for (const u of G.units) {
    if (!u.alive || u.mountedIn || u.routed || u.def.static) continue;
    if (u.autoSup && !L.isTruck(u)) {
      const busy = u.orders[0] && u.orders[0].t === 'resupply';
      if (!busy && L.lowAmmo(u)) {
        const d = L.nearestDepot(u, 20);
        if (d) {
          // where to come back to: the rest of its own move orders (e.g. still driving to its line slot),
          // otherwise its post — the last spot it was ordered to — otherwise where it is now
          const rest = u.orders.filter(o => o.t === 'move' && !o.auto && !o.rout);
          const post = u.post && U.dist(u.post.x, u.post.y, u.x, u.y) < 1500 ? u.post : { x: u.x, y: u.y, face: u.faceDir != null ? u.faceDir : u.heading };
          u.orders = [{ t: 'resupply', depot: d, rx: post.x, ry: post.y, face: post.face, area: post.area || null, rest }]; u.path = null;
          if (u.side === G.player) G.msg(`${u.def.name} low on ammo, returning to depot`);
        }
      }
    }
    if (u.autoLog && L.isTruck(u) && !u.orders.length) L.planRun(u, claimed);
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
      if (t) G.order([u], { t: 'fire', x: t.x, y: t.y, smoke: false, n: 2, auto: true }, false);
    }
  }
};
L.planRun = function (u, claimed) {
  const depot = L.nearestDepot(u, 20);
  if (u.supply < u.def.supply * 0.25) { if (depot) u.orders = [{ t: 'logi', target: depot, refill: true }]; return; }
  // clients: artillery, or anything that has been stationary for a while, that is short of ammo
  let best = null, bd = Infinity;
  for (const c of G.units) {
    if (!c.alive || c.mountedIn || c.side !== u.side || c.def.supply || c.isHeli || c.def.move === 'boat' || claimed.has(c)) continue; // trucks can't reach boats
    if (c.def.cat !== 'ART' && (c.stillT || 0) < L.STILL_T) continue;
    if (L.ammoFrac(c) > L.CLIENT_AMMO) continue;
    const dd = U.dist(u.x, u.y, c.x, c.y);
    if (dd < bd) { bd = dd; best = c; }
  }
  if (best) { claimed.add(best); u.orders = [{ t: 'logi', target: best }]; return; }
  // nothing to do: top up at the depot and wait beside it
  if (!depot) return;
  if (u.supply < u.def.supply * 0.98) u.orders = [{ t: 'logi', target: depot, refill: true }];
  else if (U.dist(u.x, u.y, depot.x, depot.y) > 250) u.orders = [{ t: 'move', x: depot.x, y: depot.y + 80, mode: 'fast' }];
};

// ---- once per second, from G.supplyTick: depots refill trucks and receive supply from the rear ----
L.depotTick = function () {
  for (const d of G.units) {
    if (!d.alive || !d.def.depot) continue;
    for (const t of G.units) {
      if (!t.alive || t.side !== d.side || !L.isTruck(t) || t.mountedIn) continue;
      if (U.dist(d.x, d.y, t.x, t.y) > 200) continue;
      const n = Math.min(L.TRUCK_REFILL, t.def.supply - t.supply, d.supply);
      if (n > 0) { t.supply += n; d.supply -= n; }
    }
    d.supply = Math.min(d.def.supply, d.supply + L.DEPOT_REGEN);
  }
};
