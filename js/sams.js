'use strict';
// ---------- long-range surface-to-air missile batteries (1950s–80s) ----------
// A battery is several units, each placed on its own: its radar first, then its launchers within SAM_LINK of it. Launchers (TELs
// and towed rails) are blind on their own: they fire only at aircraft a radar of their side within SAM_LINK metres
// is tracking. The radar also spots aircraft far beyond what eyes can. Kill the radar and the launchers fall silent.
// Ranges are scaled like the rest of the game's air defence (Rapier 6 km, Kub 7 km), keeping their order.
const SAM_LINK = 1500;
Object.assign(W, {
  NIKE_AJAX: { n: 'MIM-3 Nike Ajax', k: 'AA', rh: 14000, mn: 1500, he: 8, sup: 30, acc: 0.42, rt: 25, am: 1, ms: 750, tel: true, reload: 600 },
  NIKE_HERC: { n: 'MIM-14 Nike Hercules', k: 'AA', rh: 22000, mn: 2000, he: 12, sup: 40, acc: 0.52, rt: 25, am: 1, ms: 1100, tel: true, reload: 600 },
  HAWK: { n: 'MIM-23 Hawk', k: 'AA', rh: 12000, mn: 800, he: 7, sup: 30, acc: 0.55, rt: 10, am: 3, ms: 800, tel: true, reload: 100 },
  IHAWK: { n: 'MIM-23B I-Hawk', k: 'AA', rh: 14000, mn: 800, he: 7, sup: 30, acc: 0.65, rt: 10, am: 3, ms: 850, tel: true, reload: 100 },
  PATRIOT: { n: 'MIM-104 Patriot', k: 'AA', rh: 20000, mn: 1000, he: 9, sup: 35, acc: 0.75, rt: 8, am: 4, ms: 1300, tel: true, reload: 240 },
  BLOODHOUND: { n: 'Bloodhound', k: 'AA', rh: 15000, mn: 2000, he: 9, sup: 35, acc: 0.48, rt: 25, am: 1, ms: 800, tel: true, reload: 600 },
  THUNDERBIRD: { n: 'Thunderbird', k: 'AA', rh: 13000, mn: 1500, he: 8, sup: 30, acc: 0.5, rt: 25, am: 1, ms: 800, tel: true, reload: 600 },
  SA2: { n: 'S-75 Dvina (SA-2)', k: 'AA', rh: 16000, mn: 2000, he: 10, sup: 35, acc: 0.45, rt: 25, am: 1, ms: 1000, tel: true, reload: 600 },
  SA3: { n: 'S-125 Neva (SA-3)', k: 'AA', rh: 10000, mn: 1000, he: 7, sup: 30, acc: 0.55, rt: 10, am: 4, ms: 900, tel: true, reload: 300 },
  SA4: { n: '2K11 Krug (SA-4)', k: 'AA', rh: 14000, mn: 1500, he: 9, sup: 35, acc: 0.5, rt: 15, am: 2, ms: 1000, tel: true, reload: 480 },
  SA10: { n: 'S-300P (SA-10)', k: 'AA', rh: 22000, mn: 1000, he: 9, sup: 35, acc: 0.75, rt: 8, am: 4, ms: 1500, tel: true, reload: 360 },
});
// trucks and depots restock launchers no faster than their crews could reload them
for (const k of ['NIKE_AJAX', 'NIKE_HERC', 'HAWK', 'IHAWK', 'PATRIOT', 'BLOODHOUND', 'THUNDERBIRD', 'SA2', 'SA3', 'SA4', 'SA10']) W[k].rl = W[k].reload;
// [key, battery name, radar, weapon, launcher name, launchers, radar cost, launcher cost, self-propelled, [era, nations]...]
const SAM_SYS = [
  ['nike', 'Nike Ajax battery', 'AN/MPA-4 radar group', 'NIKE_AJAX', 'Nike Ajax launcher', 3, 50, 30, false, ['ecw', 'US', 'JP', 'FRG']],
  ['herc', 'Nike Hercules battery', 'HIPAR / AN/MPQ-T radars', 'NIKE_HERC', 'Nike Hercules launcher', 3, 60, 40, false, ['ecw', 'US'], ['cw', 'US', 'KR', 'JP']],
  ['hawk', 'Hawk battery', 'AN/MPQ-35 & AN/MPQ-33 radars', 'HAWK', 'M192 Hawk launcher', 3, 55, 32, false, ['ecw', 'US', 'FR', 'FRG', 'KR']],
  ['ihawk', 'I-Hawk battery', 'AN/MPQ-50 & AN/MPQ-46 radars', 'IHAWK', 'M192 I-Hawk launcher', 3, 60, 34, false, ['cw', 'US', 'FR', 'FRG', 'JP', 'KR']],
  ['patriot', 'Patriot battery', 'AN/MPQ-53 radar', 'PATRIOT', 'M901 Patriot launcher', 3, 90, 55, false, ['cw', 'US', 'FRG']],
  ['bhound', 'Bloodhound section', 'Type 86 "Yellow River" radar', 'BLOODHOUND', 'Bloodhound launcher', 3, 50, 30, false, ['ecw', 'UK'], ['cw', 'UK']],
  ['tbird', 'Thunderbird battery', 'Type 83 "Yellow River" radar', 'THUNDERBIRD', 'Thunderbird launcher', 3, 50, 30, false, ['ecw', 'UK']],
  ['sa2', 'S-75 Dvina battery', 'SNR-75 "Fan Song" radar', 'SA2', 'SM-63 S-75 launcher', 3, 50, 30, false, ['ecw', 'SU', 'KP'], ['cw', 'SU', 'GDR', 'PL', 'CS', 'EG', 'SY', 'IQ', 'KP']],
  ['sa3', 'S-125 Neva battery', 'SNR-125 "Low Blow" radar', 'SA3', '5P73 S-125 launcher', 3, 50, 30, false, ['cw', 'SU', 'GDR', 'PL', 'CS', 'EG', 'SY', 'IQ', 'KP']],
  ['sa4', '2K11 Krug battery', '1S32 "Pat Hand" radar', 'SA4', '2P24 Krug TEL', 3, 55, 40, true, ['cw', 'SU', 'GDR', 'PL', 'CS']],
  ['sa10', 'S-300P battery', '30N6 "Flap Lid" radar', 'SA10', '5P85 S-300 TEL', 3, 90, 55, true, ['cw', 'SU']],
];
{
  for (const [id, name, radar, wk, lname, n, rc, lc, sp, ...uses] of SAM_SYS)
    for (const [era, ...nats] of uses) for (const nat of nats) {
      if (!NATION[nat]) continue;
      const lkey = `${era}_${nat.toLowerCase()}_${id}_l`, rkey = `${era}_${nat.toLowerCase()}_${id}`;
      if (DEFS[rkey]) continue;
      H(lkey, `${lname} (${name})`, nat, era, 'AA', lc, { static: true, speed: 0, armor: [0, 0, 0, 0], hp: sp ? 6 : 4, move: sp ? 'track' : 'wheel', optics: OP.poor, crew: 3, weapons: [[wk]], tel: true, samSys: id, samRadarKey: rkey });
      H(rkey, `${name} radar (${radar})`, nat, era, 'AA', rc, { static: true, speed: 0, armor: [0, 0, 0, 0], hp: 5, move: 'wheel', optics: OP.med, crew: 6, weapons: [],
        airRadar: Math.round(W[wk].rh * 1.6), samLink: SAM_LINK, battery: [[lkey, n]], samName: name, samSys: id });
    }
}
// a launcher can only be set down within SAM_LINK of a radar of its own system (placed first)
G.samRadarNear = (side, def, x, y) => G.units.some(r => r.alive && r.side === side && r.def.airRadar && r.def.samSys === def.samSys && U.dist(r.x, r.y, x, y) <= SAM_LINK);
{
  const inDep = G.inDeploy;
  G.inDeploy = (s, x, y, def) => inDep(s, x, y, def) && (!def || !def.tel || !def.samSys || G.samRadarNear(s, def, x, y));
  // the computer sets its batteries up whole: radar first, then its launchers in an arc behind it, 130–200 m out
  const buy = G.buy;
  G.buy = function (key, side, x, y, borrow) {
    const def = DEFS[key], ai = G.spectate || side !== G.player;
    if (def && def.tel && def.samSys && !G.samRadarNear(side, def, x, y)) return null;
    const u = buy(key, side, x, y, borrow);
    if (!u || !ai || !def.battery) return u;
    const back = G.west(side) ? Math.PI : 0;
    for (const [lk, n] of def.battery) for (let i = 0; i < n; i++) {
      const ld = DEFS[lk];
      for (let t = 0; t < 12; t++) {
        const a = back + (i - (n - 1) / 2) * 0.9 + (t % 2 ? 1 : -1) * Math.ceil(t / 2) * 0.35, r = 130 + (t >> 2) * 35;
        const qx = x + Math.cos(a) * r, qy = y + Math.sin(a) * r;
        if (!G.waterAt(qx, qy) && G.placeOK(ld, qx, qy)) { const l = buy(lk, side, qx, qy, borrow); if (l) l.heading = u.heading; break; }
      }
    }
    return u;
  };
}
// the radars of a side that can guide missiles: alive, set up (not moving or carried)
G.samRadars = function (side) {
  const k = '_sr' + side;
  if (!G[k] || G[k].t !== G.time) G[k] = { t: G.time, list: G.units.filter(r => r.alive && r.side === side && r.def.airRadar && !r.mountedIn && r.speedNow < 0.5) };
  return G[k].list;
};
// is this aircraft tracked by a radar near enough to guide this launcher? (the radar must see it: height and hills count)
G.samTrack = function (u, tg) {
  for (const r of G.samRadars(u.side)) {
    if (r.def.samSys !== u.def.samSys || U.dist(r.x, r.y, u.x, u.y) > r.def.samLink) continue;
    const d = Math.hypot(U.dist(r.x, r.y, tg.x, tg.y), tg.alt || 0);
    if (d <= r.def.airRadar && LOS.between(r, tg)) return true;
  }
  return false;
};
{
  const canHit = Unit.prototype.canHit;
  Unit.prototype.canHit = function (w, tg, d) {
    if (w.tel && tg.airborne && !G.samTrack(this, tg)) return false;
    return canHit.call(this, w, tg, d);
  };
}
// ---- replacements: a destroyed battery radar or launcher goes back to its side's roster (the army's air defence
// brings up another), to be bought again with points. The computer rebuilds its batteries itself (AI.sams)
{
  const kill = G.kill;
  G.kill = function (u, bySide) {
    if (u && u.alive && (u.def.airRadar || (u.def.tel && u.def.samSys)) && G.roster && G.roster[u.side]) {
      const e = G.roster[u.side].get(u.def.key);
      if (e && e.used > 0 && !u.borrowed) e.used--;
    }
    return kill.apply(this, arguments);
  };
}
// the computer: every 20 s, a battery radar of its own with too few launchers gets them back, and with no working
// battery it buys a new one, set up in its rear area (off the map when the battle has one, else at the back)
AI.samT = {};
AI.sams = function () {
  const side = AI.side;
  if (G.time < (AI.samT[side] || 0)) return;
  AI.samT[side] = G.time + 20;
  const mine = G.units.filter(u => u.alive && u.side === side);
  const radars = mine.filter(u => u.def.airRadar);
  for (const r of radars) {
    const [lk, n] = r.def.battery[0], have = mine.filter(l => l.def.key === lk && U.dist(l.x, l.y, r.x, r.y) <= SAM_LINK).length;
    for (let i = have; i < n; i++) {
      if (G.avail(side, lk) <= 0 || G.sides[side].pts < G.buyCost(DEFS[lk])) break;
      for (let t = 0; t < 10; t++) {
        const a = Math.random() * Math.PI * 2, d = 130 + Math.random() * 250, x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d;
        if (!G.waterAt(x, y) && G.placeOK(DEFS[lk], x, y) && G.buy(lk, side, x, y)) break;
      }
    }
  }
  if (radars.length >= 2) return;
  const opts = G.rosterDefs(side).filter(d => d.battery && G.avail(side, d.key) > 0 && G.sides[side].pts >= G.buyCost(d) + G.buyCost(DEFS[d.battery[0][0]]) * d.battery[0][1]);
  if (!opts.length || (radars.length && G.sides[side].pts < 600)) return;
  const d = opts[Math.floor(Math.random() * opts.length)];
  for (let t = 0; t < 20; t++) {
    const x = G.ext ? AI.mx(T.WX + 2500 + Math.random() * 4000) : AI.mx(T.WX - 300 - Math.random() * 300), y = T.WY * (0.2 + Math.random() * 0.6);
    if (G.waterAt(x, y) || !G.placeOK(d, x, y) || !G.inDeploy(side, x, y, d)) continue;
    if (G.buy(d.key, side, x, y)) return;
  }
};
{ const up = AI.update; AI.update = function (dt) { up(dt); if (G.phase === 'battle') AI.sams(); }; }

