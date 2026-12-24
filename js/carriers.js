'use strict';
// ---------- aircraft carriers ----------
// A carrier is a warship that is also an airfield (def.airfield + def.carrier): it is placed in the rear water area
// like other warships, its planes park on its deck and move with it, take off from it and land back on it. Naval
// aircraft (def.navy) are based on a carrier when there is one, land-based aircraft on an airfield. Each carrier
// comes in its own task group orbat with its escorts (destroyers and a guided-missile destroyer: in 1944, before
// guided missiles, an anti-aircraft cruiser) and its air group.
SHIP.DDG = Object.assign({}, SHIP.DD, { hp: 30, crew: 330 });
SHIP.CV = { hp: 140, armor: [3, 3, 3, 2], speed: 55, crew: 2600, stealth: 0.15 };
NG('N5IN54', '5-inch/54 Mk 42 guns', 127, 2); NG('N5IN54_45', '5-inch/54 Mk 45 gun', 127, 1);
Object.assign(W, {
  AA3IN50: { n: '3-inch/50 twin AA guns', k: 'AA', rh: 4000, he: 1.6, sup: 25, acc: 0.18, rt: 1.5, am: 160 },
  TERRIER: { n: 'RIM-2 Terrier', k: 'AA', rh: 12000, mn: 1500, he: 7, sup: 35, acc: 0.4, rt: 12, am: 6, ms: 900 },
  TARTAR: { n: 'RIM-24 Tartar', k: 'AA', rh: 9000, mn: 1000, he: 6, sup: 32, acc: 0.45, rt: 8, am: 6, ms: 850 },
  SM2MR: { n: 'RIM-66 Standard SM-2MR', k: 'AA', rh: 14000, mn: 1000, he: 7, sup: 38, acc: 0.65, rt: 6, am: 8, ms: 1000 },
  SEASPARROW: { n: 'RIM-7 Sea Sparrow', k: 'AA', rh: 4500, mn: 500, he: 5, sup: 30, acc: 0.55, rt: 6, am: 8, ms: 800 },
  PHALANX: { n: 'Phalanx CIWS', k: 'AA', rh: 1200, he: 1.2, sup: 20, acc: 0.5, rt: 0.3, am: 300 },
  PHOENIX: { n: 'AIM-54 Phoenix', k: 'AA', rh: 18000, mn: 1500, he: 8, sup: 45, acc: 0.45, rt: 10, am: 2, ms: 1300 },
});
const carrier = (key, name, era, cost, weapons) => {
  H(key, name, 'US', era, 'NAV', cost, Object.assign({ type: 'boat', optics: OP.good, warship: 'CV', swim: 0, airfield: true, carrier: true }, SHIP.CV, { weapons }));
  const d = DEFS[key]; d.amph = false; d.cvg = true;
};
const escort = (key, name, era, cls, cost, gun, extra) => { ship(key, name, 'US', era, cls, cost, gun, extra); DEFS[key].cvg = true; };

// ---- 1944: Essex, Fletchers and an Atlanta AA cruiser; Hellcats, Helldivers and Avengers
carrier('w2us_cv', 'Essex-class aircraft carrier', 'ww2', 420, [['N5IN38'], ['N5IN38_D'], ['BOFORS40'], ['BOFORS40'], ['OERLIKON2']]);
escort('w2us_claa', 'Atlanta-class AA cruiser', 'ww2', 'CL', 220, 'N5IN38', [['BOFORS40'], ['BOFORS40'], ['OERLIKON2']]);
HA2('w2us_f6f', 'F6F-5 Hellcat', 'US', 'ww2', 'AIR', 85, fb({ speed: 610, hp: 3.5, turn: 0.6, weapons: [['M2_6'], ['HVAR'], ['ANM64']] }));
HA2('w2us_sb2c', 'SB2C-4 Helldiver', 'US', 'ww2', 'AIR', 90, plane('attack', { speed: 470, hp: 4, crew: 2, turn: 0.5, alt: 400, fuel: 1800, weapons: [['M2_NOSE'], ['ANM65'], ['M2_TUR']] }));
HA2('w2us_tbm', 'TBM-3 Avenger', 'US', 'ww2', 'AIR', 90, plane('bomber', { speed: 440, hp: 5, crew: 3, turn: 0.45, alt: 400, fuel: 2100, weapons: [['M2_NOSE'], ['ANM64'], ['M2_TUR']] }));

