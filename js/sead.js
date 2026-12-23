'use strict';
// ---------- Wild Weasels: suppression of enemy air defences (SEAD) ----------
// Anti-radiation missiles (arm: true) home on a radar's own emissions: they need no one to have seen the radar, only
// that it is switched on (battery radars and counter-battery radars always are) and within range of the launching
// aircraft with a line to it. Nothing in the game can shoot a missile down, so an ARM in flight always arrives; what
// decides it is its accuracy (the early Shrike was poor, the Standard ARM much better).
// Ranges are scaled like the SAMs: the Shrike (9 km) is outranged by the SA-2 (16 km), as it was over Vietnam; the
// Standard ARM (16 km) matches it.
Object.assign(W, {
  SHRIKE: { n: 'AGM-45 Shrike (anti-radiation)', k: 'HE', rg: 9000, ap: 2, he: 5, rad: 20, sup: 50, acc: 0.45, mov: 1, rt: 6, am: 2, ms: 650, arm: true },
  STDARM: { n: 'AGM-78 Standard ARM (anti-radiation)', k: 'HE', rg: 16000, ap: 2, he: 7, rad: 24, sup: 60, acc: 0.62, mov: 1, rt: 8, am: 2, ms: 800, arm: true },
});
// the 1965–66 Wild Weasels, in the US 1950s–60s air wing
HA2('e_us_f100f', 'F-100F Super Sabre "Wild Weasel I"', 'US', 'ecw', 'AIR', 150, plane('sead', { speed: 1300, hp: 3, crew: 2, turn: 0.38, alt: 900, fuel: 1800, weapons: [['M2_20'], ['SHRIKE']] }));
HA2('e_us_f105f', 'F-105F Thunderchief "Wild Weasel"', 'US', 'ecw', 'AIR', 175, plane('sead', { speed: 1380, hp: 4, crew: 2, turn: 0.34, alt: 900, fuel: 2100, weapons: [['M2_20'], ['STDARM'], ['SHRIKE'], ['ANM65_E']] }));
for (const k of ['e_us_f100f', 'e_us_f105f']) { const d = DEFS[k]; d.swim = 0; d.amph = false; }
if (ORB.AIR_META && ORB.AIR_META['ecw-US']) ORB.AIR_META['ecw-US'][2] += ' From 1965, F-100F and F-105F Wild Weasels hunting SAM radars with Shrike and Standard anti-radiation missiles.';

// an emitter an ARM can home on
G.emitting = e => e.alive && !e.mountedIn && !!(e.def.airRadar || e.def.radar);
{
  const canHit = Unit.prototype.canHit, pick = Unit.prototype.pickTarget;
  Unit.prototype.canHit = function (w, tg, d) {
    if (w.arm) return !tg.airborne && G.emitting(tg) && d <= w.rg;
    return canHit.call(this, w, tg, d);
  };
  // ARMs pick the nearest enemy radar in range with a line to it, seen or not; everything else as before
  Unit.prototype.pickTarget = function (s) {
    if (!s.w.arm) return pick.call(this, s);
    let best = null, bd = Infinity;
    for (const e of G.units) {
      if (e.side === this.side || !G.emitting(e)) continue;
      const d = U.dist(this.x, this.y, e.x, e.y);
      if (d > s.w.rg || d >= bd) continue;
      if (!LOS.between(this, e)) continue;
      bd = d; best = e;
    }
    return best;
  };
}
// a Wild Weasel's bombs go after air defence first: SAM sites and radars score far above anything else
{
  const value = G.value;
  G.value = function (w, e) {
    const v = value(w, e);
    return v > 0 && G._seadShooter && (e.def.airRadar || (e.def.tel && e.def.samSys) || e.def.cat === 'AA') ? v * 4 : v;
  };
  const pt = A.pickTarget;
  A.pickTarget = function (u) { G._seadShooter = u.def.role === 'sead'; try { return pt(u); } finally { G._seadShooter = false; } };
}
// the unit panel's line about what the plane does
{
  const rows = A.rows;
  A.rows = function (u) {
    const h = rows(u);
    return u.def.role === 'sead' ? h.replace('<div class="row dim">.', '<div class="row dim">Wild Weasel: fires anti-radiation missiles at any enemy radar in range (seen or not), and bombs air defence first.') : h;
  };
}
