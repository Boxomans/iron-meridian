'use strict';
// ---------- fuel for ground vehicles, and the rear areas' own resupply of air defence ----------
// Engined ground vehicles carry a tank good for their real road range; cross-country driving burns about 1.6× as
// much, and engines idling burn a little (gas turbines, like the Abrams', a lot more). A vehicle that runs dry stops
// where it is until a supply truck or depot within 200 m refuels it (fuel is drawn from the same supply as ammo).
// Over a battle this rarely bites for postwar vehicles; WW1 tanks (35–60 km) and the thirstiest WW2 and 1950s
// designs (Tiger, M48, Centurion) can run short on a long battle.
const FUEL = { OFFROAD: 1.6, LOW: 0.2, REFILL: 0.03 /* of a tank a second */ };
// road range in km, or 0 for units that don't use fuel this way (infantry, horses, aircraft, boats, emplacements)
FUEL.range = function (d) {
  if (d._fr != null) return d._fr;
  let r = 0;
  if (d.type !== 'inf' && d.type !== 'heli' && d.type !== 'boat' && !d.plane && !d.balloon && !d.static && d.speed > 0 && !G.EARLY_ERAS.has(d.era)) {
    const wheel = d.move === 'wheel';
    r = ({ ww1: wheel ? 150 : 45, ww2: wheel ? 300 : 180, ecw: wheel ? 450 : 300, cw: wheel ? 600 : 450 })[d.era] || (wheel ? 500 : 350);
    const n = d.name;
    if (/Mark (I|II|IV|V)\b|Whippet/.test(n)) r = /Whippet/.test(n) ? 130 : 56;
    else if (/Renault FT|FT-17/.test(n)) r = 35;
    else if (/A7V|St\.? Chamond|Schneider CA/.test(n)) r = 60;
    else if (/King Tiger|Tiger II/.test(n)) r = 120;
    else if (/Tiger/.test(n)) r = 110;
    else if (/Panther/.test(n)) r = 200;
    else if (/Sherman|M4A/.test(n)) r = 190;
    else if (/T-34/.test(n)) r = 300;
    else if (/M48/.test(n) && d.era === 'ecw') r = 160;
    else if (/Centurion/.test(n)) r = 190;
    else if (/Abrams|M1A1|M1IP|M1 /.test(n)) r = 425;
  }
  return (d._fr = r);
};
// idle burn, in tanks an hour
FUEL.idle = d => /Abrams|M1A1|M1IP|M1 |T-80/.test(d.name) ? 0.03 : 0.01;
FUEL.get = u => (u.fuel == null ? (u.fuel = 1) : u.fuel);
FUEL.low = u => FUEL.range(u.def) > 0 && FUEL.get(u) < FUEL.LOW;
// burning it: every step, by distance driven and time idling
{
  const step = G.step;
  G.step = function (dt) {
    step(dt);
    if (G.phase !== 'battle') return;
    for (const u of G.units) {
      if (!u.alive || u.mountedIn) continue;
      const R = FUEL.range(u.def);
      if (!R) continue;
      const f = FUEL.get(u);
      if (u._fx != null && f > 0) {
        const dd = Math.min(200, Math.hypot(u.x - u._fx, u.y - u._fy));
        const onRoad = T.typeAt(u.x, u.y) === T.ROAD;
        u.fuel = Math.max(0, f - dd / (R * 1000) * (onRoad ? 1 : FUEL.OFFROAD) - FUEL.idle(u.def) * dt / 3600);
        if (u.fuel <= 0 && f > 0 && u.side === G.player) G.msg(`${u.def.name} is out of fuel`);
      }
      u._fx = u.x; u._fy = u.y;
    }
  };
}
// a dry vehicle doesn't move
{
  const mf = Path.moveFactor;
  Path.moveFactor = function (u) { const m = mf(u); return FUEL.range(u.def) && FUEL.get(u) <= 0 ? m * 0.001 : m; };
}
// low fuel sends a unit to resupply, like low ammo
{
  const ns = L.needsSup;
  L.needsSup = u => ns(u) || FUEL.low(u);
}
{
  const st = G.supplyTick;
  G.supplyTick = function () {
    st();
    // refuelling from trucks and depots within 200 m (a full tank costs 4 supply for tracks, 2 for wheels)
    for (const su of G.units) {
      if (!su.alive || su.mountedIn || su.supply <= 0) continue;
      for (const u of G.units) {
        if (u === su || !u.alive || u.mountedIn || u.side !== su.side || !FUEL.range(u.def) || FUEL.get(u) >= 0.999) continue;
        if (U.dist(su.x, su.y, u.x, u.y) > 200) continue;
        const per = u.def.move === 'wheel' ? 2 : 4, add = Math.min(FUEL.REFILL, 1 - u.fuel, su.supply / per);
        if (add <= 0) break;
        u.fuel += add; su.supply = Math.max(0, su.supply - add * per);
      }
    }
    // air defence out in the rear areas, beyond the reach of supply trucks, is restocked from behind at its real
    // reload pace: missile launchers one round each `reload` seconds (Hawk ~100 s, SA-2 ~10 min), shoulder-launched
    // teams a missile every 90 s, guns a full load in two minutes
    if (!G.ext) return;
    for (const u of G.units) {
      if (!u.alive || u.mountedIn || !FUEL.rearAA(u)) continue;
      for (const ws of u.weapons) {
        if (ws.ammo >= ws.max) { ws.rr = 0; continue; }
        const per = FUEL.rearPer(ws);
        ws.rr = (ws.rr || 0) + 1 / per;
        if (ws.rr >= 1) { const n = Math.min(ws.max - ws.ammo, Math.floor(ws.rr)); ws.ammo += n; ws.rr -= n; }
      }
    }
  };
}
// rear-area air defence: off the map, restocked from behind every rearPer seconds a round
FUEL.rearAA = u => !!G.ext && u.def.cat === 'AA' && !A.onMap(u.x, u.y);
FUEL.rearPer = ws => ws.w.reload || (ws.w.ms ? 90 : 120 / Math.max(1, ws.max));
// seconds until the next round arrives (null when full)
FUEL.rearNext = ws => ws.ammo >= ws.max ? null : Math.max(0, Math.ceil((1 - (ws.rr || 0)) * FUEL.rearPer(ws)));