// ---- 1950s: a modernised Essex, Gearing destroyers and USS Gyatt, the first guided-missile destroyer (1956)
carrier('e_us_cv', 'Essex-class aircraft carrier (SCB-27A)', 'ecw', 440, [['N5IN38'], ['N5IN38_D'], ['AA3IN50'], ['AA3IN50']]);
escort('e_us_dd', 'Gearing-class destroyer', 'ecw', 'DD', 150, 'N5IN38', [['AA3IN50']]);
escort('e_us_ddg', 'USS Gyatt (DDG-712)', 'ecw', 'DDG', 190, 'N5IN38', [['TERRIER']]);

// ---- 1960s: Kitty Hawk, FRAM I Gearings and a Charles F. Adams; Phantoms, Skyhawks and Intruders
carrier('e_us_cv63', 'Kitty Hawk-class aircraft carrier', 'ecw', 480, [['TERRIER'], ['TERRIER']]);
escort('e_us_dd2', 'Gearing-class destroyer (FRAM I)', 'ecw', 'DD', 155, 'N5IN38', []);
escort('e_us_ddg2', 'Charles F. Adams-class guided-missile destroyer', 'ecw', 'DDG', 210, 'N5IN54', [['TARTAR']]);
HA2('e_us_f4b', 'F-4B Phantom II', 'US', 'ecw', 'AIR', 165, jet('fighter', { speed: 1400, hp: 4, crew: 2, turn: 0.36, fuel: 2100, weapons: [['AIM7E'], ['AIM9B'], ['MK82']] }));

// ---- 1985: Nimitz, Spruances and a Kidd; Tomcats, Hornets, Intruders and Corsair IIs
carrier('c_us_cvn', 'Nimitz-class aircraft carrier', 'cw', 520, [['SEASPARROW'], ['PHALANX'], ['PHALANX']]);
escort('c_us_dd', 'Spruance-class destroyer', 'cw', 'DD', 230, 'N5IN54_45', [['SEASPARROW'], ['PHALANX']]);
escort('c_us_ddg', 'Kidd-class guided-missile destroyer', 'cw', 'DDG', 280, 'N5IN54_45', [['SM2MR'], ['PHALANX']]);
HA2('c_us_f14a', 'F-14A Tomcat', 'US', 'cw', 'AIR', 220, jet('fighter', { speed: 1500, hp: 4.5, crew: 2, turn: 0.4, fuel: 2400, weapons: [['M61'], ['PHOENIX'], ['AIM7F'], ['AIM9L']] }));
HA2('c_us_f18a', 'F/A-18A Hornet', 'US', 'cw', 'AIR', 190, jet('fighter', { speed: 1400, hp: 3.5, turn: 0.48, fuel: 1800, weapons: [['M61'], ['AIM7F'], ['AIM9L'], ['MK82']] }));
HA2('c_us_a6e', 'A-6E Intruder', 'US', 'cw', 'AIR', 160, twin('attack', { speed: 1000, hp: 5, crew: 2, turn: 0.4, alt: 500, fuel: 2700, weapons: [['MK82_HVY'], ['CBU24']] }));
// Iron Hand: the Navy's anti-radar strikes, flown off the carriers with Shrike (Vietnam) and HARM (1980s)
HA2('e_us_a4e_ih', 'A-4E Skyhawk "Iron Hand"', 'US', 'ecw', 'AIR', 140, plane('sead', { speed: 1000, hp: 3, turn: 0.5, alt: 800, fuel: 1800, weapons: [['MK12_2'], ['SHRIKE'], ['MK82']] }));
HA2('c_us_a7e_ih', 'A-7E Corsair II "Iron Hand"', 'US', 'cw', 'AIR', 175, plane('sead', { speed: 1000, hp: 3.5, turn: 0.45, alt: 800, fuel: 2100, weapons: [['M61'], ['HARM'], ['MK82']] }));
HA2('c_us_a7e', 'A-7E Corsair II', 'US', 'cw', 'AIR', 140, plane('attack', { speed: 1000, hp: 3.5, turn: 0.45, alt: 500, fuel: 2100, weapons: [['M61'], ['MK82'], ['ZUNI']] }));

// the air groups: carrier planes fly in the task group's wing (and Korea's and Vietnam's carrier planes in those wings too)
const navy = (k, ...wings) => { const d = DEFS[k]; d.navy = true; d.wings = wings; d.crew = d.crew || 1; d.swim = 0; d.amph = false; };
for (const k of ['w2us_f6f', 'w2us_sb2c', 'w2us_tbm']) navy(k, 'cvg-ww2-US');
for (const k of ['e_us_f9f', 'e_us_f4u', 'e_us_ad']) navy(k, 'cvg-ecw50-US');
for (const k of ['e_us_a4e', 'e_us_a4e_ih', 'e_us_a6a']) navy(k, 'cvg-ecw60-US');
navy('e_us_f4b', 'cvg-ecw60-US');
for (const k of ['c_us_f14a', 'c_us_f18a', 'c_us_a6e', 'c_us_a7e', 'c_us_a7e_ih']) navy(k, 'cvg-cw-US');

