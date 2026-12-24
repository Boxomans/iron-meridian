'use strict';
// ---------- REDFOR AI ----------
const AI = { side: 'R', t: 0, buyT: 20 };
// the AI may play either side: x positions are written for the right-hand (REDFOR) side and mirrored for BLUFOR
AI.mx = x => G.west(AI.side) ? T.WX - x : x; // AI plans as if it were at the east end
AI.base = () => ({ x: AI.mx(T.WX - 250), y: T.WY / 2 });
AI.filterFor = p => p === 'cmd' ? d => d.cmd : p === 'depot' ? d => d.depotKit : p === 'supply' ? d => d.supply > 0 && !d.depotKit && !d.supBoat : p === 'navsup' ? d => d.supBoat : p === 'radar' ? d => d.radar : p === 'eng' ? d => d.eng : p === 'bridge' ? d => d.bridge /* planes only: the airfield is bought on its own */: d => d.cat === p && !d.airfield && !d.radar && !d.bridge && !d.supBoat; // the AI doesn't use bridge layers
AI.pick = function (filter, anyCost) {
  const pts = anyCost ? Infinity : G.sides[AI.side].pts;
  const c = G.rosterDefs(AI.side).filter(d => filter(d) && !(d.tel && d.samSys) /* launchers come with their radar */ && G.avail(AI.side, d.key) > 0 && G.totalCost(d) <= pts);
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
  // aircraft go straight to their base, so at sea they come aboard the carrier
  if (def && def.plane && !AI.cells(false).length) { const f = A.fields(AI.side, def)[0]; return f ? { x: f.x, y: f.y } : null; }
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
  // a river between our zone and the nearest objectives, with no bridge or ford a vehicle can use: a bridge layer
  // goes in first of all, and is told to bridge as soon as the battle starts (AI.layer)
  {
    const probe = { move: 'track' }, base = { x: AI.mx(T.WX - 400), y: T.WY / 2 };
    const near = T.zones.filter(z => !z.wet).sort((a, b) => U.dist(a.x, a.y, base.x, base.y) - U.dist(b.x, b.y, base.x, base.y)).slice(0, 2);
    let from = -1; for (let y = 300; y < T.WY - 300 && from < 0; y += 100) from = AI.cellComp(probe, base.x, y);
    if (from >= 0 && near.some(z => AI.compOf(probe, z.x, z.y) !== from)) {
      AI.needBridgeT = G.time;
      for (let n = 0; n < 2; n++) { const d = AI.pick(AI.filterFor('bridge')); if (!d) break; const s = AI.spot(AI.mx(T.WX - 450), T.WY / 2 + (n - 0.5) * 400, d); if (s) G.buy(d.key, AI.side, s.x, s.y); }
    }
  }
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
  for (const z of T.zones) { const ps = z.push && z.push[side]; if (ps && ps.adv && !ps.adv.done) AI.driveLine(z, ps); }
  for (const u of mine) {
    if (u.routed || u.def.static) continue;
    u.ai = u.ai || { zone: null, off: { x: (Math.random() - 0.5) * 360, y: (Math.random() - 0.5) * 360 }, t: 0 };
    const cat = u.def.cat;
    if (cat === 'ART') { AI.arty(u, foes); continue; }
    if (u.def.plane) { AI.plane(u, foes, primary, base); continue; }
    if (u.def.balloon) { AI.balloon(u, primary, base); continue; }
    if (cat === 'HEL' || u.isHeli) { AI.heli(u, foes, primary, base); continue; }
    if (u.def.type === 'boat' && u.def.supply) continue; // supply boats run themselves (L.planBoatRun)
    // out at sea the destroyers and light cruisers go for the objectives, under the big ships' guns
    if (u.def.warship && !u.ai.guard && /^(DD|DDG|CL|FF|FFG)$/.test(u.def.warship) && !AI.cells(false).length && T.zones.every(z => z.wet) && !(u.ai.st = AI.shipStation(u)).guard) { AI.boat(u, foes, base); continue; }
    if (u.def.warship) { AI.warship(u, foes); continue; }
    if (u.def.type === 'boat') { AI.boat(u, foes, base); continue; }
    if (u.def.bridge) { AI.layer(u, primary, base); continue; }
    if (L.canRepair(u) && AI.engineer(u)) continue;
    if (u.passenger && L.canRepair(u.passenger) && AI.engineer(u.passenger)) continue; // engineers riding in a carrier
    if (u.def.cmd) { AI.cmd(u, AI.cmdZone(u, primary, targets, cmdIdx++), combat, base, foes); continue; }
    if (u.def.depotKit) { if (!u.orders.length) L.establish([u]); continue; }
    if (u.def.supply) { if (!(u.autoLog && L.depots(side).length)) AI.supply(u, combat, base); continue; }
    // combat units: keep 1/3 as garrison on captured zones
    const z = u.ai.zone;
    // against a defended objective the attack goes on one of them, not split across two
    const aim = AI.defended(primary[0], foes) ? [primary[0]] : primary;
    if (!z || (!aim.includes(z) && !(z.owner === side && u.id % 3 === 0))) u.ai.zone = aim[u.id % aim.length];
    let zone = u.ai.zone;
    // bloodied on this objective: mass for a push instead of feeding units in one by one (see AI.pushPlan)
    const pz = AI.pushFor(u, zone, base, foes);
    if (pz) zone = pz;
    // a vehicle that can't drive to its objective (river in the way, no ford or bridge): send the bridge layer
    if (u.def.move !== 'foot' && !u.mountedIn && !AI.canReach(u, zone)) AI.wantBridge(u, zone);
    const om = G.cmdOut[side] && u.isInf ? 0.2 : 0.6; // capturing infantry stand inside the zone
    let dest = { x: zone.x + u.ai.off.x * om, y: zone.y + u.ai.off.y * om };
    if (pz && pz.stage) dest = { x: pz.x, y: pz.y }; // its own slot on the start line: no scatter
    if (cat === 'AA') {
      // air defence keeps with the attack: waits at the start line with the others, then follows the line ~300 m back
      const ps = zone.push && zone.push[side];
      if (ps && ps.mode === 'mass' && ps.stage && !AI.pushLive(ps)) dest = AI.toward(ps.sl ? { x: ps.sl.cx, y: ps.sl.cy } : ps.stage, base, 150);
      else if (ps && AI.pushLive(ps) && ps.line) dest = AI.toward(ps.line, base, 300);
      else dest = AI.toward(zone, base, 350);
    }
    if (cat === 'TRN' && !u.passenger) dest = AI.toward({ x: zone.x + u.ai.off.x * 0.4, y: zone.y + u.ai.off.y * 0.4 }, base, 250);
    if (cat === 'SUP' && !(pz && pz.stage)) dest = AI.toward(dest, base, 200);
    // unload infantry near objective or when enemies are close
    if (u.passenger) {
      const near = foes.some(f => !f.airborne && U.dist(f.x, f.y, u.x, u.y) < 800);
      if (U.dist(u.x, u.y, zone.x, zone.y) < 550 || near) {
        const p = G.unload(u);
        if (p) { p.ai = { zone: u.ai.zone, off: u.ai.off, t: 0, staging: u.ai.staging }; u.orders = []; }
      }
    }
    const d = U.dist(u.x, u.y, dest.x, dest.y);
    u.ai.t += 1.5;
    if (pz && pz.stage) {
      // to its slot on the start line, then wait there facing the objective
      const o0 = u.orders[0], off = !o0 || o0.t !== 'move' || U.dist(o0.x, o0.y, dest.x, dest.y) > 15;
      if (d > 12 && (off || !u.ai.staging)) { u.ai.t = 0; G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: d > 1400 ? 'fast' : 'normal', face: pz.face }, false); }
      u.ai.staging = true; continue;
    }
    if (!pz && u.ai.staging) { u.ai.staging = false; u.orders = []; } // the push is on: go (stragglers; launchPush ordered the rest)
    if (u.ai.inLine) continue; // advancing in the attack line: AI.driveLine moves it
    if ((u.orders.length === 0 && d > 120) || (u.ai.t > 60 && d > 200 && u.speedNow < 0.2)) {
      u.ai.t = 0;
      const far = d > 1400 && !foes.some(f => U.dist(f.x, f.y, u.x, u.y) < 1500);
      G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: far ? 'fast' : 'attack' }, false);
    }
  }
  AI.reinforce(mine);
};
// ---- massing for a push. Each objective keeps a tally of the units this side has lost near it (fading over two
// minutes). Once three or more have died there without taking it, the units bound for it stop going in one at a time:
// they gather at a staging point ~1.3 km short of it, and only when enough have arrived (8, or 5 after waiting
// three minutes, or everything that's coming) do they all attack together. Units already fighting at the zone stay.
AI.PUSH_LOSSES = 3; AI.PUSH_N = 8; AI.PUSH_WAIT = 100;
AI.pushState = (z, side) => { z.push = z.push || {}; return (z.push[side] = z.push[side] || { loss: 0, lossT: 0, mode: 'trickle', t0: 0, goT: 0 }); };
AI.noteLoss = function (u) {
  if (!u.def || u.def.static || u.def.plane || u.def.type === 'boat' || u.def.supply || u.def.cmd) return;
  for (const z of T.zones) {
    if (z.owner === u.side || U.dist(u.x, u.y, z.x, z.y) > 1500) continue;
    const p = AI.pushState(z, u.side);
    p.loss = p.loss * Math.exp(-(G.time - p.lossT) / 120) + (u.isInf ? 0.6 : 1); p.lossT = G.time;
  }
};
{ const kill = G.kill; G.kill = function (u, bySide) { if (u && u.alive) AI.noteLoss(u); return kill.apply(this, arguments); }; }
// where this unit should head for its objective: null = straight at it; else { x, y, stage } (stage: wait there)
// an objective worth a proper attack: held by the enemy, or with enemy known on or near it (an empty neutral one is
// simply raced for)
AI.defended = (z, foes) => !!z && z.owner !== AI.side && (z.owner && z.owner !== 'N' || foes.some(f => !f.airborne && U.dist(f.x, f.y, z.x, z.y) < 900));
// where the attackers gather: out of reach of the defenders' direct fire (their longest gun or missile seen near the
// objective, plus a margin), so they aren't picked off while they wait
AI.stageDist = function (zone, foes) {
  let r = 600;
  for (const f of foes) { if (f.airborne || U.dist(f.x, f.y, zone.x, zone.y) > 900) continue; for (const s of f.weapons) if (!s.w.ind && s.w.k !== 'AA' && s.w.rg) r = Math.max(r, s.w.rg); }
  return U.clamp(r + 500, 1000, 3000);
};
// ---- the attack's start line. While it gathers, the attack forms up abreast on one line across the axis of attack,
// placed where most of its slots are out of the objective's sight (behind a crest, a wood or a town) or in cover, and
// no further back than about where most of the attackers already are: units ahead of it only step back a little to it.
// Slots alternate outward from the middle (0, right, left, ...), 40 m apart; each unit takes the free one nearest it
AI.LINE_SP = 40;
AI.lineSlot = (sl, i) => { const o = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * AI.LINE_SP; return { x: sl.cx + sl.px * o, y: sl.cy + sl.py * o, o }; };
AI.stageLine = function (zone, st, p, bound) {
  if (p.sl && p.sl.t0 === p.t0) return p.sl;
  const dx = zone.x - st.x, dy = zone.y - st.y, dl = Math.hypot(dx, dy) || 1, ax = dx / dl, ay = dy / dl, px = -ay, py = ax;
  const ds = bound.map(o => U.dist(o.x, o.y, zone.x, zone.y)).sort((a, b) => a - b), med = ds.length ? ds[ds.length >> 1] : p.stD;
  const d0 = U.clamp(Math.min(p.stD, med + 100), 650, p.stD), n = Math.max(3, bound.length), zh = T.heightAt(zone.x, zone.y) + 3;
  let best = null, bs = -Infinity;
  for (const a of [-150, -75, 0, 100, 200]) for (let b = -450; b <= 450; b += 150) {
    const sl = { cx: zone.x - ax * (d0 + a) + px * b, cy: zone.y - ay * (d0 + a) + py * b, px, py };
    let sc = -Math.abs(b) / 900 - Math.abs(a) / 400;
    for (let i = 0; i < n; i++) {
      const q = AI.lineSlot(sl, i);
      if (!A.onMap(q.x, q.y) || T.wetAt(q.x, q.y) || T.steepAt(q.x, q.y) >= 1) { sc -= 3; continue; }
      if (LOS.ray(zone.x, zone.y, zh, q.x, q.y, T.heightAt(q.x, q.y) + 2.5) < 1) sc += 2;
      if (T.cover(q.x, q.y)) sc += 1;
    }
    if (sc > bs) { bs = sc; best = sl; }
  }
  return (p.sl = Object.assign(best, { t0: p.t0, ax, ay, taken: {} }));
};
AI.stageSlot = function (u, zone, st, p, bound) {
  const sl = AI.stageLine(zone, st, p, bound), face = Math.atan2(sl.ay, sl.ax);
  // its spot, once chosen, stays put until the line changes, so it can drive there and settle
  if (u.ai.stageAt && u.ai.stageSl === sl) return { x: u.ai.stageAt.x, y: u.ai.stageAt.y, owner: zone.owner, stage: true, face };
  let i = sl.taken[u.id];
  if (i == null) {
    const used = new Set(Object.values(sl.taken)); let bd = Infinity;
    for (let k = 0; k < used.size + bound.length + 3; k++) { if (used.has(k)) continue; const q = AI.lineSlot(sl, k), dd = U.dist(u.x, u.y, q.x, q.y); if (dd < bd) { bd = dd; i = k; } }
    sl.taken[u.id] = i;
  }
  let q = AI.lineSlot(sl, i);
  if (!A.onMap(q.x, q.y) || T.wetAt(q.x, q.y) || !G.canStand(u, q.x, q.y)) q = AI.coverNear(u, q.x, q.y, zone, 80) || q;
  u.ai.stageAt = { x: q.x, y: q.y }; u.ai.stageZ = zone; u.ai.stageSl = sl; u.ai.lane = AI.lineSlot(sl, i).o;
  return { x: q.x, y: q.y, owner: zone.owner, stage: true, face };
};
// the best cover within r of (x,y) for u to wait in, out of the objective's sight: hidden from it (by a crest, a wood
// or a town in between) counts most, standing in a wood or town next; never further forward than (x,y), and only ground
// u can drive to and stand on, not too close to another unit's spot
AI.coverNear = function (u, x, y, zone, r) {
  const comp = AI.cellComp(u.def, u.x, u.y), dz = U.dist(x, y, zone.x, zone.y), zh = T.heightAt(zone.x, zone.y) + 3;
  const taken = G.units.filter(o => o !== u && o.alive && o.side === u.side && o.ai && o.ai.stageAt).map(o => o.ai.stageAt);
  let best = null, bs = -Infinity;
  for (let rr = 0; rr <= r; rr += 40) for (let a = 0; a < (rr ? 12 : 1); a++) {
    const px = x + Math.cos(a / 12 * 6.283) * rr, py = y + Math.sin(a / 12 * 6.283) * rr;
    if (!A.onMap(px, py) || T.wetAt(px, py) || !G.canStand(u, px, py)) continue;
    if (comp >= 0 && AI.cellComp(u.def, px, py) !== comp) continue;
    const pd = U.dist(px, py, zone.x, zone.y); if (pd < dz - 30) continue;
    if (taken.some(t => U.dist(t.x, t.y, px, py) < (u.isInf ? 18 : 30))) continue;
    const hidden = LOS.ray(zone.x, zone.y, zh, px, py, T.heightAt(px, py) + 2.5) < 1;
    const s = (hidden ? 3 : 0) + (T.cover(px, py) ? 2 : 0) - rr / r;
    if (s > bs) { bs = s; best = { x: px, y: py }; }
  }
  return best;
};
AI.pushFor = function (u, zone, base, foes) {
  if (!zone || zone.owner === AI.side || u.isHeli || u.def.cat === 'AA' || u.def.cat === 'LOG') return null;
  const p = AI.pushState(zone, AI.side), loss = p.loss * Math.exp(-(G.time - p.lossT) / 120);
  // a defended objective is always attacked in one push; an undefended one only after losses there
  if (p.mode === 'trickle') { if (loss < AI.PUSH_LOSSES && !AI.defended(zone, foes)) return null; p.mode = 'mass'; p.t0 = G.time; p.goT = 0; }
  if (U.dist(u.x, u.y, zone.x, zone.y) < 650 && !u.ai.staging) return null; // already in the fight there
  if (!p.stD || G.time - (p.stT || 0) > 30) { p.stD = AI.stageDist(zone, foes); p.stT = G.time; }
  const st = AI.toward(zone, base, p.stD);
  p.stage = st;
  // an attack under way: it runs 90 s, then whoever's left and the next wave mass again; the smoke is renewed at 40 and 80 s
  if (AI.pushLive(p)) {
    // renewed only while the line is still going in: three or more of it alive and not yet on the objective
    const going = (p.units || []).filter(o => o.alive && !o.routed && U.dist(o.x, o.y, zone.x, zone.y) > 250 && U.dist(o.x, o.y, zone.x, zone.y) < p.stD + 400).length;
    if (p.dir && (p.smokeN || 0) < 2 && G.time - p.goT > 40 * ((p.smokeN || 0) + 1)) { p.smokeN = (p.smokeN || 0) + 1; if (going >= 3) AI.pushSmoke(zone, p, foes, false); }
    return null;
  }
  if (p.goT && !AI.pushLive(p)) { p.goT = 0; p.adv = null; p.sl = null; p.t0 = G.time; for (const o of G.units) if (o.ai && o.ai.stageZ === zone) o.ai.stageAt = null; if (loss < 1 && !AI.defended(zone, foes)) { p.mode = 'trickle'; return null; } }
  // count who's gathered and who's still on the way
  const bound = G.units.filter(o => o.alive && !o.mountedIn && o.side === AI.side && o.ai && o.ai.zone === zone && !o.def.cmd && !o.def.supply && o.def.cat !== 'AA' && !o.isHeli && (o.ai.staging || o === u));
  const ready = o => !!o.ai.stageAt && (U.dist(o.x, o.y, o.ai.stageAt.x, o.ai.stageAt.y) < 50 || (U.dist(o.x, o.y, o.ai.stageAt.x, o.ai.stageAt.y) < 150 && o.speedNow < 0.3));
  const here = bound.filter(ready).length, coming = bound.length - here;
  const wait = G.time - p.t0;
  // go with 8 (or most of what's bound for it, if fewer), 5 after three minutes, everything once nothing more is
  // coming, or whatever has gathered after six minutes, but never a lone unit or two
  const full = Math.min(AI.PUSH_N, Math.max(3, Math.ceil(bound.length * 0.75)));
  // (formed up on the start line, that is: the attack waits for most of its force rather than going in with the first few)
  if (here >= full || (here >= 5 && wait > 240) || (here >= 3 && coming === 0 && wait > 60) || (here >= 3 && wait > 420)) {
    p.goT = G.time;
    AI.launchPush(zone, st, bound.filter(o => ready(o) || (o.ai.stageAt && U.dist(o.x, o.y, o.ai.stageAt.x, o.ai.stageAt.y) < 300)), base, foes);
    return null;
  }
  return AI.stageSlot(u, zone, st, p, bound);
};
// the push goes in: smoke laid in front of the objective and a short barrage on it, then everyone advances together
// as a firing line across the objective, vehicles and foot each held to their slowest so the line stays a line
AI.launchPush = function (zone, st, units, base, foes) {
  units = units.filter(u => u.alive && !u.mountedIn && !u.routed);
  const p0 = AI.pushState(zone, AI.side);
  if (units.length < 3) { p0.goT = 0; return; } // nobody (or hardly anybody) ready: no push, and no smoke for nothing
  for (const u of units) { u.ai.staging = false; u.ai.pushT = G.time; u.ai.stageAt = null; }
  const dx = zone.x - st.x, dy = zone.y - st.y, dl = Math.hypot(dx, dy) || 1, px = -dy / dl, py = dx / dl;
  const half = U.clamp(units.length * 28, 120, 450);
  // the line runs across the objective, a little past its middle
  const cx = zone.x + dx / dl * 60, cy = zone.y + dy / dl * 60;
  // the line goes in from where it formed up, each unit in its own lane; AI.driveLine keeps it dressed as it advances
  const sl = AI.pushState(zone, AI.side).sl;
  const ox = sl ? sl.cx : st.x, oy = sl ? sl.cy : st.y, ax2 = sl ? sl.ax : dx / dl, ay2 = sl ? sl.ay : dy / dl;
  const end = (zone.x + ax2 * 60 - ox) * ax2 + (zone.y + ay2 * 60 - oy) * ay2;
  p0.adv = { ox, oy, ax: ax2, ay: ay2, px: -ay2, py: ax2, end, groups: [units.filter(u => !u.isInf), units.filter(u => u.isInf)].filter(g => g.length), done: false };
  // lanes: the units' order along the start line, packed 40 m apart about their middle (only the ones going in)
  const lat = u => (u.x - ox) * -ay2 + (u.y - oy) * ax2, srt = units.slice().sort((a, b) => lat(a) - lat(b)), mid = srt.reduce((s, u) => s + lat(u), 0) / srt.length;
  srt.forEach((u, k) => { u.ai.inLine = zone; u.ai.lane = mid + (k - (srt.length - 1) / 2) * AI.LINE_SP; u.spCap = 0; u.orders = []; });
  AI.driveLine(zone, p0);
  p0.units = units;
  // the line's middle, for the air defence and the next smoke screen to follow
  const p = AI.pushState(zone, AI.side);
  p.line = { x: cx, y: cy }; p.smokeN = 0; p.half = half; p.dir = { dx: dx / dl, dy: dy / dl, px, py };
  AI.pushSmoke(zone, p, foes, true);
};
// a push is live while its line is advancing (at most 8 minutes), or for 90 s after an old-style launch
AI.pushLive = p => !!p.goT && (p.adv ? !p.adv.done && G.time - p.goT < 480 : G.time - p.goT < 90);
// keep the attack line dressed: each group (vehicles, and foot) moves up in steps, every unit to the point in its own
// lane ~110 m ahead of the slowest of its group, so nobody runs ahead and the line stays a line. A unit stuck more than
// 200 m behind the rest stops holding them up (it still follows). Done once the line reaches the objective
AI.driveLine = function (zone, p) {
  const a = p.adv; if (!a || a.done) return;
  const prog = u => (u.x - a.ox) * a.ax + (u.y - a.oy) * a.ay;
  let all = 0, cx = 0, cy = 0, n = 0;
  for (const g of a.groups) {
    const live = g.filter(u => u.alive && !u.mountedIn && !u.routed && u.ai && u.ai.inLine === zone);
    if (!live.length) continue;
    const ps = live.map(prog).sort((x, y) => x - y), med = ps[ps.length >> 1], pm = ps.find(v => v >= med - 200);
    // one left more than 400 m behind (stuck, or slowed by fire) drops out of the line and makes its own way in
    for (const u of live) if (prog(u) < med - 400) u.ai.inLine = null;
    const t = Math.min(a.end, pm + 110);
    if (pm >= a.end - 40) { for (const u of live) u.ai.inLine = null; continue; }
    all++;
    for (const u of live) {
      // pulled out of the line to resupply, repair or withdraw: let it go
      if (u.orders[0] && u.orders[0].t !== 'move') { u.ai.inLine = null; continue; }
      if (!isFinite(u.ai.lane)) u.ai.lane = (u.x - a.ox) * a.px + (u.y - a.oy) * a.py;
      const tx = a.ox + a.ax * t + a.px * u.ai.lane, ty = a.oy + a.ay * t + a.py * u.ai.lane, o = u.orders[0];
      if (!o || o.t !== 'move' || U.dist(o.x, o.y, tx, ty) > 25) G.order([u], { t: 'move', x: tx, y: ty, mode: 'attack', face: Math.atan2(a.ay, a.ax) }, false);
      cx += u.x; cy += u.y; n++;
    }
  }
  if (n) p.line = { x: cx / n, y: cy / n };
  if (!all || G.time - p.goT >= 480) { a.done = true; for (const g of a.groups) for (const u of g) if (u.ai && u.ai.inLine === zone) u.ai.inLine = null; }
};
// smoke across the whole front of the attack (between the defenders and the line), one aim point every ~140 m, shared
// out over every gun and mortar that can fire smoke; laid as the push goes in and renewed twice as it advances.
// Guns not needed for smoke shell known defenders, or the objective
AI.pushSmoke = function (zone, p, foes, first) {
  const { dx, dy, px, py } = p.dir, half = p.half + 120;
  const arty = G.units.filter(a => a.alive && a.side === AI.side && !a.mountedIn && a.def.cat === 'ART');
  const known = foes.filter(f => !f.airborne && U.dist(f.x, f.y, zone.x, zone.y) < 700);
  const sx = zone.x - dx * 200, sy = zone.y - dy * 200, n = Math.max(2, Math.ceil(2 * half / 140) + 1), pts = [];
  for (let i = 0; i < n; i++) { const t = -half + (2 * half) * i / (n - 1); pts.push({ x: sx + px * t, y: sy + py * t }); }
  const can = (a, smoke, x, y) => a.weapons.some(w => G.forMission(a, w, smoke) && w.ammo > 0 && U.dist(a.x, a.y, x, y) <= w.w.rg && U.dist(a.x, a.y, x, y) >= (w.w.mn || 0));
  const smokers = arty.filter(a => can(a, true, zone.x, zone.y));
  smokers.forEach((a, i) => {
    // each gun takes every k-th point, so the screen spans the front even with few guns
    const mine = pts.filter((_, j) => j % smokers.length === i), q = mine.length ? mine : [pts[i % pts.length]];
    G.order([a], { t: 'fire', x: q[0].x, y: q[0].y, smoke: true, n: 3 }, false);
    for (const pt of q.slice(1)) G.order([a], { t: 'fire', x: pt.x, y: pt.y, smoke: true, n: 3 }, true);
  });
  if (!first) return;
  for (const a of arty) {
    if (smokers.includes(a)) continue;
    const tg = known.length ? known[Math.floor(Math.random() * known.length)] : zone;
    if (can(a, false, tg.x, tg.y)) G.order([a], { t: 'fire', x: tg.x, y: tg.y, smoke: false, n: 3, tg: tg.alive ? tg : null }, false);
  }
};
AI.cmd = function (u, zone, combat, base, foes) {
  // command units follow the troops: never out in front. They enter a zone once at least two fighting units are on it (or it's already ours),
  // otherwise trail ~250 m behind the nearest group heading there, or wait well back if nobody is
  const esc = combat.map(c => [c, U.dist(c.x, c.y, zone.x, zone.y)]).filter(e => e[1] < 2500).sort((a, b) => a[1] - b[1]).slice(0, 4);
  // (into the zone only once it is secured: two of ours on it and no enemy seen near it)
  const near = esc.filter(e => e[1] < (zone.r || 170) + 80).length, contested = (foes || []).some(f => !f.airborne && U.dist(f.x, f.y, zone.x, zone.y) < 600);
  // ...or once our troops are past it and no enemy has been seen within a kilometre: a zone in our own rear needs no escort
  const fw0 = p => G.west(AI.side) ? p.x : -p.x;
  const lane0 = combat.filter(c => !c.isHeli && Math.abs(c.y - zone.y) < 1500).sort((a, b) => fw0(b) - fw0(a));
  const behind = lane0.length >= 2 && fw0(lane0[1]) > fw0(zone) + 150 && !(foes || []).some(f => !f.airborne && U.dist(f.x, f.y, zone.x, zone.y) < 1000);
  let dest;
  if ((near >= 2 && !contested) || behind || zone.owner === AI.side) dest = { x: zone.x, y: zone.y };
  else if (esc.length) {
    let cx = 0, cy = 0; for (const [c] of esc) { cx += c.x; cy += c.y; }
    const c = { x: cx / esc.length, y: cy / esc.length };
    dest = AI.toward(c, base, 250);
    // and never closer to the zone than the troops themselves
    const dz = U.dist(dest.x, dest.y, zone.x, zone.y), dt = U.dist(c.x, c.y, zone.x, zone.y);
    if (dz < dt + 150) dest = AI.toward(zone, base, dt + 250);
  } else dest = AI.toward(zone, base, 1200);
  // never ahead of the front: no further forward than 250 m behind the third most forward of our fighting units in its
  // part of the line (within 1.5 km either side), or near our own zone if there are none
  const fw = p => G.west(AI.side) ? p.x : -p.x;
  const lane = combat.filter(c => !c.isHeli && Math.abs(c.y - dest.y) < 1500).sort((a, b) => fw(b) - fw(a));
  const front = lane.length ? fw(lane[Math.min(2, lane.length - 1)]) : fw(base) + 600;
  const secured = (near >= 2 && !contested) || behind || zone.owner === AI.side;
  const lim = secured && U.dist(dest.x, dest.y, zone.x, zone.y) < 10 ? front + 100 : front - 250;
  if (fw(dest) > lim) dest = { x: G.west(AI.side) ? lim : -lim, y: dest.y };
  // enemies close by and none of ours between: fall back towards our zone at once
  const threat = (foes || []).find(f => !f.airborne && U.dist(f.x, f.y, u.x, u.y) < 900);
  if (threat && !combat.some(c => U.dist(c.x, c.y, u.x, u.y) < 400 && U.dist(c.x, c.y, threat.x, threat.y) < U.dist(u.x, u.y, threat.x, threat.y))) {
    const a = Math.atan2(u.y - threat.y, u.x - threat.x); dest = { x: u.x + Math.cos(a) * 600, y: u.y + Math.sin(a) * 600 };
    const b = A.bounds(u); dest.x = U.clamp(dest.x, b.x0 + 50, b.x1 - 50); dest.y = U.clamp(dest.y, b.y0 + 50, b.y1 - 50);
    if (fw(dest) > fw(u)) dest.x = G.west(AI.side) ? u.x - 400 : u.x + 400; // only ever backwards
  }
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
// engineers rebuild the side's destroyed depots (at most two engineer units per ruin); true while busy with one
AI.engineer = function (u) {
  const ord = x => x && x.orders[0] && (x.orders[0].t === 'repair' || x.orders[0].t === 'engDrop');
  if (ord(u) || ord(u.mountedIn)) return true;
  if (G.phase !== 'battle') return false;
  const busy = r => G.units.filter(e => e.alive && e.side === u.side && ord(e) && e.orders[0].ruin === r).length;
  // engineers: up to two units per ruin; infantry standing in for missing engineers: one
  const r = G.ruins.filter(r => r.side === u.side && busy(r) < (u.def.eng ? 2 : 1)).sort((a, b) => U.dist(a.x, a.y, u.x, u.y) - U.dist(b.x, b.y, u.x, u.y))[0];
  if (!r) return false;
  L.repairOrder([u], r, false);
  return true;
};
// bridge layers wait a little behind the front until a bridge is needed
AI.layer = function (u, primary, base) {
  if (u.withdraw) return; // used up: on its way back to the rear
  if (u.orders[0] && u.orders[0].t === 'bridge') return;
  const z = primary[0]; if (!z) return;
  // a river between us and the objective: bridge it straight away, before the rest of the force gets there
  for (const zz of primary) if (G.phase === 'battle' && !AI.canReach(u, zz)) { AI.wantBridge(u, zz); if (u.orders[0] && u.orders[0].t === 'bridge') return; }
  const dest = AI.toward(z, base, 1300);
  if (!u.orders.length && U.dist(u.x, u.y, dest.x, dest.y) > 300) G.order([u], { t: 'move', x: dest.x, y: dest.y, mode: 'normal' }, false);
};
// boats: take zones out on the water; otherwise work along the shore nearest the zone being fought over (pathing stops them at the water's edge)
// warships stand off in the rear water nearest the fighting and shell what can be seen
AI.warship = function (u, foes) {
  if (u.ai.guard && !u.ai.guard.alive) { u.ai.guard = null; u.ai.st = null; } // its carrier is gone: rejoin the others
  if (!u.ai.st) u.ai.st = AI.shipStation(u);
  if (U.dist(u.x, u.y, u.ai.st.x, u.ai.st.y) > 300) { if (!u.orders.length) G.order([u], { t: 'move', x: u.ai.st.x, y: u.ai.st.y, mode: 'normal' }, false); return; }
  AI.arty(u, foes);
};
// where a warship stands: carriers in the most open sea of the rear, 2–9 km off the map and as far from any shore as they can get, each
// with one or two escorts (the first destroyers and frigates to claim it) close by as a screen; the rest stand off in
// the rear water nearest the fighting to shell it
AI.shipStation = function (u) {
  const side = AI.side, fallback = { x: u.x, y: u.y };
  A.rearWater(side, T.WX / 2, T.WY / 2);
  const pts = A['_rw' + side] || [];
  const depth = q => { const dx = Math.max(0, -q.x, q.x - T.WX), dy = Math.max(0, -q.y, q.y - T.WY); return Math.hypot(dx, dy); };
  if (u.def.warship === 'CV') {
    // the most open sea: how far a spot is from any shore (up to 3 km), and it must be reachable in a straight line over water
    const open = q => { for (let r = 300; r <= 3000; r += 300) for (let k = 0; k < 12; k++) if (!G.waterAt(q.x + Math.cos(k * Math.PI / 6) * r, q.y + Math.sin(k * Math.PI / 6) * r)) return r - 300; return 3000; };
    const sea = q => { const n = Math.ceil(U.dist(u.x, u.y, q.x, q.y) / 100); for (let k = 1; k <= n; k++) if (!G.waterAt(u.x + (q.x - u.x) * k / n, u.y + (q.y - u.y) * k / n)) return false; return true; };
    const far = pts.filter(q => depth(q) >= 2000 && depth(q) <= 9000), step = Math.max(1, Math.floor(far.length / 500));
    let st = null, bs = -Infinity;
    for (let k = 0; k < far.length; k += step) {
      const q = far[k], dp = depth(q);
      let sc = open(q) - Math.abs(q.y - T.WY / 2) * 0.05 - Math.max(0, 3500 - dp) * 0.5 - U.dist(u.x, u.y, q.x, q.y) * 0.05;
      if (sc > bs && (sea(q) || (sc -= 5000) > bs)) { bs = sc; st = q; }
    }
    if (!st) st = pts.slice().sort((a, b) => depth(b) - depth(a))[0] || fallback;
    return { x: st.x, y: st.y };
  }
  // escorts: a carrier with fewer than two guards takes this ship
  const cvs = G.units.filter(c => c.alive && c.side === side && c.def.warship === 'CV');
  for (const cv of u.def.capital ? [] : cvs) { // battleships are there to shoot, not to screen
    const guards = G.units.filter(g => g.alive && g !== u && g.side === side && g.ai && g.ai.guard === cv).length;
    if (guards < 2) {
      u.ai.guard = cv; const cs = cv.ai && cv.ai.st ? cv.ai.st : AI.shipStation(cv);
      // open water around the carrier (100 m clear all round), the first guard on one side, the second on the other
      const open = (x, y) => [[0, 0], [100, 0], [-100, 0], [0, 100], [0, -100]].every(([a, b]) => G.waterAt(x + a, y + b));
      for (const r of [450, 350, 600, 250, 800]) for (let k = 0; k < 12; k++) {
        const a = (guards ? Math.PI : 0) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, x = cs.x + Math.cos(a) * r, y = cs.y + Math.sin(a) * r;
        if (open(x, y)) return { x, y, guard: true };
      }
      return { x: cs.x, y: cs.y, guard: true };
    }
  }
  return A.rearWater(side, T.WX / 2, T.WY / 2) || fallback;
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
  if (best) G.order([u], { t: 'fire', x: best.x, y: best.y, smoke: false, n: 2, tg: best }, false);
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
  const want = { cmd: Math.min(3, Math.max(1, Math.ceil(T.zones.length / 2))), supply: 1, TNK: 5, INF: 6, REC: 2, AA: 2, ART: 2, SUP: 2, HEL: 1, AIR: A.fields(AI.side).length ? 4 : 0, bridge: AI.needBridgeT != null && G.time - AI.needBridgeT < 90 ? 1 : 0, eng: G.ruins.some(r => r.side === AI.side) ? 1 : 0, // engineers to rebuild a lost depot
    radar: 1, NAV: AI.navWant(), navsup: 0 };
  const have = { eng: 0, cmd: 0, supply: 0, TNK: 0, INF: 0, REC: 0, AA: 0, ART: 0, SUP: 0, HEL: 0, AIR: 0, bridge: 0, radar: 0, NAV: 0, navsup: 0 };
  for (const u of G.units) {
    if (!u.alive || u.side !== AI.side || u.mountedIn && u.def.type !== 'inf') continue;
    if (u.def.eng) have.eng++;
    if (u.def.airfield) { /* not a plane */ } else if (u.def.bridge) { if (u.bridges > 0) have.bridge++; } else if (u.def.cmd) have.cmd++; else if (u.def.supBoat) have.navsup++; else if (u.def.supply && !u.def.towSup) have.supply++; else if (u.def.radar) have.radar++; else if (have[u.def.cat] != null) have[u.def.cat]++;
  }
  // command vehicles: about one per two zones (max 3), and at most one every 150 s (75 s if it has none) — they die capturing, and used to be rebought endlessly
  const cmdOK = deploying ? have.cmd < want.cmd : (AI.cmdBuyT || -1e9) + (have.cmd === 0 ? 75 : 150) <= G.time;
  want.navsup = have.NAV >= 3 ? Math.floor(have.NAV / 3) : 0; // a supply boat once there are three warships, one per three
  // no dry ground to put anyone on (the open sea): ships and aircraft are all there is to buy
  const sea = !AI.cells(false).length;
  if (sea) { want.NAV = 8; want.navsup = have.NAV >= 4 ? 1 : 0; }
  const ranked = [];
  for (const k in want) {
    if (sea && k !== 'NAV' && k !== 'navsup' && k !== 'AIR') continue;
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
    // a bridge that's needed comes before anything else: the whole attack waits on it
    if (k === 'bridge' && have.bridge === 0) d += 2;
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
    if (!deploying && AI.pick(AI.filterFor(k), true) && k !== 'bridge') return null;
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