// ---- signals intelligence: an enemy battery radar (or counter-battery radar) that is switched on gives itself away.
// Each side gets a rough fix on the other's radars: a circle somewhere around the real spot, its size set by the
// battle's intelligence confidence (about 0.5–2.5 km across), refreshed every 40 s. Seen radars need no fix.
G.sigint = function (side) {
  const k = '_sig' + side, now = G.time;
  G[k] = G[k] || new Map();
  const conf = typeof UI !== 'undefined' && UI.intel ? UI.intel().conf : 0.5, out = [];
  for (const r of G.units) {
    if (r.side === side || !(G.emitting ? G.emitting(r) : r.alive && !r.mountedIn && (r.def.airRadar || r.def.radar))) continue; // switched-off radars (EMCON) give nothing away
    if (r.visible[side]) continue; // in sight: no circle needed (the fix is kept for when it drops out of sight again)
    // one fix per radar, made when it is first picked up; it then firms up as the intercepts build: the circle shrinks
    // over about four minutes to 40% of its first size and its centre slides with it (the radar always stays inside),
    // so it never jumps about. A radar that moves more than 300 m from where it was fixed is picked up afresh
    let f = G[k].get(r.id);
    if (!f || U.dist(r.x, r.y, f.rx, f.ry) > 300) {
      const err0 = 250 + (1 - conf) * 1000 + Math.random() * 250, a = Math.random() * Math.PI * 2, o = Math.random() * 0.85;
      f = { t0: now, rx: r.x, ry: r.y, err0, ox: Math.cos(a) * o, oy: Math.sin(a) * o, kind: r.def.airRadar ? 'SAM radar' : r.def.radar ? 'Counter-battery radar' : r.def.type === 'boat' ? 'Ship radar' : 'Coastal radar' };
      G[k].set(r.id, f);
    }
    const firm = 1 - 0.6 * U.clamp((now - f.t0) / 240, 0, 1);
    f.err = f.err0 * firm; f.x = f.rx + f.ox * f.err; f.y = f.ry + f.oy * f.err;
    out.push(f);
  }
  return out;
};