ORB.CVG = [
  ['cvg-ww2-US', 'ww2', 1944, 'Task Group 38.3 (Leyte Gulf, 1944)', 'An Essex-class carrier with its air group of Hellcat fighters, Helldiver dive bombers and Avenger torpedo bombers, screened by Fletcher destroyers and an Atlanta-class anti-aircraft cruiser (guided-missile destroyers were still years away).',
    [['w2us_cv', 1], ['w2us_dd', 3], ['w2us_claa', 1]]],
  ['cvg-ecw50-US', 'ecw', 1957, 'Carrier Task Group, Sixth Fleet (1957)', 'A modernised Essex-class carrier flying Panthers, Corsairs and Skyraiders, screened by Gearing destroyers and USS Gyatt, the first guided-missile destroyer, with Terrier missiles.',
    [['e_us_cv', 1], ['e_us_dd', 3], ['e_us_ddg', 1]]],
  ['cvg-ecw60-US', 'ecw', 1967, 'Task Force 77 Carrier Group (Yankee Station, 1967)', 'A Kitty Hawk-class carrier with F-4B Phantoms, A-4E Skyhawks and A-6A Intruders, screened by FRAM Gearing destroyers and a Charles F. Adams guided-missile destroyer with Tartar missiles.',
    [['e_us_cv63', 1], ['e_us_dd2', 3], ['e_us_ddg2', 1]]],
  ['cvg-cw-US', 'cw', 1985, 'Carrier Battle Group (1985)', 'A Nimitz-class carrier with F-14A Tomcats, F/A-18A Hornets, A-6E Intruders and A-7E Corsair IIs, screened by Spruance destroyers and a Kidd-class guided-missile destroyer with Standard missiles.',
    [['c_us_cvn', 1], ['c_us_dd', 3], ['c_us_ddg', 1]]],
];
{
  const support = ORB.support;
  ORB.support = function () {
    if (ORB._sup) return ORB._sup;
    const out = support.call(this);
    for (const [id, era, year, name, desc, ships] of ORB.CVG) {
      const planes = HIST.filter(d => d.plane && (d.wings || []).includes(id)), sup = HIST.filter(d => d.supBoat && d.era === era);
      // the ships (sea list) and the carrier's air wing (air list, apart from the land-based wings) are separate orbats
      const nation = DEFS[ships[0][0]].nation;
      out.push({ id, kind: 'navy', name, nation, era, year, builtin: true,
        desc: `${desc} The ships only: add its carrier air wing from the Air list for the planes. Placed in the rear water area only, so on dry maps it goes unused.`,
        units: ships.concat(sup.map(d => [d.key, 2])) });
      if (planes.length) out.push({ id: id.replace('cvg-', 'cvw-'), kind: 'air', carrierWing: true, name: 'Carrier Air Wing — ' + name.replace(/ Carrier Group| Carrier Battle Group| Carrier Task Group,?/, '').trim(), nation, era, year, builtin: true,
        desc: `Two of each aircraft (${planes.map(d => d.name).join(', ')}). They fly only from a carrier: add the ${name} from the Sea list (if there's no carrier they use an airfield if the side has one).`,
        units: planes.map(d => [d.key, 2]) });
    }
    return out;
  };
}

// naval planes are based on a carrier when there is one, land-based ones on an airfield (either, if that's all there is)
{
  const fields = A.fields;
  A.fields = function (side, def) {
    const all = fields(side);
    if (!def || !def.plane) return all;
    // land-based planes never use a carrier; carrier planes use a carrier, or an airfield when there is none
    const pref = all.filter(f => !!f.def.carrier === !!def.navy);
    return def.navy && !pref.length ? all : pref;
  };
  // parked on the flight deck, in two rows along it, moving with the ship
  const slotPos = A.slotPos;
  A.slotPos = function (u) {
    const f = u.pl.field;
    if (!f.def.carrier) return slotPos(u);
    const h = f.heading || 0, s = u.pl.slot, al = ((s % 8) - 3.5) * 30, sd = (Math.floor(s / 8) % 2 ? 1 : -1) * 11;
    u.x = f.x + Math.cos(h) * al - Math.sin(h) * sd; u.y = f.y + Math.sin(h) * al + Math.cos(h) * sd; u.heading = h;
  };
  // every frame, in every phase (planes don't tick during deployment): planes parked on a carrier stay on its deck
  A.deckSync = function () {
    for (const u of G.units) if (u.alive && u.pl && u.pl.state === 'park' && u.pl.field && u.pl.field.alive && u.pl.field.def.carrier && u.pl.slot != null) A.slotPos(u);
  };
}
