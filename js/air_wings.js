'use strict';
// ---------- later Cold War air wings ----------
// The 1960s Vietnam-era wings (a second wing in the Early Cold War era, after the Korean War one) and the 1980s
// wings. Air-to-air missiles are AA weapons with a missile speed (ms): planes fire them at aircraft they can see.
// Ranges are scaled down with everything else in the game; early missiles were unreliable (the AIM-7E and K-13
// in particular), the 1980s all-aspect ones much less so.
Object.assign(W, {
  // guns
  M61: { n: '20 mm M61 Vulcan', k: 'KE', rg: 450, rh: 600, ap: 1.5, he: 0.8, sup: 18, acc: 0.4, mov: 1, rt: 0.3, am: 500, fwd: true },
  SUU16: { n: '20 mm SUU-16 gun pod', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.8, sup: 18, acc: 0.3, mov: 1, rt: 0.35, am: 300, fwd: true },
  M39_2: { n: '2× 20 mm M39 cannon', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.6, sup: 14, acc: 0.35, mov: 1, rt: 0.4, am: 280, fwd: true },
  M39_4: { n: '4× 20 mm M39 cannon', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.8, sup: 17, acc: 0.34, mov: 1, rt: 0.4, am: 400, fwd: true },
  MK12_2: { n: '2× 20 mm Colt Mk 12', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.6, sup: 14, acc: 0.33, mov: 1, rt: 0.45, am: 200, fwd: true },
  GAU2: { n: '7.62 mm GAU-2 minigun', k: 'SA', rg: 400, rh: 400, he: 0.3, sup: 10, acc: 0.35, mov: 1, rt: 0.3, am: 1500, fwd: true },
  MIG19_GUNS: { n: '3× 30 mm NR-30', k: 'KE', rg: 450, rh: 550, ap: 2, he: 1.1, sup: 18, acc: 0.32, mov: 1, rt: 0.5, am: 210, fwd: true },
  GSH23: { n: '23 mm GSh-23L', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.6, sup: 14, acc: 0.36, mov: 1, rt: 0.3, am: 200, fwd: true },
  // air-to-air missiles
  AIM9B: { n: 'AIM-9B Sidewinder', k: 'AA', rh: 2000, mn: 300, he: 4, sup: 25, acc: 0.22, rt: 6, am: 2, ms: 700 },
  AIM9J: { n: 'AIM-9J Sidewinder', k: 'AA', rh: 2500, mn: 300, he: 4, sup: 25, acc: 0.38, rt: 5, am: 2, ms: 750 },
  AIM9L: { n: 'AIM-9L Sidewinder', k: 'AA', rh: 3000, mn: 300, he: 4.5, sup: 25, acc: 0.6, rt: 5, am: 2, ms: 800 },
  AIM7E: { n: 'AIM-7E Sparrow', k: 'AA', rh: 7000, mn: 800, he: 6, sup: 35, acc: 0.18, rt: 8, am: 4, ms: 900 },
  AIM7F: { n: 'AIM-7F Sparrow', k: 'AA', rh: 9000, mn: 800, he: 6.5, sup: 35, acc: 0.4, rt: 8, am: 4, ms: 950 },
  K13: { n: 'K-13 (AA-2 "Atoll")', k: 'AA', rh: 2000, mn: 300, he: 3.5, sup: 25, acc: 0.2, rt: 6, am: 2, ms: 700 },
  R60: { n: 'R-60 (AA-8 "Aphid")', k: 'AA', rh: 2200, mn: 200, he: 3, sup: 25, acc: 0.42, rt: 5, am: 2, ms: 750 },
  // air-to-ground
  MK82: { n: 'Mk 82 500 lb bombs', k: 'HE', rg: 130, ap: 3, he: 4.2, rad: 26, sup: 60, acc: 0.42, mov: 1, rt: 1.2, am: 6, fwd: true, bomb: true },
  MK82_HVY: { n: 'Mk 82 500 lb bombs', k: 'HE', rg: 130, ap: 3, he: 4.2, rad: 26, sup: 60, acc: 0.42, mov: 1, rt: 0.8, am: 14, fwd: true, bomb: true },
  MK84: { n: 'Mk 84 2,000 lb bombs', k: 'HE', rg: 130, ap: 6, he: 9, rad: 45, sup: 90, acc: 0.42, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  CBU24: { n: 'CBU-24 cluster bombs', k: 'HE', rg: 130, ap: 2, he: 2.4, rad: 60, sup: 60, acc: 0.5, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  LAU3: { n: '2.75-inch FFAR rockets (LAU-3)', k: 'HE', rg: 900, ap: 2, he: 1.2, rad: 14, sup: 32, acc: 0.26, mov: 1, rt: 1.2, sal: 4, si: 0.12, am: 38, fwd: true, rkt: true },
  ZUNI: { n: '5-inch Zuni rockets', k: 'HE', rg: 1000, ap: 4, he: 2.4, rad: 19, sup: 42, acc: 0.3, mov: 1, rt: 1.2, sal: 2, si: 0.2, am: 8, fwd: true, rkt: true },
  UB16: { n: 'S-5 57 mm rockets (UB-16 pods)', k: 'HE', rg: 900, ap: 1.5, he: 1.0, rad: 13, sup: 30, acc: 0.26, mov: 1, rt: 1.2, sal: 4, si: 0.12, am: 32, fwd: true, rkt: true },
});
const jet = (role, o) => plane(role, Object.assign({ hp: 3, alt: 800, turn: 0.38, fuel: 1800 }, o));
const wing = (k, ...wings) => { const d = DEFS[k]; d.wings = wings; d.crew = d.crew || 1; d.swim = 0; d.amph = false; };

// ---- United States, 1960s: Seventh Air Force and Task Force 77 over Vietnam (wing 'ecw-US-vn')
HA2('e_us_f4c', 'F-4C Phantom II', 'US', 'ecw', 'AIR', 165, jet('fighter', { speed: 1400, hp: 4, crew: 2, turn: 0.36, fuel: 2100, weapons: [['SUU16'], ['AIM7E'], ['AIM9B'], ['MK82']] }));
HA2('e_us_f5a', 'F-5A Freedom Fighter', 'US', 'ecw', 'AIR', 120, jet('fighter', { speed: 1200, hp: 2.5, turn: 0.45, fuel: 1500, weapons: [['M39_2'], ['AIM9B'], ['MK82']] }));
HA2('e_us_a37', 'A-37B Dragonfly', 'US', 'ecw', 'AIR', 95, plane('attack', { speed: 700, hp: 3, crew: 2, turn: 0.6, alt: 400, fuel: 1800, weapons: [['GAU2'], ['MK82'], ['LAU3']] }));
HA2('e_us_a4e', 'A-4E Skyhawk', 'US', 'ecw', 'AIR', 120, plane('attack', { speed: 1000, hp: 3, turn: 0.5, alt: 500, fuel: 1800, weapons: [['MK12_2'], ['ZUNI'], ['MK82']] }));
HA2('e_us_a6a', 'A-6A Intruder', 'US', 'ecw', 'AIR', 150, twin('attack', { speed: 1000, hp: 5, crew: 2, turn: 0.4, alt: 500, fuel: 2700, weapons: [['MK82_HVY'], ['CBU24']] }));
HA2('e_us_b57', 'B-57B Canberra', 'US', 'ecw', 'AIR', 135, twin('attack', { speed: 900, hp: 5, crew: 2, turn: 0.38, alt: 500, fuel: 2700, weapons: [['M39_4'], ['MK82'], ['LAU3']] }));
// the Wild Weasels: F-100F "Wild Weasel I" (1965–66), then the F-105F
HA2('e_us_f100f', 'F-100F Super Sabre "Wild Weasel I"', 'US', 'ecw', 'AIR', 150, plane('sead', { speed: 1300, hp: 3, crew: 2, turn: 0.38, alt: 900, fuel: 1800, weapons: [['M39_4'], ['SHRIKE']] }));
HA2('e_us_f105f', 'F-105F Thunderchief "Wild Weasel"', 'US', 'ecw', 'AIR', 175, plane('sead', { speed: 1380, hp: 4, crew: 2, turn: 0.34, alt: 900, fuel: 2100, weapons: [['M61'], ['STDARM'], ['SHRIKE'], ['MK82']] }));
for (const k of ['e_us_f4c', 'e_us_f5a', 'e_us_a37', 'e_us_a4e', 'e_us_a6a', 'e_us_b57', 'e_us_f100f', 'e_us_f105f']) wing(k, 'ecw-US-vn');

// ---- Soviet Union, 1960s: Frontal Aviation (wing 'ecw-SU-vn'); the MiG-17 also flies in the 1953 wing
HA2('e_su_mig19', 'MiG-19S', 'SU', 'ecw', 'AIR', 130, jet('fighter', { speed: 1450, hp: 2.5, turn: 0.42, fuel: 1400, weapons: [['MIG19_GUNS'], ['UB16'], ['FAB250E']] }));
wing('e_su_mig19', 'ecw-SU-vn'); wing('e_su_mig17', 'ecw-SU', 'ecw-SU-vn');

// ---- United States, 1985: USAF in Europe
HA2('c_us_f4e', 'F-4E Phantom II', 'US', 'cw', 'AIR', 175, jet('fighter', { speed: 1450, hp: 4, crew: 2, turn: 0.37, fuel: 2100, weapons: [['M61'], ['AIM7F'], ['AIM9J'], ['MK82']] }));
HA2('c_us_f5e', 'F-5E Tiger II', 'US', 'cw', 'AIR', 130, jet('fighter', { speed: 1300, hp: 2.5, turn: 0.5, fuel: 1500, weapons: [['M39_2'], ['AIM9J'], ['MK82']] }));
HA2('c_us_f111f', 'F-111F Aardvark', 'US', 'cw', 'AIR', 210, twin('bomber', { speed: 1450, hp: 5, crew: 2, turn: 0.32, alt: 600, fuel: 3000, weapons: [['MK84'], ['CBU24']] }));
HA2('c_us_f4g', 'F-4G Phantom II "Wild Weasel V"', 'US', 'cw', 'AIR', 200, plane('sead', { speed: 1450, hp: 4, crew: 2, turn: 0.37, alt: 900, fuel: 2100, weapons: [['HARM'], ['SHRIKE'], ['AIM7F']] }));
for (const k of ['c_us_f4e', 'c_us_f5e', 'c_us_f111f', 'c_us_f4g']) wing(k, 'cw-US');

// ---- Soviet Union, 1985
HA2('c_su_mig21bis', 'MiG-21bis', 'SU', 'cw', 'AIR', 150, jet('fighter', { speed: 1500, hp: 2.5, turn: 0.45, fuel: 1400, weapons: [['GSH23'], ['R60'], ['K13'], ['UB16'], ['FAB250E']] }));
wing('c_su_mig21bis', 'cw-SU');

// the 1952 wing keeps its Korean War aircraft only
Object.assign(ORB.AIR_META, {
  'ecw-US-vn': [1967, 'Seventh Air Force (Vietnam, 1967)', 'Phantoms and Freedom Fighters, B-57 and A-37 attack aircraft, and F-100F and F-105F Wild Weasels hunting SAM radars with Shrike and Standard anti-radiation missiles.'],
  'ecw-SU-vn': [1965, 'VVS Frontal Aviation Division (1965)', 'MiG-17 and MiG-19 fighter-bombers.'],
  'cw-US': [1985, 'USAF in Europe (1985)', 'F-4E Phantoms, F-5E aggressors, F-111F strike bombers, and F-4G Wild Weasel V with HARM missiles.'],
  'cw-SU': [1985, 'VVS Frontal Aviation (1985)', 'MiG-21bis fighter-bombers.'],
});
ORB.AIR_META['ecw-US'][2] = ORB.AIR_META['ecw-US'][2].replace(/ From 1965.*$/, '');
// land-based only: the carrier planes fly in the carrier air wings (carriers.js)
ORB.AIR_META['ecw-US'][1] = ORB.AIR_META['ecw-US'][1].replace(' & Task Force 77', '');
ORB.AIR_META['ecw-US'][2] = 'Sabres and Thunderjets, and B-26 night intruders.';
