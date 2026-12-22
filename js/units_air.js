'use strict';
// ======================= AIRCRAFT =======================
// Planes are flying units (type 'heli' with plane: true, so air defence, spotting and line of sight treat them as
// aircraft) that live at an airfield: they take off, fly to where they are sent and circle there, go after enemy
// aircraft that come near, bomb ground targets if they carry bombs, and fly home to refuel and rearm when low on
// fuel or ammunition. Their behaviour is in air.js. Each orbat brings its nation's planes, an airfield and AA guns.
Object.assign(W, {
  // fixed guns firing forward through the propeller (fwd: they only bear where the nose points)
  VICK_SYN2: { n: 'Twin Vickers (synchronised)', k: 'SA', rg: 350, rh: 400, he: 0.32, sup: 12, acc: 0.34, mov: 1, rt: 0.5, am: 500, fwd: true },
  VICK_SYN1: { n: 'Vickers (synchronised)', k: 'SA', rg: 350, rh: 400, he: 0.3, sup: 10, acc: 0.32, mov: 1, rt: 0.7, am: 400, fwd: true },
  LEWIS_WING: { n: 'Lewis gun (over-wing mount)', k: 'SA', rg: 350, rh: 400, he: 0.28, sup: 10, acc: 0.3, mov: 1, rt: 0.8, am: 200, fwd: true },
  SPANDAU2: { n: 'Twin LMG 08/15 "Spandau"', k: 'SA', rg: 350, rh: 400, he: 0.32, sup: 12, acc: 0.34, mov: 1, rt: 0.5, am: 500, fwd: true },
  SPANDAU1: { n: 'LMG 08/15 "Spandau"', k: 'SA', rg: 350, rh: 400, he: 0.3, sup: 10, acc: 0.32, mov: 1, rt: 0.7, am: 400, fwd: true },
  // observers' flexible guns: fire all round
  LEWIS_OBS: { n: "Observer's Lewis gun", k: 'SA', rg: 300, rh: 400, he: 0.26, sup: 9, acc: 0.24, mov: 1, rt: 0.9, am: 300 },
  PARA14: { n: "Observer's Parabellum MG14", k: 'SA', rg: 300, rh: 400, he: 0.26, sup: 9, acc: 0.24, mov: 1, rt: 0.9, am: 300 },
  // bombs: released when the target passes under the nose (bomb: true)
  BOMB112: { n: '112 lb HE bombs', k: 'HE', rg: 120, he: 2.6, rad: 16, sup: 45, acc: 0.35, mov: 1, rt: 2.5, am: 4, fwd: true, bomb: true },
  BOMB20: { n: 'Cooper 20 lb bombs', k: 'HE', rg: 100, he: 1.1, rad: 10, sup: 30, acc: 0.4, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  BOMB_FR: { n: 'Michelin 40 kg bombs', k: 'HE', rg: 120, he: 2.2, rad: 14, sup: 40, acc: 0.35, mov: 1, rt: 2.2, am: 6, fwd: true, bomb: true },
  PUW12: { n: 'P.u.W. 12.5 kg bombs', k: 'HE', rg: 100, he: 1.1, rad: 10, sup: 30, acc: 0.4, mov: 1, rt: 1.5, am: 6, fwd: true, bomb: true },
  PUW50: { n: 'P.u.W. 50 kg bombs', k: 'HE', rg: 120, he: 2.8, rad: 17, sup: 45, acc: 0.35, mov: 1, rt: 2.2, am: 8, fwd: true, bomb: true },
  BOMB_RU: { n: '80 kg bombs', k: 'HE', rg: 120, he: 3.2, rad: 18, sup: 50, acc: 0.32, mov: 1, rt: 2.5, am: 8, fwd: true, bomb: true },
  // anti-aircraft guns: shrapnel bursts at height ("Archie")
  AA13PDR: { n: 'QF 13-pdr 9 cwt AA', k: 'AA', rh: 3500, he: 1.4, sup: 25, acc: 0.14, rt: 3.5, am: 80 },
  KFLAK77: { n: '7.7 cm K-Flak', k: 'AA', rh: 3500, he: 1.4, sup: 25, acc: 0.14, rt: 3.5, am: 80 },
  AA75FR: { n: '75 mm mle 1913 auto-canon', k: 'AA', rh: 3800, he: 1.4, sup: 25, acc: 0.15, rt: 3, am: 80 },
  LENDER76: { n: '76 mm Lender AA gun', k: 'AA', rh: 3500, he: 1.4, sup: 25, acc: 0.13, rt: 3.5, am: 80 },
});
// machine guns on the ground can fire at low aircraft too
for (const k of ['VICKERS', 'MG08', 'HOTCHKISS', 'MAXIM10', 'M1917MG']) if (W[k]) W[k].rh = 500;
for (const k of ['LEWIS', 'MG0815', 'CHAUCHAT', 'BAR1918']) if (W[k]) W[k].rh = 400;

const AIRH = [];
const HA2 = (key, name, nation, era, cat, cost, o) => { H(key, name, nation, era, cat, cost, o); AIRH.push(DEFS[key]); };
// role: fighter (hunts aircraft), bomber / attack (bombs and strafes ground targets), recon (spots: exceptional optics, flies high)
// speed km/h, turn rad/s, alt cruising height m, fuel seconds of flight
const plane = (role, o) => Object.assign({ type: 'heli', plane: true, role, armor: A0, hp: 2, optics: OP.good, stealth: 1, crew: 1, fuel: 1500, alt: 300, turn: 0.9 }, o);
const two = (role, o) => plane(role, Object.assign({ hp: 3, crew: 2, turn: 0.6 }, o));

// ---- WW1: United Kingdom (RFC / RAF)
HA2('w1uk_camel', 'Sopwith Camel', 'UK', 'ww1', 'AIR', 40, plane('fighter', { speed: 185, turn: 1.15, fuel: 1350, weapons: [['VICK_SYN2']] }));
HA2('w1uk_se5a', 'RAF S.E.5a', 'UK', 'ww1', 'AIR', 42, plane('fighter', { speed: 210, turn: 0.9, weapons: [['VICK_SYN1'], ['LEWIS_WING']] }));
HA2('w1uk_bristol', 'Bristol F.2b Fighter', 'UK', 'ww1', 'AIR', 46, two('fighter', { speed: 198, turn: 0.85, weapons: [['VICK_SYN1'], ['LEWIS_OBS']] }));
HA2('w1uk_dh4', 'Airco DH.4', 'UK', 'ww1', 'AIR', 50, two('bomber', { speed: 200, hp: 3.5, alt: 350, fuel: 1800, weapons: [['BOMB112'], ['VICK_SYN1'], ['LEWIS_OBS']] }));
HA2('w1uk_re8', 'RAF R.E.8', 'UK', 'ww1', 'AIR', 32, two('recon', { speed: 165, alt: 450, optics: OP.exc, fuel: 1950, weapons: [['BOMB20'], ['VICK_SYN1'], ['LEWIS_OBS']] }));
// ---- Germany (Luftstreitkräfte)
HA2('w1de_dvii', 'Fokker D.VII', 'DE', 'ww1', 'AIR', 42, plane('fighter', { speed: 190, turn: 1.0, weapons: [['SPANDAU2']] }));
HA2('w1de_albatros', 'Albatros D.V', 'DE', 'ww1', 'AIR', 38, plane('fighter', { speed: 185, turn: 0.95, weapons: [['SPANDAU2']] }));
HA2('w1de_dr1', 'Fokker Dr.I', 'DE', 'ww1', 'AIR', 40, plane('fighter', { speed: 165, turn: 1.25, fuel: 1200, weapons: [['SPANDAU2']] }));
HA2('w1de_halb', 'Halberstadt CL.II', 'DE', 'ww1', 'AIR', 44, two('attack', { speed: 165, turn: 0.8, alt: 150, weapons: [['PUW12'], ['SPANDAU1'], ['PARA14']] }));
HA2('w1de_j1', 'Junkers J.I (armoured)', 'DE', 'ww1', 'AIR', 52, two('attack', { speed: 155, turn: 0.5, hp: 6, alt: 120, weapons: [['PUW12'], ['SPANDAU2'], ['PARA14']] }));
HA2('w1de_rumpler', 'Rumpler C.IV', 'DE', 'ww1', 'AIR', 34, two('recon', { speed: 170, alt: 500, optics: OP.exc, fuel: 1950, weapons: [['PUW12'], ['SPANDAU1'], ['PARA14']] }));
HA2('w1de_gotha', 'Gotha G.V', 'DE', 'ww1', 'AIR', 60, two('bomber', { speed: 140, turn: 0.4, hp: 7, crew: 3, alt: 450, fuel: 2250, weapons: [['PUW50'], ['PARA14'], ['PARA14']] }));
// ---- France (Aéronautique Militaire)
HA2('w1fr_spad', 'SPAD S.XIII', 'FR', 'ww1', 'AIR', 42, plane('fighter', { speed: 215, turn: 0.85, weapons: [['VICK_SYN2']] }));
HA2('w1fr_nieu', 'Nieuport 17', 'FR', 'ww1', 'AIR', 36, plane('fighter', { speed: 165, turn: 1.1, weapons: [['LEWIS_WING']] }));
HA2('w1fr_breguet', 'Breguet 14 B2', 'FR', 'ww1', 'AIR', 50, two('bomber', { speed: 185, hp: 3.5, alt: 350, fuel: 1800, weapons: [['BOMB_FR'], ['VICK_SYN1'], ['LEWIS_OBS']] }));
HA2('w1fr_salmson', 'Salmson 2 A2', 'FR', 'ww1', 'AIR', 34, two('recon', { speed: 185, alt: 450, optics: OP.exc, fuel: 1950, weapons: [['VICK_SYN1'], ['LEWIS_OBS']] }));
// ---- United States (Air Service, AEF)
HA2('w1us_spad', 'SPAD S.XIII (94th Aero)', 'US', 'ww1', 'AIR', 42, plane('fighter', { speed: 215, turn: 0.85, weapons: [['VICK_SYN2']] }));
HA2('w1us_nieu28', 'Nieuport 28', 'US', 'ww1', 'AIR', 36, plane('fighter', { speed: 195, turn: 1.0, weapons: [['VICK_SYN2']] }));
HA2('w1us_dh4', 'Liberty DH-4', 'US', 'ww1', 'AIR', 50, two('bomber', { speed: 200, hp: 3.5, alt: 350, fuel: 1800, weapons: [['BOMB112'], ['VICK_SYN1'], ['LEWIS_OBS']] }));
HA2('w1us_salmson', 'Salmson 2 A2 (1st Aero)', 'US', 'ww1', 'AIR', 34, two('recon', { speed: 185, alt: 450, optics: OP.exc, fuel: 1950, weapons: [['VICK_SYN1'], ['LEWIS_OBS']] }));
// ---- Russia (Imperial Air Service)
HA2('w1ru_nieu', 'Nieuport 17 (Imperial Russian)', 'RU', 'ww1', 'AIR', 36, plane('fighter', { speed: 165, turn: 1.1, weapons: [['LEWIS_WING']] }));
HA2('w1ru_anatra', 'Anatra DS', 'RU', 'ww1', 'AIR', 30, two('recon', { speed: 145, alt: 450, optics: OP.exc, fuel: 1950, weapons: [['VICK_SYN1'], ['LEWIS_OBS']] }));
HA2('w1ru_ilya', 'Sikorsky Ilya Muromets', 'RU', 'ww1', 'AIR', 70, two('bomber', { speed: 110, turn: 0.3, hp: 9, crew: 5, alt: 400, fuel: 2500, weapons: [['BOMB_RU'], ['LEWIS_OBS'], ['LEWIS_OBS'], ['LEWIS_OBS']] }));

// ---- WW1 anti-aircraft guns (lorry-mounted, so they can keep up)
const aaLorry = w => truck({ speed: 25, hp: 4, crew: 6, optics: OP.med, weapons: [[w]] });
HA2('w1uk_aa', 'QF 13-pdr 9 cwt AA (lorry)', 'UK', 'ww1', 'AA', 35, aaLorry('AA13PDR'));
HA2('w1de_aa', '7.7 cm K-Flak (Krupp lorry)', 'DE', 'ww1', 'AA', 35, aaLorry('KFLAK77'));
HA2('w1fr_aa', 'Autocanon de 75 DCA (De Dion-Bouton)', 'FR', 'ww1', 'AA', 35, aaLorry('AA75FR'));
HA2('w1us_aa', '75 mm AA (De Dion-Bouton, AEF)', 'US', 'ww1', 'AA', 35, aaLorry('AA75FR'));
HA2('w1ru_aa', '76 mm Lender AA (Russo-Balt lorry)', 'RU', 'ww1', 'AA', 35, aaLorry('LENDER76'));

// ======================= WW2 =======================
Object.assign(W, {
  // fixed wing and nose guns
  M2_6: { n: '6× .50 cal M2 (wings)', k: 'KE', rg: 450, rh: 550, ap: 1, he: 0.55, sup: 15, acc: 0.34, mov: 1, rt: 0.35, am: 600, fwd: true },
  M2_8: { n: '8× .50 cal M2 (wings)', k: 'KE', rg: 450, rh: 550, ap: 1, he: 0.65, sup: 17, acc: 0.35, mov: 1, rt: 0.3, am: 700, fwd: true },
  M2_NOSE: { n: '.50 cal M2 package guns', k: 'KE', rg: 450, rh: 500, ap: 1, he: 0.45, sup: 12, acc: 0.3, mov: 1, rt: 0.45, am: 400, fwd: true },
  HISP4: { n: '4× 20 mm Hispano', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.75, sup: 16, acc: 0.34, mov: 1, rt: 0.45, am: 400, fwd: true },
  SPIT_GUNS: { n: '2× 20 mm Hispano, 2× .50 cal', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.6, sup: 14, acc: 0.35, mov: 1, rt: 0.45, am: 400, fwd: true },
  MOSQ_GUNS: { n: '4× 20 mm Hispano, 4× .303 (nose)', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.85, sup: 18, acc: 0.36, mov: 1, rt: 0.4, am: 450, fwd: true },
  MK108_4: { n: '4× 30 mm MK 108', k: 'KE', rg: 400, rh: 450, ap: 2, he: 1.1, sup: 20, acc: 0.3, mov: 1, rt: 0.5, am: 300, fwd: true },
  MK108_2: { n: '2× 30 mm MK 108', k: 'KE', rg: 400, rh: 450, ap: 2, he: 0.8, sup: 16, acc: 0.3, mov: 1, rt: 0.6, am: 200, fwd: true },
  FW190_GUNS: { n: '4× 20 mm MG 151, 2× 13 mm MG 131', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.75, sup: 16, acc: 0.34, mov: 1, rt: 0.4, am: 450, fwd: true },
  BF109_GUNS: { n: '20 mm MG 151, 2× 13 mm MG 131', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.5, sup: 13, acc: 0.35, mov: 1, rt: 0.45, am: 400, fwd: true },
  MG17_2: { n: '2× MG 17', k: 'SA', rg: 400, rh: 450, he: 0.3, sup: 10, acc: 0.3, mov: 1, rt: 0.6, am: 500, fwd: true },
  MG81Z: { n: "Gunner's MG 81Z", k: 'SA', rg: 350, rh: 450, he: 0.28, sup: 9, acc: 0.24, mov: 1, rt: 0.8, am: 400 },
  MG131T: { n: "Gunner's 13 mm MG 131", k: 'KE', rg: 400, rh: 500, ap: 1, he: 0.35, sup: 10, acc: 0.25, mov: 1, rt: 0.8, am: 300 },
  M2_TUR: { n: 'Twin .50 cal turret', k: 'KE', rg: 450, rh: 550, ap: 1, he: 0.4, sup: 10, acc: 0.26, mov: 1, rt: 0.7, am: 400 },
  VICKK: { n: "Gunner's Vickers K", k: 'SA', rg: 350, rh: 450, he: 0.26, sup: 9, acc: 0.24, mov: 1, rt: 0.8, am: 300 },
  SHVAK_2: { n: '2× 20 mm ShVAK, 2× ShKAS', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.55, sup: 13, acc: 0.34, mov: 1, rt: 0.45, am: 400, fwd: true },
  VYA23: { n: '2× 23 mm VYa-23', k: 'KE', rg: 450, rh: 450, ap: 2.5, he: 0.6, sup: 14, acc: 0.3, mov: 1, rt: 0.6, am: 300, fwd: true },
  YAK_GUNS: { n: '20 mm ShVAK, 12.7 mm UBS', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.45, sup: 12, acc: 0.35, mov: 1, rt: 0.45, am: 350, fwd: true },
  UBT: { n: "Gunner's 12.7 mm UBT", k: 'KE', rg: 400, rh: 500, ap: 1, he: 0.35, sup: 10, acc: 0.25, mov: 1, rt: 0.8, am: 250 },
  ZERO_GUNS: { n: '2× 20 mm Type 99, 2× 7.7 mm', k: 'KE', rg: 400, rh: 450, ap: 1.5, he: 0.5, sup: 12, acc: 0.33, mov: 1, rt: 0.5, am: 300, fwd: true },
  HO5_2: { n: '2× 20 mm Ho-5, 2× 12.7 mm Ho-103', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.6, sup: 14, acc: 0.34, mov: 1, rt: 0.45, am: 400, fwd: true },
  T97_2: { n: '2× 7.7 mm Type 97', k: 'SA', rg: 400, rh: 450, he: 0.28, sup: 9, acc: 0.3, mov: 1, rt: 0.6, am: 500, fwd: true },
  T92: { n: "Gunner's 7.7 mm Type 92", k: 'SA', rg: 350, rh: 450, he: 0.24, sup: 8, acc: 0.24, mov: 1, rt: 0.9, am: 300 },
  // forward-firing aircraft rockets (FFAR): a pair per pass, fired along the nose
  HVAR: { n: '5-inch HVAR rockets (FFAR)', k: 'HE', rg: 900, ap: 4, he: 2.2, rad: 18, sup: 40, acc: 0.3, mov: 1, rt: 1.2, sal: 2, si: 0.2, am: 6, fwd: true, rkt: true },
  M8RKT: { n: '4.5-inch M8 rockets', k: 'HE', rg: 900, ap: 2, he: 1.6, rad: 16, sup: 35, acc: 0.25, mov: 1, rt: 1.2, sal: 3, si: 0.15, am: 6, fwd: true, rkt: true },
  RP3: { n: 'RP-3 60 lb rockets', k: 'HE', rg: 800, ap: 4, he: 2.8, rad: 20, sup: 45, acc: 0.25, mov: 1, rt: 1.2, sal: 2, si: 0.2, am: 8, fwd: true, rkt: true },
  RS82: { n: 'RS-82 rockets', k: 'HE', rg: 800, ap: 1.5, he: 1.0, rad: 12, sup: 30, acc: 0.22, mov: 1, rt: 1.2, sal: 2, si: 0.15, am: 8, fwd: true, rkt: true },
  // bombs
  ANM64: { n: '500 lb AN-M64 bombs', k: 'HE', rg: 130, ap: 3, he: 4.2, rad: 26, sup: 60, acc: 0.38, mov: 1, rt: 2, am: 2, fwd: true, bomb: true },
  ANM65: { n: '1,000 lb AN-M65 bombs', k: 'HE', rg: 130, ap: 4, he: 6, rad: 33, sup: 70, acc: 0.36, mov: 1, rt: 2, am: 4, fwd: true, bomb: true },
  ANM57: { n: '250 lb AN-M57 bombs', k: 'HE', rg: 130, ap: 2, he: 3, rad: 20, sup: 50, acc: 0.38, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  MC500: { n: '500 lb MC bombs', k: 'HE', rg: 130, ap: 3, he: 4.2, rad: 26, sup: 60, acc: 0.38, mov: 1, rt: 2, am: 2, fwd: true, bomb: true },
  MC500_4: { n: '4× 500 lb MC bombs', k: 'HE', rg: 130, ap: 3, he: 4.2, rad: 26, sup: 60, acc: 0.38, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  SC250: { n: 'SC 250 bombs', k: 'HE', rg: 130, ap: 3, he: 4.5, rad: 26, sup: 60, acc: 0.38, mov: 1, rt: 2, am: 2, fwd: true, bomb: true },
  SC500: { n: 'SC 500 bomb', k: 'HE', rg: 130, ap: 4, he: 6.5, rad: 34, sup: 75, acc: 0.42, mov: 1, rt: 2, am: 1, fwd: true, bomb: true },
  STUKA_BOMBS: { n: 'SC 500 + 4× SC 50 (dive-bombed)', k: 'HE', rg: 130, ap: 4, he: 5.5, rad: 30, sup: 70, acc: 0.55, mov: 1, rt: 1.5, am: 3, fwd: true, bomb: true },
  JU88_BOMBS: { n: '4× SC 250 (dive-bombed)', k: 'HE', rg: 130, ap: 3, he: 4.5, rad: 26, sup: 60, acc: 0.48, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  FAB100: { n: 'FAB-100 bombs', k: 'HE', rg: 130, ap: 2, he: 2.6, rad: 18, sup: 45, acc: 0.38, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  PTAB: { n: 'PTAB-2.5-1.5 anti-tank bomblets', k: 'HEAT', rg: 130, ap: 5, he: 0.8, rad: 30, sup: 35, acc: 0.45, mov: 1, rt: 2, am: 2, fwd: true, bomb: true },
  FAB250: { n: 'FAB-250 bombs (dive-bombed)', k: 'HE', rg: 130, ap: 3, he: 4.5, rad: 26, sup: 60, acc: 0.45, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  JP250: { n: '250 kg bomb', k: 'HE', rg: 130, ap: 3, he: 4.5, rad: 26, sup: 60, acc: 0.48, mov: 1, rt: 2, am: 1, fwd: true, bomb: true },
  JP60: { n: '60 kg bombs', k: 'HE', rg: 130, ap: 1, he: 2, rad: 15, sup: 40, acc: 0.4, mov: 1, rt: 1.5, am: 2, fwd: true, bomb: true },
});
// ground machine guns of the era can reach low-flying aircraft too
for (const k of ['M1919', 'MG42', 'MG42S', 'MG34', 'BREN', 'VICKERS', 'DP28', 'MAXIM', 'SGM', 'T92HMG', 'BREDA30', 'M2HB']) if (W[k] && !W[k].rh) W[k].rh = /HB|42S|VICKERS|MAXIM|SGM|T92/.test(k) ? 500 : 400;
const fb = o => plane('fighter', Object.assign({ hp: 2.5, alt: 600, turn: 0.7, fuel: 2100 }, o));
const twin = (role, o) => plane(role, Object.assign({ hp: 5, crew: 3, alt: 800, turn: 0.45, fuel: 2400 }, o));
// ---- United States (USAAF)
HA2('w2us_p51', 'P-51D Mustang', 'US', 'ww2', 'AIR', 85, fb({ speed: 700, weapons: [['M2_6'], ['HVAR'], ['ANM64']] }));
HA2('w2us_p47', 'P-47D Thunderbolt', 'US', 'ww2', 'AIR', 90, fb({ speed: 680, hp: 4, turn: 0.6, weapons: [['M2_8'], ['HVAR'], ['ANM64']] }));
HA2('w2us_p80', 'P-80A Shooting Star', 'US', 'ww2', 'AIR', 120, fb({ speed: 860, turn: 0.45, fuel: 1300, weapons: [['M2_6']] }));
HA2('w2us_a20', 'A-20G Havoc', 'US', 'ww2', 'AIR', 100, twin('attack', { speed: 510, alt: 400, crew: 3, weapons: [['M2_NOSE'], ['ANM57'], ['M2_TUR']] }));
HA2('w2us_b26', 'B-26B Marauder', 'US', 'ww2', 'AIR', 115, twin('bomber', { speed: 460, hp: 6, crew: 7, turn: 0.4, weapons: [['ANM65'], ['M2_NOSE'], ['M2_TUR'], ['M2_TUR']] }));
// ---- United Kingdom (RAF)
HA2('w2uk_spit9', 'Spitfire LF Mk IX', 'UK', 'ww2', 'AIR', 80, fb({ speed: 650, turn: 0.8, weapons: [['SPIT_GUNS'], ['MC500']] }));
HA2('w2uk_typhoon', 'Hawker Typhoon IB', 'UK', 'ww2', 'AIR', 90, fb({ speed: 640, hp: 3, turn: 0.6, weapons: [['HISP4'], ['RP3']] }));
HA2('w2uk_mosq', 'Mosquito FB.VI', 'UK', 'ww2', 'AIR', 110, twin('attack', { speed: 600, hp: 4, crew: 2, turn: 0.55, alt: 400, weapons: [['MOSQ_GUNS'], ['MC500_4'], ['RP3']] }));
// ---- Germany (Luftwaffe)
HA2('w2de_bf109', 'Bf 109 G-6', 'DE', 'ww2', 'AIR', 75, fb({ speed: 630, turn: 0.75, weapons: [['BF109_GUNS']] }));
HA2('w2de_fw190', 'Fw 190 A-8', 'DE', 'ww2', 'AIR', 85, fb({ speed: 650, hp: 3, turn: 0.7, weapons: [['FW190_GUNS'], ['SC250']] }));
HA2('w2de_me262', 'Me 262 A-1a Schwalbe', 'DE', 'ww2', 'AIR', 135, fb({ speed: 870, hp: 3, turn: 0.42, fuel: 1200, weapons: [['MK108_4']] }));
HA2('w2de_me262a2', 'Me 262 A-2a Sturmvogel', 'DE', 'ww2', 'AIR', 135, plane('attack', { speed: 840, hp: 3, turn: 0.42, alt: 500, fuel: 1200, weapons: [['MK108_2'], ['SC250']] }));
HA2('w2de_ju87', 'Ju 87 D-5 Stuka', 'DE', 'ww2', 'AIR', 70, two('bomber', { speed: 400, hp: 4, turn: 0.75, alt: 700, fuel: 2100, weapons: [['STUKA_BOMBS'], ['MG17_2'], ['MG81Z']] }));
HA2('w2de_ju88', 'Ju 88 A-4', 'DE', 'ww2', 'AIR', 105, twin('bomber', { speed: 470, crew: 4, weapons: [['JU88_BOMBS'], ['MG131T'], ['MG81Z'], ['MG81Z']] }));
// ---- Soviet Union (VVS)
HA2('w2su_yak9', 'Yak-9D', 'SU', 'ww2', 'AIR', 70, fb({ speed: 600, turn: 0.8, weapons: [['YAK_GUNS']] }));
HA2('w2su_il2', 'Il-2M3 Shturmovik', 'SU', 'ww2', 'AIR', 85, two('attack', { speed: 410, hp: 7, armor: [1, 1, 1, 1], turn: 0.6, alt: 300, fuel: 2100, weapons: [['VYA23'], ['RS82'], ['PTAB'], ['UBT']] }));
HA2('w2su_pe2', 'Pe-2', 'SU', 'ww2', 'AIR', 95, twin('bomber', { speed: 540, weapons: [['FAB250'], ['UBT'], ['UBT']] }));
// ---- Japan
HA2('w2jp_zero', 'A6M5 Zero', 'JP', 'ww2', 'AIR', 70, fb({ speed: 560, hp: 2, turn: 0.85, weapons: [['ZERO_GUNS'], ['JP60']] }));
HA2('w2jp_ki84', 'Ki-84 Hayate', 'JP', 'ww2', 'AIR', 80, fb({ speed: 630, turn: 0.75, weapons: [['HO5_2'], ['JP250']] }));
HA2('w2jp_d3a', 'D3A2 "Val"', 'JP', 'ww2', 'AIR', 60, two('bomber', { speed: 420, hp: 3, turn: 0.75, alt: 700, fuel: 2100, weapons: [['JP250'], ['T97_2'], ['T92']] }));

// ======================= 1950s (early Cold War: Korea and the first jet age) =======================
Object.assign(W, {
  M3_6: { n: '6× .50 cal M3 (nose)', k: 'KE', rg: 450, rh: 550, ap: 1, he: 0.55, sup: 15, acc: 0.36, mov: 1, rt: 0.3, am: 600, fwd: true },
  M3_4: { n: '4× .50 cal M3', k: 'KE', rg: 450, rh: 550, ap: 1, he: 0.45, sup: 13, acc: 0.35, mov: 1, rt: 0.35, am: 500, fwd: true },
  M3_8: { n: '8× .50 cal M3', k: 'KE', rg: 450, rh: 550, ap: 1, he: 0.65, sup: 17, acc: 0.35, mov: 1, rt: 0.3, am: 700, fwd: true },
  M2_20: { n: '4× 20 mm M2/M3 cannon', k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.8, sup: 17, acc: 0.34, mov: 1, rt: 0.4, am: 400, fwd: true },
  ADEN4: { n: '4× 30 mm ADEN', k: 'KE', rg: 450, rh: 550, ap: 2, he: 1.1, sup: 20, acc: 0.34, mov: 1, rt: 0.4, am: 400, fwd: true },
  DEFA2: { n: '2× 30 mm DEFA', k: 'KE', rg: 450, rh: 550, ap: 2, he: 0.8, sup: 16, acc: 0.34, mov: 1, rt: 0.45, am: 300, fwd: true },
  MIG15_GUNS: { n: '37 mm N-37, 2× 23 mm NR-23', k: 'KE', rg: 400, rh: 500, ap: 2, he: 0.9, sup: 18, acc: 0.3, mov: 1, rt: 0.55, am: 200, fwd: true },
  NR23_2: { n: '2× 23 mm NR-23', k: 'KE', rg: 450, rh: 500, ap: 1.5, he: 0.55, sup: 13, acc: 0.33, mov: 1, rt: 0.5, am: 300, fwd: true },
  NR23T: { n: "Tail gunner's 2× 23 mm NR-23", k: 'KE', rg: 450, rh: 550, ap: 1.5, he: 0.45, sup: 11, acc: 0.26, mov: 1, rt: 0.7, am: 300 },
  // air-to-ground stores
  HVAR8: { n: '5-inch HVAR rockets (×8)', k: 'HE', rg: 900, ap: 4, he: 2.2, rad: 18, sup: 40, acc: 0.3, mov: 1, rt: 1.2, sal: 2, si: 0.2, am: 8, fwd: true, rkt: true },
  RP3_8: { n: 'RP-3 60 lb rockets (×8)', k: 'HE', rg: 800, ap: 4, he: 2.8, rad: 20, sup: 45, acc: 0.25, mov: 1, rt: 1.2, sal: 2, si: 0.2, am: 8, fwd: true, rkt: true },
  SNEB: { n: 'T-10 / SNEB rockets', k: 'HE', rg: 900, ap: 3, he: 1.6, rad: 16, sup: 35, acc: 0.28, mov: 1, rt: 1.2, sal: 4, si: 0.12, am: 16, fwd: true, rkt: true },
  S5M: { n: 'S-5M 57 mm rockets', k: 'HE', rg: 900, ap: 1.5, he: 1.0, rad: 13, sup: 30, acc: 0.25, mov: 1, rt: 1.2, sal: 4, si: 0.12, am: 16, fwd: true, rkt: true },
  NAPALM: { n: 'Napalm tanks', k: 'HE', rg: 130, ap: 0, he: 2.8, rad: 40, sup: 80, acc: 0.5, mov: 1, rt: 2, am: 2, fwd: true, bomb: true },
  ANM64_E: { n: '500 lb GP bombs', k: 'HE', rg: 130, ap: 3, he: 4.2, rad: 26, sup: 60, acc: 0.4, mov: 1, rt: 1.5, am: 2, fwd: true, bomb: true },
  ANM65_E: { n: '1,000 lb GP bombs', k: 'HE', rg: 130, ap: 4, he: 6, rad: 33, sup: 70, acc: 0.38, mov: 1, rt: 1.5, am: 4, fwd: true, bomb: true },
  SKY_BOMBS: { n: '3× 1,000 lb bombs + 12 rockets', k: 'HE', rg: 130, ap: 4, he: 6, rad: 33, sup: 70, acc: 0.45, mov: 1, rt: 1.5, am: 3, fwd: true, bomb: true },
  UK1000: { n: '1,000 lb MC bombs', k: 'HE', rg: 130, ap: 4, he: 6, rad: 33, sup: 70, acc: 0.38, mov: 1, rt: 1.5, am: 6, fwd: true, bomb: true },
  FAB250E: { n: 'FAB-250 bombs', k: 'HE', rg: 130, ap: 3, he: 4.5, rad: 26, sup: 60, acc: 0.38, mov: 1, rt: 1.5, am: 2, fwd: true, bomb: true },
  FAB500: { n: 'FAB-500 bombs', k: 'HE', rg: 130, ap: 4, he: 6.5, rad: 34, sup: 75, acc: 0.36, mov: 1, rt: 1.5, am: 6, fwd: true, bomb: true },
  FR_BOMBS: { n: '2× 500 kg bombs', k: 'HE', rg: 130, ap: 4, he: 6.5, rad: 34, sup: 75, acc: 0.4, mov: 1, rt: 1.5, am: 2, fwd: true, bomb: true },
});
// ---- United States (USAF / Navy / Marines over Korea, then Europe)
HA2('e_us_f86', 'F-86F Sabre', 'US', 'ecw', 'AIR', 120, fb({ speed: 1090, turn: 0.4, fuel: 1500, alt: 800, weapons: [['M3_6'], ['ANM64_E']] }));
HA2('e_us_f84', 'F-84G Thunderjet', 'US', 'ecw', 'AIR', 110, plane('attack', { speed: 990, hp: 3, turn: 0.38, alt: 500, fuel: 1500, weapons: [['M3_6'], ['HVAR8'], ['ANM65_E']] }));
HA2('e_us_f9f', 'F9F-2 Panther', 'US', 'ecw', 'AIR', 105, plane('attack', { speed: 930, hp: 3, turn: 0.42, alt: 500, fuel: 1500, weapons: [['M2_20'], ['HVAR8'], ['ANM64_E']] }));
HA2('e_us_f4u', 'F4U-4 Corsair', 'US', 'ecw', 'AIR', 85, fb({ speed: 700, hp: 3, turn: 0.65, alt: 400, weapons: [['M3_6'], ['HVAR8'], ['NAPALM']] }));
HA2('e_us_ad', 'AD-4 Skyraider', 'US', 'ecw', 'AIR', 100, plane('attack', { speed: 520, hp: 5, turn: 0.6, alt: 300, fuel: 2700, weapons: [['M2_20'], ['SKY_BOMBS'], ['HVAR8']] }));
HA2('e_us_b26', 'B-26B Invader', 'US', 'ecw', 'AIR', 115, twin('attack', { speed: 570, hp: 6, alt: 400, weapons: [['M3_8'], ['ANM64_E'], ['HVAR8'], ['M2_TUR']] }));
// ---- United Kingdom (RAF / Fleet Air Arm)
HA2('e_uk_meteor', 'Gloster Meteor F.8', 'UK', 'ecw', 'AIR', 100, fb({ speed: 960, turn: 0.42, fuel: 1350, alt: 700, weapons: [['M2_20'], ['RP3_8']] }));
HA2('e_uk_venom', 'de Havilland Venom FB.4', 'UK', 'ecw', 'AIR', 105, plane('attack', { speed: 960, hp: 2.5, turn: 0.45, alt: 500, fuel: 1350, weapons: [['M2_20'], ['RP3_8'], ['UK1000']] }));
HA2('e_uk_hunter', 'Hawker Hunter F.6', 'UK', 'ecw', 'AIR', 130, fb({ speed: 1150, turn: 0.42, fuel: 1350, alt: 800, weapons: [['ADEN4'], ['SNEB']] }));
HA2('e_uk_seafury', 'Hawker Sea Fury FB.11', 'UK', 'ecw', 'AIR', 85, fb({ speed: 740, hp: 3, turn: 0.65, alt: 400, weapons: [['M2_20'], ['RP3_8'], ['MC500']] }));
HA2('e_uk_canberra', 'English Electric Canberra B(I).8', 'UK', 'ecw', 'AIR', 140, twin('bomber', { speed: 870, hp: 5, crew: 2, turn: 0.35, alt: 900, fuel: 2700, weapons: [['UK1000'], ['M2_20']] }));
// ---- Soviet Union (VVS, and over Korea)
HA2('e_su_mig15', 'MiG-15bis', 'SU', 'ecw', 'AIR', 115, fb({ speed: 1075, turn: 0.42, fuel: 1350, alt: 800, weapons: [['MIG15_GUNS'], ['FAB250E']] }));
HA2('e_su_mig17', 'MiG-17F', 'SU', 'ecw', 'AIR', 125, fb({ speed: 1145, turn: 0.45, fuel: 1350, alt: 800, weapons: [['MIG15_GUNS'], ['S5M'], ['FAB250E']] }));
HA2('e_su_il10', 'Il-10 Shturmovik', 'SU', 'ecw', 'AIR', 85, two('attack', { speed: 550, hp: 7, armor: [1, 1, 1, 1], turn: 0.55, alt: 300, fuel: 2100, weapons: [['NR23_2'], ['RS82'], ['FAB100'], ['UBT']] }));
HA2('e_su_la11', 'La-11', 'SU', 'ecw', 'AIR', 70, fb({ speed: 670, turn: 0.75, alt: 500, weapons: [['YAK_GUNS']] }));
HA2('e_su_il28', 'Il-28 Beagle', 'SU', 'ecw', 'AIR', 140, twin('bomber', { speed: 900, crew: 3, turn: 0.35, alt: 900, fuel: 2700, weapons: [['FAB500'], ['NR23_2'], ['NR23T']] }));
// ---- France (Armée de l'Air)
HA2('e_fr_ouragan', 'Dassault Ouragan', 'FR', 'ecw', 'AIR', 100, plane('attack', { speed: 940, hp: 2.5, turn: 0.42, alt: 500, fuel: 1350, weapons: [['M2_20'], ['SNEB'], ['NAPALM']] }));
HA2('e_fr_mystere', 'Dassault Mystère IVA', 'FR', 'ecw', 'AIR', 120, fb({ speed: 1110, turn: 0.42, fuel: 1350, alt: 800, weapons: [['DEFA2'], ['SNEB'], ['FR_BOMBS']] }));
HA2('e_fr_a26', 'A-26 Invader (Armée de l’Air)', 'FR', 'ecw', 'AIR', 110, twin('attack', { speed: 570, hp: 6, alt: 400, weapons: [['M3_8'], ['NAPALM'], ['HVAR8'], ['M2_TUR']] }));

// ======================= OBSERVATION BALLOONS =======================
// Tethered balloons winched up behind the lines. From a basket ~1,000 m up, observers with field glasses could watch
// movement 10 km and more away and see over hills and into valleys, and phoned corrections straight to the guns.
// They cannot move while up: an order hauls the balloon down, its winch lorry (or team) tows it, and it goes back up.
// Hydrogen-filled, so a few hits from a fighter or AA gun bring them down in flames; enemy pilots hunted them.
const balloon = o => Object.assign({ type: 'heli', balloon: true, armor: A0, hp: 1.5, stealth: 0.3, crew: 2, weapons: [], climb: 4 }, o);
HA2('w1uk_kite', 'Kite balloon (Caquot Type R, RFC)', 'UK', 'ww1', 'REC', 45, balloon({ alt: 1000, optics: 9000, speed: 12 }));
HA2('w1fr_kite', 'Ballon captif Caquot Type R', 'FR', 'ww1', 'REC', 45, balloon({ alt: 1000, optics: 9000, speed: 12 }));
HA2('w1us_kite', 'Caquot Type R (US Balloon Service)', 'US', 'ww1', 'REC', 45, balloon({ alt: 1000, optics: 9000, speed: 12 }));
HA2('w1de_kite', 'Parseval-Sigsfeld Drachen', 'DE', 'ww1', 'REC', 45, balloon({ alt: 900, optics: 8500, speed: 10 }));
HA2('w1ru_kite', 'Kite balloon (Imperial Russian)', 'RU', 'ww1', 'REC', 40, balloon({ alt: 800, optics: 8000, speed: 10 }));
HA2('m_us_intrepid', 'Balloon "Intrepid" (Union Army Balloon Corps)', 'US', 'mid', 'REC', 35, balloon({ alt: 300, optics: 6000, speed: 5, climb: 2, hp: 1.2, crew: 1 }));
HA2('c_uk_balloon', 'Royal Engineers balloon section', 'UK', 'col', 'REC', 35, balloon({ alt: 400, optics: 6500, speed: 6, climb: 2.5, hp: 1.2 }));

// the airfield: placed in the rear (on or off the map); planes are bought onto it, take off from it and come back to it
UD('b_airfield', 'Airfield', 'B', 'AIR', 40, { static: true, airfield: true, speed: 0, hp: 30, armor: A0, optics: OP.med, stealth: 0.5, weapons: [], move: 'track' });
DEFS.b_airfield.homeSide = 'B'; DEFS.b_airfield.buy0 = true;

for (const d of AIRH) {
  d.crew = d.type === 'inf' ? 0 : (d.crew || 3);
  d.swim = 0; d.amph = false;
}
DEFS.b_airfield.crew = 0; DEFS.b_airfield.swim = 0; DEFS.b_airfield.amph = false;
