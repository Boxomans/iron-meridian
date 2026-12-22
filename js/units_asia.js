'use strict';
// ======================= KOREA, JAPAN (all eras) and more early Cold War armies =======================
// Loaded after orbats.js: adds weapons, nations, units and their built-in orbats.
// Same 0-24 armour/penetration scale as everything else (≈ 25-30 mm of plate per point).

for (const n of [
  { id: 'KP', name: 'North Korea', short: 'DPRK', home: 'R' },
  { id: 'KR', name: 'South Korea', short: 'ROK', home: 'B' },
]) { NATIONS.push(n); NATION[n.id] = n; }

// ---------------- weapons ----------------
const AW = {
  // torpedoes: slow, short-ranged, ship targets only, but a hit is crippling
  TORP45: { n: '45 cm torpedoes', k: 'HEAT', rg: 3000, ap: 24, he: 7, sup: 60, acc: 0.45, rt: 30, am: 2, ms: 22, ship: true },
  TORP53: { n: '53 cm torpedoes', k: 'HEAT', rg: 5000, ap: 30, he: 9, sup: 70, acc: 0.5, rt: 30, am: 2, ms: 25, ship: true },
  // ---- Japan, Great War (Tsingtao 1914)
  T38RIFLE: { n: 'Arisaka Type 38', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.37, mov: 0.3, rt: 1.8, am: 400 },
  T3HMG: { n: 'Taishō 3 HMG', k: 'SA', rg: 900, he: 0.35, sup: 14, acc: 0.3, mov: 0, rt: 1, am: 500 },
  T38_75: { n: '75 mm Type 38 field gun', k: 'ARTY', ind: 1, rg: 8300, mn: 300, ap: 1, he: 1.6, rad: 28, sup: 38, rt: 6, burst: 8, rs: 20, rl: 3, am: 40, disp: 90 },
  T41MTN: { n: '75 mm Type 41 mountain gun', k: 'ARTY', ind: 1, rg: 6300, mn: 200, ap: 1, he: 1.5, rad: 26, sup: 36, rt: 7, burst: 6, rs: 22, rl: 3, am: 36, disp: 90 },
  T4_150: { n: '15 cm Type 4 howitzer', k: 'ARTY', ind: 1, rg: 8800, mn: 500, ap: 2, he: 2.9, rad: 40, sup: 54, rt: 18, burst: 4, rs: 45, rl: 4, am: 24, disp: 110 },
  T28_280: { n: '28 cm siege howitzer', k: 'ARTY', ind: 1, rg: 7800, mn: 800, ap: 4, he: 5, rad: 55, sup: 75, rt: 60, burst: 2, rs: 120, rl: 8, am: 8, disp: 120 },
  // ---- Korean War / 1950s-60s Asia
  T64RIFLE: { n: 'Howa Type 64', k: 'SA', rg: 450, he: 0.23, sup: 7, acc: 0.38, mov: 0.45, rt: 1.2, am: 400 },
  T62MG: { n: 'NTK-62 GPMG', k: 'SA', rg: 700, he: 0.3, sup: 10, acc: 0.3, mov: 0.35, rt: 1, am: 300 },
  T61_90: { n: '90 mm Type 61', k: 'KE', rg: 1800, ap: 10, he: 0.8, sup: 18, acc: 0.42, mov: 0.2, rt: 8, am: 50 },
  T64ATM: { n: 'Type 64 KAM-3 (MAT)', k: 'HEAT', rg: 1800, ap: 16, he: 0.6, sup: 20, acc: 0.55, rt: 14, am: 6, ms: 85 },
  M18RR: { n: 'M18 57 mm recoilless', k: 'HEAT', rg: 450, ap: 5, he: 0.6, sup: 14, acc: 0.42, rt: 6, am: 20 },
  T35_76: { n: '76 mm ZiS-3 (KPA)', k: 'KE', rg: 1100, ap: 4, he: 0.7, sup: 14, acc: 0.4, mov: 0.1, rt: 5, am: 60 },
  SG43: { n: 'SG-43 Goryunov', k: 'SA', rg: 850, he: 0.34, sup: 13, acc: 0.3, mov: 0, rt: 1, am: 500 },
  // ---- 1960s Western Europe
  MAS49: { n: 'MAS-49/56', k: 'SA', rg: 480, he: 0.22, sup: 6, acc: 0.38, mov: 0.35, rt: 1.4, am: 400 },
  STRIM: { n: 'LRAC 73 mm (STRIM)', k: 'HEAT', rg: 300, ap: 10, he: 0.5, sup: 14, acc: 0.48, rt: 6, am: 8 },
  SS11: { n: 'SS.11', k: 'HEAT', rg: 3000, ap: 18, he: 0.8, sup: 22, acc: 0.55, rt: 16, am: 4, ms: 160 },
  CN75: { n: '75 mm SA 50', k: 'KE', rg: 1600, ap: 8, he: 0.7, sup: 16, acc: 0.44, mov: 0.25, rt: 5, am: 37 },
  EBR90: { n: '90 mm D 921 (EBR)', k: 'HEAT', rg: 1300, ap: 10, he: 0.7, sup: 16, acc: 0.42, mov: 0.25, rt: 6, am: 43 },
  OB105M50: { n: '105 mm Mle 1950', k: 'ARTY', ind: 1, rg: 15000, mn: 800, ap: 1, he: 2.2, rad: 32, sup: 46, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 95 },
  HS820: { n: 'HS 820 20 mm', k: 'KE', rg: 1500, rh: 1200, ap: 3, he: 0.4, sup: 9, acc: 0.38, mov: 0.25, rt: 1.6, am: 120 },
  COBRA810: { n: 'Bölkow Cobra', k: 'HEAT', rg: 2000, ap: 16, he: 0.6, sup: 20, acc: 0.5, rt: 14, am: 4, ms: 85 },
  MG42_59: { n: 'MG 42/59', k: 'SA', rg: 750, he: 0.31, sup: 11, acc: 0.29, mov: 0.35, rt: 1, am: 300 },
  // ---- 1970s-80s Korea
  K2RIFLE: { n: 'Daewoo K2', k: 'SA', rg: 450, he: 0.22, sup: 6, acc: 0.39, mov: 0.5, rt: 1.2, am: 400 },
  K3LMG: { n: 'Daewoo K3', k: 'SA', rg: 600, he: 0.27, sup: 9, acc: 0.33, mov: 0.4, rt: 1, am: 300 },
  M67RR: { n: 'M67 90 mm recoilless', k: 'HEAT', rg: 450, ap: 12, he: 0.7, sup: 16, acc: 0.48, rt: 6, am: 8 },
  KM68: { n: 'KM68A1 105 mm (K1)', k: 'KE', rg: 2100, ap: 16, he: 0.85, sup: 21, acc: 0.52, mov: 0.4, rt: 6.5, am: 47 },
  KH179: { n: '155 mm KH179', k: 'ARTY', ind: 1, rg: 22000, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 15, burst: 6, rs: 40, rl: 4, am: 30, disp: 110 },
  KOORYONG: { n: 'K136 Kooryong 130 mm rockets', k: 'ARTY', ind: 1, rg: 23000, mn: 1500, ap: 1, he: 1.6, rad: 30, sup: 46, rt: 30, sal: 36, si: 0.5, rl: 5, am: 36, disp: 230 },
  EMER30: { n: 'Emerlec twin 30 mm', k: 'KE', rg: 2000, rh: 1500, ap: 5, he: 0.55, sup: 11, acc: 0.38, mov: 0.3, rt: 1.6, am: 160 },
  // ---- 1970s-80s North Korea
  KOKSAN: { n: '170 mm M1978 Koksan', k: 'ARTY', ind: 1, rg: 40000, mn: 2000, ap: 3, he: 3.8, rad: 46, sup: 62, rt: 40, burst: 2, rs: 90, rl: 6, am: 12, disp: 160 },
  T63MRL: { n: '107 mm Type 63 rockets', k: 'ARTY', ind: 1, rg: 8000, mn: 800, ap: 1, he: 1.2, rad: 24, sup: 40, rt: 30, sal: 12, si: 0.6, rl: 3, am: 24, disp: 180 },
  // ---- 1970s-80s Japan
  T79ATM: { n: 'Type 79 Jyu-MAT', k: 'HEAT', rg: 4000, ap: 20, he: 0.8, sup: 22, acc: 0.7, rt: 10, am: 6, ms: 200 },
  T87ATM: { n: 'Type 87 Chu-MAT', k: 'HEAT', rg: 2000, ap: 19, he: 0.6, sup: 20, acc: 0.72, rt: 8, am: 4, ms: 200 },
  T84RR: { n: 'Type 84 (Carl Gustaf)', k: 'HEAT', rg: 500, ap: 14, he: 0.7, sup: 16, acc: 0.5, rt: 6, am: 6 },
  T75MRL: { n: 'Type 75 130 mm rockets', k: 'ARTY', ind: 1, rg: 15000, mn: 1500, ap: 1, he: 1.6, rad: 30, sup: 46, rt: 30, sal: 30, si: 0.5, rl: 5, am: 30, disp: 220 },
  TANSAM: { n: 'Type 81 Tan-SAM', k: 'AA', rg: 0, rh: 7000, he: 3.4, sup: 30, acc: 0.72, rt: 8, am: 4, ms: 550 },
  KDE35: { n: 'Oerlikon KDE 35 mm', k: 'KE', rg: 2000, rh: 1500, ap: 6, he: 0.6, sup: 12, acc: 0.44, mov: 0.35, rt: 1.8, am: 160 },
};
for (const k in AW) if (W[k]) console.error('units_asia: weapon key clash', k);
Object.assign(W, AW);

const AHIST = [];
const HA = (key, name, nation, era, cat, cost, o) => { H(key, name, nation, era, cat, cost, o); AHIST.push(DEFS[key]); };
const heli = (o) => Object.assign({ type: 'heli', armor: [0, 0, 0, 0], speed: 200, stealth: 0.9 }, o);

// ======== JAPAN, WORLD WAR I (Siege of Tsingtao, 1914) ========
HA('w1jp_hq', 'Regimental HQ', 'JP', 'ww1', 'LOG', 30, sq(6, [['T38RIFLE']], { cmd: true, speed: 10 }));
HA('w1jp_staff', 'Staff Car', 'JP', 'ww1', 'LOG', 30, truck({ cmd: true, speed: 40, crew: 2 }));
HA('w1jp_wagon', 'Supply Wagon', 'JP', 'ww1', 'LOG', 15, truck({ speed: 8, supply: 300, crew: 2 }));
HA('w1jp_porters', 'Coolie Porter Column', 'JP', 'ww1', 'LOG', 12, truck({ move: 'foot', speed: 6, supply: 250, crew: 10, stealth: 1.3 }));
HA('w1jp_dump', 'Siege Ammunition Park', 'JP', 'ww1', 'LOG', 60, truck({ speed: 8, supply: 1500, depotKit: true, crew: 8 }));
HA('w1jp_inf', 'Infantry Section', 'JP', 'ww1', 'INF', 14, sq(11, [['T38RIFLE'], ['HGREN']]));
HA('w1jp_sappers', 'Sapper Section', 'JP', 'ww1', 'INF', 18, sq(9, [['T38RIFLE'], ['GUNCOTTON']]));
HA('w1jp_hmg', 'Taishō 3 HMG Team', 'JP', 'ww1', 'SUP', 18, crew(5, [['T3HMG']], { speed: 8, stealth: 1.6 }));
HA('w1jp_cav', 'Cavalry Troop', 'JP', 'ww1', 'REC', 16, sq(8, [['T38RIFLE']], { speed: 30, stealth: 1.1, optics: OP.good }));
HA('w1jp_scouts', 'Scouts', 'JP', 'ww1', 'REC', 12, sq(4, [['T38RIFLE']], { stealth: 2.0, optics: OP.good }));
HA('w1jp_mtn', '75 mm Type 41 Mountain Gun', 'JP', 'ww1', 'ART', 32, crew(7, [['T41MTN']], { speed: 6 }));
HA('w1jp_75', '75 mm Type 38 Field Gun', 'JP', 'ww1', 'ART', 38, crew(8, [['T38_75']], { speed: 6 }));
HA('w1jp_150', '15 cm Type 4 Howitzer', 'JP', 'ww1', 'ART', 60, crew(10, [['T4_150']], { speed: 4 }));
HA('w1jp_280', '28 cm Siege Howitzer', 'JP', 'ww1', 'ART', 95, crew(14, [['T28_280']], { speed: 2 }));

// ======== JAPAN, early Cold War (JGSDF 1954-65) ========
HA('e_jp_hq', 'Type 73 Jeep (Command)', 'JP', 'ecw', 'LOG', 25, truck({ cmd: true, speed: 90, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['M1919']] }));
HA('e_jp_truck', 'Isuzu TW (Troops)', 'JP', 'ecw', 'TRN', 6, truck({ buy: false, speed: 70, crew: 1 }));
HA('e_jp_supply', 'Isuzu TW (Supply)', 'JP', 'ecw', 'LOG', 30, truck({ speed: 70, supply: 500, crew: 2 }));
HA('e_jp_dump', 'Supply Column (JGSDF)', 'JP', 'ecw', 'LOG', 65, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
HA('e_jp_t60apc', 'Type 60 APC', 'JP', 'ecw', 'TRN', 15, { buy: false, armor: [2, 1, 1, 1], hp: 8, speed: 45, crew: 2, weapons: [['M2HB'], ['M1919']] });
HA('e_jp_jeep', 'Mitsubishi Jeep', 'JP', 'ecw', 'TRN', 4, truck({ buy: false, speed: 90, stealth: 1.25, crew: 1 }));
HA('e_jp_rifle', 'Infantry Squad (1958)', 'JP', 'ecw', 'INF', 17, sq(10, [['GARAND'], ['BAR'], ['M20SB']], { transport: 'e_jp_truck' }));
HA('e_jp_mech', 'Mechanized Squad (1965)', 'JP', 'ecw', 'INF', 22, sq(10, [['T64RIFLE'], ['T62MG'], ['M20SB']], { transport: 'e_jp_t60apc' }));
HA('e_jp_mat', 'Type 64 MAT Team', 'JP', 'ecw', 'SUP', 28, crew(3, [['T64ATM']], { speed: 12, stealth: 1.7, transport: 'e_jp_jeep' }));
HA('e_jp_rr', 'Type 60 SP 106 mm Recoilless', 'JP', 'ecw', 'SUP', 40, { armor: [1, 1, 0, 0], hp: 6, speed: 48, stealth: 1.4, crew: 3, weapons: [['M40RR', 8], ['M40RR', 8]] });
HA('e_jp_t61', 'Type 61', 'JP', 'ecw', 'TNK', 70, { armor: [7, 3, 2, 1], hp: 11, speed: 45, optics: OP.good, crew: 4, weapons: [['T61_90'], ['M2HB'], ['M1919']] });
HA('e_jp_m41', 'M41 Walker Bulldog (JGSDF)', 'JP', 'ecw', 'TNK', 45, { armor: [3, 1, 1, 0], hp: 9, speed: 72, optics: OP.good, crew: 4, weapons: [['M32_76'], ['M1919']] });
HA('e_jp_m4', 'M4A3E8 Sherman (JGSDF)', 'JP', 'ecw', 'TNK', 40, { armor: [5, 2, 2, 1], hp: 10, speed: 42, crew: 5, weapons: [['M1_76'], ['M2HB'], ['M1919']] });
HA('e_jp_m24', 'M24 Chaffee (JGSDF)', 'JP', 'ecw', 'REC', 32, { armor: [2, 1, 1, 0], hp: 8, speed: 56, optics: OP.good, crew: 5, weapons: [['M6_37'], ['M1919']] });
HA('e_jp_scouts', 'Reconnaissance Squad', 'JP', 'ecw', 'REC', 20, sq(6, [['GARAND'], ['M1919']], { stealth: 1.8, optics: OP.good, transport: 'e_jp_jeep' }));
HA('e_jp_m42', 'M42 Duster (JGSDF)', 'JP', 'ecw', 'AA', 45, { armor: [2, 1, 1, 0], hp: 9, speed: 72, crew: 6, weapons: [['TWIN40']] });
HA('e_jp_m55', 'M55 Quad .50 Trailer', 'JP', 'ecw', 'AA', 25, crew(4, [['M45QUAD']], { transport: 'e_jp_truck' }));
HA('e_jp_107', 'M2 4.2-inch Mortar', 'JP', 'ecw', 'ART', 30, crew(6, [['M30'], ['M30S']], { transport: 'e_jp_truck' }));
HA('e_jp_105', '105 mm M101 (JGSDF)', 'JP', 'ecw', 'ART', 45, crew(8, [['M2A1_105'], ['M2A1S']], { transport: 'e_jp_truck' }));
HA('e_jp_155', '155 mm M114 (JGSDF)', 'JP', 'ecw', 'ART', 60, crew(10, [['M1_155']], { transport: 'e_jp_truck' }));
HA('e_jp_pt', 'PT-9 class torpedo boat', 'JP', 'ecw', 'NAV', 55, boat({ hp: 6, speed: 75, crew: 28, weapons: [['TORP53'], ['BOFORS40'], ['OERLIKON2']] }));

// ======== JAPAN, late Cold War (JGSDF 1975-89) ========
HA('c_jp_hq', 'Type 82 Command Vehicle', 'JP', 'cw', 'LOG', 45, { cmd: true, move: 'wheel', armor: [2, 1, 1, 1], hp: 8, speed: 95, crew: 3, weapons: [['M2HB']] });
HA('c_jp_supply', 'Type 73 Heavy Truck (Supply)', 'JP', 'cw', 'LOG', 32, truck({ speed: 80, supply: 600, crew: 2 }));
HA('c_jp_dump', 'Supply Column (1980s)', 'JP', 'cw', 'LOG', 70, truck({ speed: 65, supply: 1500, depotKit: true, crew: 6 }));
HA('c_jp_truck', 'Type 73 Truck (Troops)', 'JP', 'cw', 'TRN', 6, truck({ buy: false, speed: 80, crew: 1 }));
HA('c_jp_t73', 'Type 73 APC', 'JP', 'cw', 'TRN', 18, { buy: false, armor: [2, 1, 1, 1], hp: 9, speed: 60, crew: 3, weapons: [['M2HB'], ['T62MG']] });
HA('c_jp_jeep', 'Type 73 Light Truck', 'JP', 'cw', 'TRN', 4, truck({ buy: false, speed: 95, stealth: 1.25, crew: 1 }));
HA('c_jp_rifle', 'Infantry Squad (1980s)', 'JP', 'cw', 'INF', 20, sq(9, [['T64RIFLE'], ['T62MG'], ['T84RR']], { transport: 'c_jp_truck' }));
HA('c_jp_mech', 'Mechanized Squad (Type 73)', 'JP', 'cw', 'INF', 25, sq(9, [['T64RIFLE'], ['T62MG'], ['T84RR']], { transport: 'c_jp_t73' }));
HA('c_jp_t89', 'Type 89 IFV', 'JP', 'cw', 'INF', 60, { armor: [3, 2, 1, 1], hp: 10, speed: 70, optics: OP.good, crew: 3, weapons: [['KDE35'], ['T79ATM', 4], ['T62MG']] });
HA('c_jp_jyumat', 'Type 79 Jyu-MAT Team', 'JP', 'cw', 'SUP', 40, crew(4, [['T79ATM', 6]], { speed: 10, stealth: 1.6, transport: 'c_jp_jeep' }));
HA('c_jp_chumat', 'Type 87 Chu-MAT Team', 'JP', 'cw', 'SUP', 32, crew(3, [['T87ATM', 4], ['T64RIFLE']], { speed: 12, stealth: 1.8, transport: 'c_jp_jeep' }));
HA('c_jp_rr', 'Type 60 SP 106 mm Recoilless', 'JP', 'cw', 'SUP', 35, { armor: [1, 1, 0, 0], hp: 6, speed: 48, stealth: 1.4, crew: 3, weapons: [['M40RR', 8], ['M40RR', 8]] });
HA('c_jp_t74', 'Type 74', 'JP', 'cw', 'TNK', 110, { armor: [11, 4, 2, 2], hp: 11, speed: 53, optics: OP.good, crew: 4, weapons: [['L7'], ['M2HB'], ['T62MG']] });
HA('c_jp_t61', 'Type 61 (1980s)', 'JP', 'cw', 'TNK', 55, { armor: [7, 3, 2, 1], hp: 11, speed: 45, optics: OP.med, crew: 4, weapons: [['T61_90'], ['M2HB']] });
HA('c_jp_t87rcv', 'Type 87 Reconnaissance Vehicle', 'JP', 'cw', 'REC', 50, { move: 'wheel', armor: [2, 1, 1, 1], hp: 8, speed: 100, optics: OP.vg, stealth: 1.2, crew: 5, weapons: [['M242'], ['T62MG']] });
HA('c_jp_scouts', 'Reconnaissance Team', 'JP', 'cw', 'REC', 24, sq(5, [['T64RIFLE']], { stealth: 2.0, optics: OP.vg, transport: 'c_jp_jeep' }));
HA('c_jp_oh6', 'OH-6D', 'JP', 'cw', 'REC', 45, heli({ hp: 4, optics: OP.exc, speed: 210 }));
HA('c_jp_ah1s', 'AH-1S Cobra (JGSDF)', 'JP', 'cw', 'HEL', 130, heli({ hp: 8, armor: [1, 1, 1, 1], speed: 220, optics: OP.good, stealth: 0.85, weapons: [['TOW', 8], ['M197'], ['HYDRA']] }));
HA('c_jp_t87aa', 'Type 87 SPAAG', 'JP', 'cw', 'AA', 90, { armor: [3, 1, 1, 1], hp: 10, speed: 53, optics: OP.vg, crew: 3, weapons: [['GEPARD35']] });
HA('c_jp_tansam', 'Type 81 Tan-SAM', 'JP', 'cw', 'AA', 95, truck({ hp: 5, speed: 80, optics: OP.vg, crew: 3, weapons: [['TANSAM']] }));
HA('c_jp_stinger', 'Stinger Team (JGSDF)', 'JP', 'cw', 'AA', 30, crew(2, [['STINGER'], ['T64RIFLE']], { speed: 12, stealth: 1.8, optics: OP.good, transport: 'c_jp_jeep' }));
HA('c_jp_107', '107 mm M2 Mortar (1980s)', 'JP', 'cw', 'ART', 30, crew(6, [['M30'], ['M30S']], { transport: 'c_jp_truck' }));
HA('c_jp_t74sp', 'Type 74 105 mm SP Howitzer', 'JP', 'cw', 'ART', 60, { armor: [2, 1, 1, 1], hp: 9, speed: 50, crew: 4, swim: 120, weapons: [['L13'], ['L13S'], ['M2HB']] });
HA('c_jp_t75sp', 'Type 75 155 mm SP Howitzer', 'JP', 'cw', 'ART', 80, { armor: [2, 1, 1, 1], hp: 10, speed: 47, crew: 6, weapons: [['M185'], ['M185S'], ['M2HB']] });
HA('c_jp_fh70', 'FH70 155 mm Howitzer', 'JP', 'cw', 'ART', 65, crew(8, [['M185'], ['M185S']], { transport: 'c_jp_truck' }));
HA('c_jp_t75mrl', 'Type 75 130 mm MRL', 'JP', 'cw', 'ART', 100, { armor: [2, 1, 1, 1], hp: 9, speed: 53, crew: 3, weapons: [['T75MRL']] });
HA('c_jp_t67avlb', 'Type 67 AVLB', 'JP', 'cw', 'LOG', 40, avlb({ armor: [6, 3, 2, 1], speed: 45 }));
HA('c_jp_pt11', 'PT-11 class torpedo boat', 'JP', 'cw', 'NAV', 70, boat({ hp: 7, speed: 75, crew: 28, weapons: [['TORP53', 4], ['BOFORS40'], ['BOFORS40']] }));
HA('c_jp_pg', 'Mizutori-class patrol (subchaser)', 'JP', 'cw', 'NAV', 55, boat({ hp: 9, speed: 37, crew: 70, weapons: [['BOFORS40'], ['BOFORS40'], ['M2HB']] }));

// ======== NORTH KOREA, early Cold War (KPA 1950-65) ========
HA('e_kp_hq', 'GAZ-67 (Command, KPA)', 'KP', 'ecw', 'LOG', 22, truck({ cmd: true, speed: 75, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['DP28']] }));
HA('e_kp_truck', 'ZIS-5 (Troops, KPA)', 'KP', 'ecw', 'TRN', 5, truck({ buy: false, speed: 55, crew: 1 }));
HA('e_kp_supply', 'ZIS-5 (Supply, KPA)', 'KP', 'ecw', 'LOG', 25, truck({ speed: 55, supply: 450, crew: 2 }));
HA('e_kp_porters', 'A-frame Porter Column', 'KP', 'ecw', 'LOG', 14, truck({ move: 'foot', speed: 7, supply: 300, crew: 12, stealth: 1.7 }));
HA('e_kp_dump', 'Supply Column (KPA)', 'KP', 'ecw', 'LOG', 55, truck({ speed: 50, supply: 1500, depotKit: true, crew: 6 }));
HA('e_kp_btr', 'BTR-152 (KPA)', 'KP', 'ecw', 'TRN', 12, { buy: false, move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 65, crew: 2, weapons: [['SGM']] });
HA('e_kp_rifle', 'Rifle Squad (1950)', 'KP', 'ecw', 'INF', 13, sq(11, [['MOSIN'], ['DP28'], ['HGREN']]));
HA('e_kp_smg', 'Submachine-gun Squad (1950)', 'KP', 'ecw', 'INF', 15, sq(10, [['PPSH'], ['PPSH'], ['HGREN']], { speed: 15 }));
HA('e_kp_rifle60', 'Rifle Squad (1962)', 'KP', 'ecw', 'INF', 15, sq(9, [['AK47'], ['RPD'], ['RPG2']], { transport: 'e_kp_truck' }));
HA('e_kp_motor', 'Motor Rifle Squad (1965)', 'KP', 'ecw', 'INF', 17, sq(9, [['AK47'], ['RPD'], ['RPG2']], { transport: 'e_kp_btr' }));
HA('e_kp_ptrd', 'PTRD AT Rifle Team', 'KP', 'ecw', 'SUP', 10, crew(3, [['PTRD'], ['MOSIN']], { speed: 12, stealth: 1.7 }));
HA('e_kp_hmg', 'SG-43 Machine-gun Team', 'KP', 'ecw', 'SUP', 14, crew(5, [['SG43']], { speed: 9, stealth: 1.6 }));
HA('e_kp_45', '45 mm M-42 AT Gun', 'KP', 'ecw', 'SUP', 14, crew(5, [['M42_45']], { stealth: 1.7, transport: 'e_kp_truck' }));
HA('e_kp_zis3', '76 mm ZiS-3 (direct fire)', 'KP', 'ecw', 'SUP', 22, crew(6, [['T35_76']], { stealth: 1.5, transport: 'e_kp_truck' }));
HA('e_kp_su76', 'SU-76M (KPA)', 'KP', 'ecw', 'SUP', 30, { armor: [1, 1, 0, 0], hp: 8, speed: 45, stealth: 1.2, crew: 4, weapons: [['ZIS3']] });
HA('e_kp_t3485', 'T-34-85 (KPA)', 'KP', 'ecw', 'TNK', 55, { armor: [6, 3, 2, 1], hp: 10, speed: 52, optics: OP.poor, crew: 5, weapons: [['ZISS53'], ['DT']] });
HA('e_kp_t54', 'T-54A (KPA)', 'KP', 'ecw', 'TNK', 68, { armor: [9, 3, 2, 1], hp: 11, speed: 48, crew: 4, weapons: [['D10T'], ['SGM'], ['DSHK']] });
HA('e_kp_ba64', 'BA-64 (KPA)', 'KP', 'ecw', 'REC', 16, { move: 'wheel', armor: [1, 1, 0, 0], hp: 5, speed: 75, optics: OP.good, stealth: 1.4, crew: 2, weapons: [['DT']] });
HA('e_kp_scouts', 'Reconnaissance Squad (KPA)', 'KP', 'ecw', 'REC', 15, sq(6, [['PPSH']], { stealth: 2.0, optics: OP.good }));
HA('e_kp_pt76', 'PT-76 (KPA)', 'KP', 'ecw', 'REC', 30, { armor: [1, 1, 0, 0], hp: 8, speed: 44, optics: OP.good, crew: 3, swim: 60, weapons: [['D56T'], ['SGM']] });
HA('e_kp_dshk', 'DShK AA Team', 'KP', 'ecw', 'AA', 12, crew(4, [['DSHK']], { speed: 9, stealth: 1.6 }));
HA('e_kp_61k', '37 mm 61-K AA Gun', 'KP', 'ecw', 'AA', 20, crew(6, [['K61']], { transport: 'e_kp_truck' }));
HA('e_kp_zsu57', 'ZSU-57-2 (KPA)', 'KP', 'ecw', 'AA', 50, { armor: [1, 1, 0, 0], hp: 8, speed: 50, crew: 6, weapons: [['S68']] });
HA('e_kp_82', '82 mm BM-37 Mortar', 'KP', 'ecw', 'ART', 16, crew(5, [['BM37']], { speed: 9 }));
HA('e_kp_120', '120 mm PM-38 Mortar', 'KP', 'ecw', 'ART', 28, crew(6, [['PM38']], { transport: 'e_kp_truck' }));
HA('e_kp_m30', '122 mm M-30 (KPA)', 'KP', 'ecw', 'ART', 48, crew(8, [['M30_122']], { transport: 'e_kp_truck' }));
HA('e_kp_ml20', '152 mm ML-20 (KPA)', 'KP', 'ecw', 'ART', 62, crew(10, [['ML20']], { transport: 'e_kp_truck' }));
HA('e_kp_bm13', 'BM-13 Katyusha (KPA)', 'KP', 'ecw', 'ART', 70, truck({ speed: 55, crew: 3, weapons: [['BM13']] }));
HA('e_kp_p4', 'P-4 torpedo boat (KPA Navy)', 'KP', 'ecw', 'NAV', 40, boat({ hp: 5, speed: 80, crew: 12, weapons: [['TORP45'], ['DSHK'], ['DSHK']] }));
HA('e_kp_p6', 'P-6 torpedo boat (KPA Navy)', 'KP', 'ecw', 'NAV', 50, boat({ hp: 6, speed: 80, crew: 14, weapons: [['TORP53'], ['M2M3'], ['M2M3']] }));
HA('e_kp_komar', 'Komar missile boat (KPA Navy)', 'KP', 'ecw', 'NAV', 75, boat({ hp: 5, speed: 76, crew: 17, weapons: [['P15', 2], ['M2M3']] }));

// ======== SOUTH KOREA, early Cold War (ROK Army 1950-65) ========
HA('e_kr_hq', 'Jeep (Command, ROK)', 'KR', 'ecw', 'LOG', 22, truck({ cmd: true, speed: 85, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['M1919']] }));
HA('e_kr_truck', 'GMC CCKW (Troops, ROK)', 'KR', 'ecw', 'TRN', 5, truck({ buy: false, speed: 65, crew: 1 }));
HA('e_kr_supply', 'GMC CCKW (Supply, ROK)', 'KR', 'ecw', 'LOG', 25, truck({ speed: 65, supply: 450, crew: 2 }));
HA('e_kr_porters', 'Korean Service Corps (A-frames)', 'KR', 'ecw', 'LOG', 14, truck({ move: 'foot', speed: 7, supply: 300, crew: 12, stealth: 1.6 }));
HA('e_kr_dump', 'Supply Column (ROK)', 'KR', 'ecw', 'LOG', 55, truck({ speed: 55, supply: 1500, depotKit: true, crew: 6 }));
HA('e_kr_jeep', 'Jeep (ROK)', 'KR', 'ecw', 'TRN', 4, truck({ buy: false, speed: 85, stealth: 1.25, crew: 1, weapons: [['M1919']] }));
HA('e_kr_rifle', 'Rifle Squad (1950)', 'KR', 'ecw', 'INF', 13, sq(10, [['GARAND'], ['CARBINE'], ['BAR']]));
HA('e_kr_rifle53', 'Rifle Squad (1953)', 'KR', 'ecw', 'INF', 16, sq(10, [['GARAND'], ['BAR'], ['M20SB']], { transport: 'e_kr_truck' }));
HA('e_kr_marines', 'ROK Marines Squad', 'KR', 'ecw', 'INF', 20, sq(10, [['GARAND'], ['BAR'], ['M20SB']], { stealth: 1.6, optics: OP.good, transport: 'e_kr_truck' }));
HA('e_kr_hmg', 'M1917 Machine-gun Team (ROK)', 'KR', 'ecw', 'SUP', 14, crew(5, [['M1917MG']], { speed: 9, stealth: 1.6 }));
HA('e_kr_57rr', 'M18 57 mm Recoilless Team', 'KR', 'ecw', 'SUP', 12, crew(3, [['M18RR'], ['CARBINE']], { speed: 12, stealth: 1.7 }));
HA('e_kr_57', '57 mm M1 AT Gun (ROK)', 'KR', 'ecw', 'SUP', 16, crew(6, [['M1_57']], { stealth: 1.6, transport: 'e_kr_truck' }));
HA('e_kr_106', 'M40 106 mm RR (Jeep, ROK)', 'KR', 'ecw', 'SUP', 32, truck({ speed: 85, stealth: 1.3, optics: OP.med, crew: 2, weapons: [['M40RR']] }));
HA('e_kr_m36', 'M36 Jackson (ROK)', 'KR', 'ecw', 'SUP', 42, { armor: [4, 2, 1, 0], hp: 10, speed: 42, crew: 5, weapons: [['M3_90'], ['M2HB']] });
HA('e_kr_m4', 'M4A3E8 Sherman (ROK)', 'KR', 'ecw', 'TNK', 42, { armor: [5, 2, 2, 1], hp: 10, speed: 42, crew: 5, weapons: [['M1_76'], ['M2HB'], ['M1919']] });
HA('e_kr_m47', 'M47 Patton (ROK)', 'KR', 'ecw', 'TNK', 68, { armor: [7, 3, 2, 1], hp: 11, speed: 48, crew: 5, weapons: [['M36_90'], ['M2HB'], ['M1919']] });
HA('e_kr_m24', 'M24 Chaffee (ROK)', 'KR', 'ecw', 'REC', 30, { armor: [2, 1, 1, 0], hp: 8, speed: 56, optics: OP.good, crew: 5, weapons: [['M6_37'], ['M1919']] });
HA('e_kr_m8', 'M8 Greyhound (ROK)', 'KR', 'ecw', 'REC', 22, { move: 'wheel', armor: [1, 1, 0, 0], hp: 6, speed: 88, optics: OP.good, stealth: 1.3, crew: 4, weapons: [['M6_37'], ['M1919']] });
HA('e_kr_scouts', 'Reconnaissance Squad (ROK)', 'KR', 'ecw', 'REC', 15, sq(6, [['CARBINE'], ['GARAND']], { stealth: 1.9, optics: OP.good, transport: 'e_kr_jeep' }));
HA('e_kr_m16', 'M16 MGMC (ROK)', 'KR', 'ecw', 'AA', 28, { armor: [1, 1, 0, 0], hp: 7, speed: 64, crew: 5, weapons: [['M45QUAD']] });
HA('e_kr_bofors', '40 mm Bofors (ROK)', 'KR', 'ecw', 'AA', 28, crew(6, [['BOFORS40']], { transport: 'e_kr_truck' }));
HA('e_kr_81', '81 mm M1 Mortar (ROK)', 'KR', 'ecw', 'ART', 20, crew(5, [['M1_81'], ['M1_81S']], { speed: 9 }));
HA('e_kr_107', '4.2-inch M2 Mortar (ROK)', 'KR', 'ecw', 'ART', 28, crew(6, [['M30'], ['M30S']], { transport: 'e_kr_truck' }));
HA('e_kr_105', '105 mm M101 (ROK)', 'KR', 'ecw', 'ART', 44, crew(8, [['M2A1_105'], ['M2A1S']], { transport: 'e_kr_truck' }));
HA('e_kr_155', '155 mm M114 (ROK)', 'KR', 'ecw', 'ART', 58, crew(10, [['M1_155']], { transport: 'e_kr_truck' }));
HA('e_kr_pt', 'PT boat (ROKN, Higgins 78 ft)', 'KR', 'ecw', 'NAV', 48, boat({ hp: 6, speed: 70, crew: 12, weapons: [['TORP53'], ['OERLIKON2'], ['M2HB']] }));
HA('e_kr_pc', 'PC-701 Baekdusan (subchaser)', 'KR', 'ecw', 'NAV', 60, boat({ hp: 10, speed: 32, crew: 60, weapons: [['MK34_3IN'], ['OERLIKON2'], ['M2HB']] }));

// ======== NORTH KOREA, late Cold War (KPA 1975-89) ========
HA('c_kp_hq', 'UAZ-469 (Command, KPA)', 'KP', 'cw', 'LOG', 25, truck({ cmd: true, speed: 90, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['PKM']] }));
HA('c_kp_supply', 'Sungri-58 (Supply)', 'KP', 'cw', 'LOG', 28, truck({ speed: 60, supply: 500, crew: 2 }));
HA('c_kp_dump', 'Supply Column (KPA, 1980s)', 'KP', 'cw', 'LOG', 60, truck({ speed: 55, supply: 1500, depotKit: true, crew: 6 }));
HA('c_kp_truck', 'Sungri-58 (Troops)', 'KP', 'cw', 'TRN', 5, truck({ buy: false, speed: 60, crew: 1 }));
HA('c_kp_vtt', 'VTT-323', 'KP', 'cw', 'TRN', 16, { buy: false, armor: [2, 1, 1, 1], hp: 9, speed: 60, crew: 3, swim: 60, weapons: [['KPVT']] });
HA('c_kp_inf', 'Infantry Squad (1980s)', 'KP', 'cw', 'INF', 15, sq(10, [['AKM'], ['RPK'], ['RPG7']], { transport: 'c_kp_truck' }));
HA('c_kp_mech', 'Mechanized Infantry (VTT-323)', 'KP', 'cw', 'INF', 20, sq(9, [['AKM'], ['RPK'], ['RPG7']], { transport: 'c_kp_vtt' }));
HA('c_kp_light', 'Light Infantry (Sniper Brigade)', 'KP', 'cw', 'INF', 24, sq(8, [['AKM'], ['RPG7'], ['HGREN']], { stealth: 2.1, optics: OP.good, speed: 16 }));
HA('c_kp_sf', 'Special Purpose Forces Team', 'KP', 'cw', 'INF', 34, sq(6, [['AKM'], ['RPG7'], ['STRELA2', 1]], { stealth: 2.3, optics: OP.vg, speed: 16 }));
HA('c_kp_sagger', 'Malyutka (Sagger) Team (KPA)', 'KP', 'cw', 'SUP', 24, crew(3, [['MALYUTKA', 4], ['AKM']], { speed: 12, stealth: 1.8 }));
HA('c_kp_b10', 'B-10 Recoilless Team (KPA)', 'KP', 'cw', 'SUP', 16, crew(5, [['B10']], { speed: 8 }));
HA('c_kp_brdmat', 'BRDM-2 Malyutka (KPA)', 'KP', 'cw', 'SUP', 42, { move: 'wheel', armor: [2, 1, 1, 1], hp: 7, speed: 85, optics: OP.good, stealth: 1.2, crew: 2, swim: 60, weapons: [['MALYUTKA', 14]] });
HA('c_kp_chonma', "Ch'ŏnma-ho", 'KP', 'cw', 'TNK', 72, { armor: [10, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['U5TS'], ['PKT'], ['DSHK']] });
HA('c_kp_t55', 'T-55 (KPA)', 'KP', 'cw', 'TNK', 58, { armor: [9, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['D10T'], ['SGM']] });
HA('c_kp_t59', 'Type 59 (KPA)', 'KP', 'cw', 'TNK', 52, { armor: [9, 3, 2, 1], hp: 11, speed: 50, optics: OP.poor, crew: 4, weapons: [['D10T'], ['SGM']] });
HA('c_kp_pt76', 'PT-76 (KPA, 1980s)', 'KP', 'cw', 'REC', 28, { armor: [1, 1, 0, 0], hp: 8, speed: 44, optics: OP.good, crew: 3, swim: 60, weapons: [['D56T'], ['SGM']] });
HA('c_kp_brdm', 'BRDM-2 (KPA)', 'KP', 'cw', 'REC', 28, { move: 'wheel', armor: [2, 1, 1, 1], hp: 7, speed: 90, optics: OP.vg, stealth: 1.3, crew: 4, swim: 60, weapons: [['KPVT']] });
HA('c_kp_recon', 'Reconnaissance Bureau Team', 'KP', 'cw', 'REC', 22, sq(5, [['AKM']], { stealth: 2.2, optics: OP.vg }));
HA('c_kp_zu23', 'ZU-23-2 (KPA)', 'KP', 'cw', 'AA', 22, crew(5, [['ZU23']], { transport: 'c_kp_truck' }));
HA('c_kp_zsu57', 'ZSU-57-2 (KPA, 1980s)', 'KP', 'cw', 'AA', 45, { armor: [1, 1, 0, 0], hp: 8, speed: 50, crew: 6, weapons: [['S68']] });
HA('c_kp_strela', 'Strela-2 Team (KPA)', 'KP', 'cw', 'AA', 22, crew(3, [['STRELA2'], ['AKM']], { speed: 12, stealth: 1.8, optics: OP.good }));
HA('c_kp_107', 'Type 63 107 mm MRL', 'KP', 'cw', 'ART', 34, crew(5, [['T63MRL']], { transport: 'c_kp_truck' }));
HA('c_kp_120', '120 mm Mortar (KPA)', 'KP', 'cw', 'ART', 28, crew(6, [['PM38']], { transport: 'c_kp_truck' }));
HA('c_kp_d30', '122 mm D-30 (KPA)', 'KP', 'cw', 'ART', 48, crew(8, [['D30']], { transport: 'c_kp_truck' }));
HA('c_kp_m46', '130 mm M-46 (KPA)', 'KP', 'cw', 'ART', 68, crew(8, [['M46_130']], { transport: 'c_kp_truck' }));
HA('c_kp_koksan', '170 mm M1978 Koksan', 'KP', 'cw', 'ART', 120, { armor: [1, 1, 0, 0], hp: 10, speed: 40, optics: OP.poor, crew: 8, weapons: [['KOKSAN']] });
HA('c_kp_bm21', 'BM-21 Grad (KPA)', 'KP', 'cw', 'ART', 105, truck({ speed: 70, crew: 3, weapons: [['GRAD']] }));
HA('c_kp_mtu', 'MTU-55 (KPA)', 'KP', 'cw', 'LOG', 38, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
HA('c_kp_osa', 'Osa I (Soju) missile boat', 'KP', 'cw', 'NAV', 90, boat({ hp: 9, speed: 70, crew: 30, weapons: [['P15'], ['AK230'], ['AK230']] }));
HA('c_kp_sohung', 'Sohung missile boat', 'KP', 'cw', 'NAV', 70, boat({ hp: 5, speed: 72, crew: 19, weapons: [['P15', 2], ['M2M3']] }));
HA('c_kp_shershen', 'Shershen torpedo boat (KPA)', 'KP', 'cw', 'NAV', 65, boat({ hp: 7, speed: 80, crew: 23, weapons: [['TORP53', 4], ['AK230'], ['AK230']] }));
HA('c_kp_chaho', 'Chaho fire-support craft', 'KP', 'cw', 'NAV', 55, boat({ hp: 6, speed: 75, crew: 12, weapons: [['GRAD'], ['KPVT'], ['KPVT']] }));

// ======== SOUTH KOREA, late Cold War (ROK Army 1975-89) ========
HA('c_kr_hq', 'KM151 (Command)', 'KR', 'cw', 'LOG', 30, truck({ cmd: true, speed: 95, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['M60']] }));
HA('c_kr_kifvcp', 'K277 Command Post', 'KR', 'cw', 'LOG', 55, { cmd: true, armor: [3, 1, 1, 1], hp: 9, speed: 70, crew: 4, swim: 60, weapons: [['M2HB']] });
HA('c_kr_supply', 'KM250 (Supply)', 'KR', 'cw', 'LOG', 30, truck({ speed: 80, supply: 550, crew: 2 }));
HA('c_kr_dump', 'Supply Column (ROK, 1980s)', 'KR', 'cw', 'LOG', 70, truck({ speed: 65, supply: 1500, depotKit: true, crew: 6 }));
HA('c_kr_truck', 'KM250 (Troops)', 'KR', 'cw', 'TRN', 6, truck({ buy: false, speed: 80, crew: 1 }));
HA('c_kr_kifv', 'K200 KIFV', 'KR', 'cw', 'TRN', 20, { buy: false, armor: [3, 1, 1, 1], hp: 9, speed: 74, crew: 3, swim: 60, weapons: [['M2HB'], ['M60']] });
HA('c_kr_m113', 'M113 (ROK)', 'KR', 'cw', 'TRN', 15, { buy: false, armor: [2, 1, 1, 1], hp: 8, speed: 60, crew: 2, swim: 60, weapons: [['M2HB']] });
HA('c_kr_jeep', 'KM131 Jeep', 'KR', 'cw', 'TRN', 4, truck({ buy: false, speed: 95, stealth: 1.25, crew: 1 }));
HA('c_kr_inf', 'Rifle Squad (1980s)', 'KR', 'cw', 'INF', 18, sq(10, [['K2RIFLE'], ['K3LMG'], ['M72']], { transport: 'c_kr_truck' }));
HA('c_kr_mech', 'Mechanized Squad (K200)', 'KR', 'cw', 'INF', 25, sq(9, [['K2RIFLE'], ['K3LMG'], ['M72']], { transport: 'c_kr_kifv' }));
HA('c_kr_mech77', 'Mechanized Squad (M113, 1977)', 'KR', 'cw', 'INF', 21, sq(10, [['M16'], ['M60'], ['M72']], { transport: 'c_kr_m113' }));
HA('c_kr_ranger', 'Ranger Team', 'KR', 'cw', 'INF', 30, sq(7, [['K2RIFLE'], ['K3LMG'], ['M67RR']], { stealth: 2.0, optics: OP.good }));
HA('c_kr_90rr', 'M67 90 mm Recoilless Team', 'KR', 'cw', 'SUP', 16, crew(3, [['M67RR'], ['K2RIFLE']], { speed: 12, stealth: 1.8 }));
HA('c_kr_tow', 'TOW Jeep (ROK)', 'KR', 'cw', 'SUP', 45, truck({ speed: 95, stealth: 1.3, optics: OP.good, crew: 3, weapons: [['TOW', 7]] }));
HA('c_kr_106', 'M40 106 mm RR Jeep (ROK)', 'KR', 'cw', 'SUP', 28, truck({ speed: 90, stealth: 1.3, optics: OP.med, crew: 2, weapons: [['M40RR']] }));
HA('c_kr_k1', 'K1 (88 Tank)', 'KR', 'cw', 'TNK', 145, { armor: [16, 5, 2, 2], hp: 12, speed: 65, optics: OP.vg, crew: 4, weapons: [['KM68'], ['M2HB'], ['M60']] });
HA('c_kr_m48a5k', 'M48A5K', 'KR', 'cw', 'TNK', 95, { armor: [9, 3, 2, 1], hp: 11, speed: 48, optics: OP.good, crew: 4, weapons: [['M68'], ['M2HB'], ['M60']] });
HA('c_kr_m48a3k', 'M48A3K', 'KR', 'cw', 'TNK', 75, { armor: [8, 3, 2, 1], hp: 11, speed: 48, optics: OP.med, crew: 4, weapons: [['M41_90'], ['M2HB'], ['M60']] });
HA('c_kr_scout', 'K200 Reconnaissance', 'KR', 'cw', 'REC', 30, { armor: [3, 1, 1, 1], hp: 9, speed: 74, optics: OP.vg, stealth: 1.1, crew: 4, swim: 60, weapons: [['M2HB']] });
HA('c_kr_recon', 'Reconnaissance Team (ROK)', 'KR', 'cw', 'REC', 22, sq(5, [['K2RIFLE']], { stealth: 2.0, optics: OP.vg, transport: 'c_kr_jeep' }));
HA('c_kr_500md', '500MD Defender (TOW)', 'KR', 'cw', 'HEL', 95, heli({ hp: 5, speed: 230, optics: OP.good, weapons: [['TOW', 4]] }));
HA('c_kr_vulcan', 'M167 Vulcan (ROK)', 'KR', 'cw', 'AA', 32, crew(4, [['VULCAN']], { transport: 'c_kr_truck' }));
HA('c_kr_redeye', 'Redeye Team (ROK)', 'KR', 'cw', 'AA', 24, crew(2, [['STRELA2'], ['K2RIFLE']], { speed: 12, stealth: 1.8, optics: OP.good, transport: 'c_kr_jeep' }));
HA('c_kr_81', 'KM187 81 mm Mortar', 'KR', 'cw', 'ART', 22, crew(5, [['L16'], ['L16S']], { speed: 9 }));
HA('c_kr_107', '4.2-inch Mortar (ROK, 1980s)', 'KR', 'cw', 'ART', 28, crew(6, [['M30'], ['M30S']], { transport: 'c_kr_truck' }));
HA('c_kr_kh178', '105 mm KH178', 'KR', 'cw', 'ART', 45, crew(8, [['L13'], ['L13S']], { transport: 'c_kr_truck' }));
HA('c_kr_kh179', '155 mm KH179', 'KR', 'cw', 'ART', 62, crew(10, [['KH179'], ['M185S']], { transport: 'c_kr_truck' }));
HA('c_kr_k55', 'K55 155 mm SP', 'KR', 'cw', 'ART', 85, { armor: [2, 1, 1, 1], hp: 10, speed: 56, crew: 6, weapons: [['M185'], ['M185S'], ['M2HB']] });
HA('c_kr_k136', 'K136 Kooryong MRL', 'KR', 'cw', 'ART', 100, truck({ speed: 80, crew: 3, weapons: [['KOORYONG']] }));
HA('c_kr_avlb', 'M48 AVLB (ROK)', 'KR', 'cw', 'LOG', 42, avlb({ armor: [7, 3, 2, 1], speed: 48 }));
HA('c_kr_pkm', 'Chamsuri-class patrol boat (PKM)', 'KR', 'cw', 'NAV', 55, boat({ hp: 6, speed: 70, crew: 15, weapons: [['EMER30'], ['OERLIKON2'], ['M2HB']] }));
HA('c_kr_paekku', 'Paek Ku-class missile gunboat (PSMM)', 'KR', 'cw', 'NAV', 110, boat({ hp: 10, speed: 74, crew: 32, weapons: [['STD_SSM'], ['OTO76'], ['EMER30']] }));
HA('c_kr_ulsan', 'Patrol Killer (Dong Hae corvette)', 'KR', 'cw', 'NAV', 95, boat({ hp: 14, speed: 57, crew: 95, weapons: [['OTO76'], ['EMER30'], ['BOFORS40']] }));

// ======== WEST GERMANY, early Cold War (Bundeswehr 1958-65) ========
HA('e_frg_hq', 'DKW Munga (Führung)', 'FRG', 'ecw', 'LOG', 22, truck({ cmd: true, speed: 95, stealth: 1.3, optics: OP.med, crew: 2, weapons: [['MG42_59']] }));
HA('e_frg_supply', 'Magirus-Deutz Jupiter (Versorgung)', 'FRG', 'ecw', 'LOG', 30, truck({ speed: 70, supply: 550, crew: 2 }));
HA('e_frg_dump', 'Versorgungskolonne', 'FRG', 'ecw', 'LOG', 65, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
HA('e_frg_hs30', 'SPz 12-3 (HS.30)', 'FRG', 'ecw', 'TRN', 25, { buy: false, armor: [3, 1, 1, 1], hp: 9, speed: 58, crew: 3, weapons: [['HS820']] });
HA('e_frg_truck', 'Unimog S (Mannschaft)', 'FRG', 'ecw', 'TRN', 5, truck({ buy: false, speed: 80, crew: 1 }));
HA('e_frg_munga', 'DKW Munga', 'FRG', 'ecw', 'TRN', 4, truck({ buy: false, speed: 95, stealth: 1.3, crew: 1 }));
HA('e_frg_pzgren', 'Panzergrenadiergruppe (HS.30)', 'FRG', 'ecw', 'INF', 24, sq(8, [['G3'], ['MG42_59'], ['PZF44']], { transport: 'e_frg_hs30' }));
HA('e_frg_jaeger', 'Jägergruppe', 'FRG', 'ecw', 'INF', 18, sq(10, [['G3'], ['MG42_59'], ['PZF44']], { transport: 'e_frg_truck' }));
HA('e_frg_cobra', 'Cobra Panzerabwehrtrupp', 'FRG', 'ecw', 'SUP', 26, crew(3, [['COBRA810', 4], ['G3']], { speed: 12, stealth: 1.7, transport: 'e_frg_munga' }));
HA('e_frg_106', '106 mm LG (Munga)', 'FRG', 'ecw', 'SUP', 30, truck({ speed: 90, stealth: 1.3, optics: OP.med, crew: 2, weapons: [['M40RR']] }));
HA('e_frg_jpzk', 'Kanonenjagdpanzer', 'FRG', 'ecw', 'SUP', 60, { armor: [7, 2, 1, 1], hp: 10, speed: 70, stealth: 1.3, optics: OP.good, crew: 4, weapons: [['M41_90'], ['MG42_59']] });
HA('e_frg_m47', 'M47 (Bundeswehr)', 'FRG', 'ecw', 'TNK', 68, { armor: [7, 3, 2, 1], hp: 11, speed: 48, crew: 5, weapons: [['M36_90'], ['M2HB'], ['MG42_59']] });
HA('e_frg_m48', 'M48A2 (Bundeswehr)', 'FRG', 'ecw', 'TNK', 78, { armor: [8, 3, 2, 1], hp: 11, speed: 48, optics: OP.good, crew: 4, weapons: [['M41_90'], ['M2HB'], ['MG42_59']] });
HA('e_frg_leo1', 'Leopard 1 (1965)', 'FRG', 'ecw', 'TNK', 100, { armor: [7, 3, 2, 1], hp: 11, speed: 65, optics: OP.vg, crew: 4, weapons: [['L7'], ['MG42_59']] });
HA('e_frg_spzkurz', 'SPz 11-2 kurz (Hotchkiss)', 'FRG', 'ecw', 'REC', 32, { armor: [2, 1, 1, 1], hp: 7, speed: 58, optics: OP.vg, stealth: 1.3, crew: 3, weapons: [['HS820']] });
HA('e_frg_m41', 'M41 (Bundeswehr)', 'FRG', 'ecw', 'REC', 42, { armor: [3, 1, 1, 0], hp: 9, speed: 72, optics: OP.good, crew: 4, weapons: [['M32_76'], ['MG42_59']] });
HA('e_frg_spaeh', 'Spähtrupp', 'FRG', 'ecw', 'REC', 18, sq(5, [['G3']], { stealth: 2.0, optics: OP.good, transport: 'e_frg_munga' }));
HA('e_frg_m42', 'M42 Duster (Bundeswehr)', 'FRG', 'ecw', 'AA', 45, { armor: [2, 1, 1, 0], hp: 9, speed: 72, crew: 6, weapons: [['TWIN40']] });
HA('e_frg_bofors', '40 mm L/70 Flak', 'FRG', 'ecw', 'AA', 30, crew(7, [['BOFORS40']], { transport: 'e_frg_truck' }));
HA('e_frg_120', '120 mm Mörser (Tampella)', 'FRG', 'ecw', 'ART', 30, crew(6, [['SANI'], ['SANIS']], { transport: 'e_frg_truck' }));
HA('e_frg_m52', 'M52 105 mm SP', 'FRG', 'ecw', 'ART', 55, { armor: [1, 1, 0, 0], hp: 9, speed: 56, crew: 5, weapons: [['M2A1_105'], ['M2A1S'], ['M2HB']] });
HA('e_frg_m44', 'M44 155 mm SP (Bundeswehr)', 'FRG', 'ecw', 'ART', 62, { armor: [1, 1, 0, 0], hp: 9, speed: 56, crew: 5, weapons: [['M1_155'], ['M2HB']] });
HA('e_frg_lars', 'LARS-1 110 mm MRL', 'FRG', 'ecw', 'ART', 95, truck({ speed: 75, crew: 3, weapons: [['LARS']] }));
HA('e_frg_jaguar', 'Schnellboot Jaguar class', 'FRG', 'ecw', 'NAV', 60, boat({ hp: 7, speed: 78, crew: 39, weapons: [['TORP53', 4], ['BOFORS40'], ['BOFORS40']] }));

// ======== FRANCE, early Cold War (1956-65) ========
HA('e_fr_hq', 'Hotchkiss M201 (Commandement)', 'FR', 'ecw', 'LOG', 22, truck({ cmd: true, speed: 90, stealth: 1.3, optics: OP.med, crew: 2, weapons: [['AA52']] }));
HA('e_fr_supply', 'Simca Marmon SUMB (Ravitaillement)', 'FR', 'ecw', 'LOG', 28, truck({ speed: 70, supply: 500, crew: 2 }));
HA('e_fr_dump', 'Colonne de ravitaillement', 'FR', 'ecw', 'LOG', 62, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
HA('e_fr_vtt', 'AMX-VTT', 'FR', 'ecw', 'TRN', 18, { buy: false, armor: [2, 1, 1, 1], hp: 8, speed: 60, crew: 3, weapons: [['AA52']] });
HA('e_fr_truck', 'Simca SUMB (Troupe)', 'FR', 'ecw', 'TRN', 5, truck({ buy: false, speed: 70, crew: 1 }));
HA('e_fr_jeep', 'Hotchkiss M201', 'FR', 'ecw', 'TRN', 4, truck({ buy: false, speed: 90, stealth: 1.3, crew: 1 }));
HA('e_fr_meca', 'Groupe de combat mécanisé', 'FR', 'ecw', 'INF', 22, sq(10, [['MAS49'], ['AA52'], ['STRIM']], { transport: 'e_fr_vtt' }));
HA('e_fr_inf', "Groupe d'infanterie", 'FR', 'ecw', 'INF', 16, sq(10, [['MAS49'], ['AA52'], ['ENERGA']], { transport: 'e_fr_truck' }));
HA('e_fr_para', 'Groupe parachutiste', 'FR', 'ecw', 'INF', 26, sq(9, [['MAS49'], ['AA52'], ['STRIM']], { stealth: 1.7, optics: OP.good, transport: 'e_fr_jeep' }));
HA('e_fr_ss11', 'Jeep SS.11', 'FR', 'ecw', 'SUP', 35, truck({ speed: 90, stealth: 1.3, optics: OP.good, crew: 3, weapons: [['SS11', 6]] }));
HA('e_fr_amx13ss', 'AMX-13 SS.11', 'FR', 'ecw', 'SUP', 50, { armor: [2, 1, 1, 0], hp: 8, speed: 60, optics: OP.good, crew: 3, weapons: [['SS11', 4], ['CN75']] });
HA('e_fr_amx13', 'AMX-13/75', 'FR', 'ecw', 'TNK', 50, { armor: [2, 1, 1, 0], hp: 8, speed: 60, optics: OP.good, crew: 3, weapons: [['CN75'], ['AA52']] });
HA('e_fr_m47', 'M47 Patton (Armée de terre)', 'FR', 'ecw', 'TNK', 68, { armor: [7, 3, 2, 1], hp: 11, speed: 48, crew: 5, weapons: [['M36_90'], ['M2HB'], ['AA52']] });
HA('e_fr_ebr', 'Panhard EBR 90', 'FR', 'ecw', 'REC', 40, { move: 'wheel', armor: [2, 1, 1, 0], hp: 8, speed: 100, optics: OP.good, stealth: 1.2, crew: 4, weapons: [['EBR90'], ['AA52']] });
HA('e_fr_ferret', 'Ferret (cavalerie)', 'FR', 'ecw', 'REC', 18, { move: 'wheel', armor: [1, 1, 0, 0], hp: 5, speed: 93, optics: OP.good, stealth: 1.4, crew: 2, weapons: [['AA52']] });
HA('e_fr_recce', 'Patrouille de reconnaissance', 'FR', 'ecw', 'REC', 18, sq(5, [['MAS49']], { stealth: 2.0, optics: OP.good, transport: 'e_fr_jeep' }));
HA('e_fr_bofors', '40 mm Bofors (1950s)', 'FR', 'ecw', 'AA', 28, crew(6, [['BOFORS40']], { transport: 'e_fr_truck' }));
HA('e_fr_120', '120 mm Brandt AM-50', 'FR', 'ecw', 'ART', 30, crew(6, [['SANI'], ['SANIS']], { transport: 'e_fr_truck' }));
HA('e_fr_amx105', 'AMX Mk 61 105 mm SP', 'FR', 'ecw', 'ART', 55, { armor: [1, 1, 0, 0], hp: 8, speed: 60, crew: 5, weapons: [['OB105M50'], ['M2A1S']] });
HA('e_fr_m101', '105 mm HM2 (France)', 'FR', 'ecw', 'ART', 42, crew(8, [['M2A1_105'], ['M2A1S']], { transport: 'e_fr_truck' }));
HA('e_fr_155', '155 mm M50', 'FR', 'ecw', 'ART', 60, crew(10, [['M1_155']], { transport: 'e_fr_truck' }));

// crews and river crossing for these units
for (const d of AHIST) {
  d.crew = d.type === 'inf' ? 0 : (d.crew || 3);
  d.swim = d.type === 'inf' ? 180 : (d.swim || 0);
  d.amph = d.type !== 'inf' && d.type !== 'boat' && d.swim > 0;
}

// ---------------- orbats ----------------
const AORB = [
  // World War I
  { id: 'jp1914', name: '18th Division (Tsingtao, 1914)', nation: 'JP', era: 'ww1', year: 1914, desc: "Japan's siege of the German fortress at Tsingtao: dense infantry and sappers digging forward under 28 cm siege howitzers.",
    units: 'w1jp_hq:4 w1jp_staff:1 w1jp_wagon:6 w1jp_porters:4 w1jp_dump:2 w1jp_inf:28 w1jp_sappers:8 w1jp_hmg:8 w1jp_cav:3 w1jp_scouts:4 w1jp_mtn:6 w1jp_75:8 w1jp_150:4 w1jp_280:2' },
  // early Cold War: Korea
  { id: 'kp1950', name: 'KPA Infantry Division (Seoul, June 1950)', nation: 'KP', era: 'ecw', year: 1950, desc: 'The invasion of 25 June: veteran riflemen and SMG troops behind SU-76s and a regiment of T-34-85s.',
    units: 'e_kp_hq:4 e_kp_truck:0 e_kp_supply:4 e_kp_porters:6 e_kp_dump:2 e_kp_rifle:24 e_kp_smg:10 e_kp_ptrd:8 e_kp_hmg:8 e_kp_45:6 e_kp_zis3:6 e_kp_su76:8 e_kp_t3485:9 e_kp_ba64:3 e_kp_scouts:4 e_kp_dshk:6 e_kp_82:9 e_kp_120:6 e_kp_m30:6 e_kp_p4:2' },
  { id: 'kp1950tank', name: '105th Armoured Division (1950)', nation: 'KP', era: 'ecw', year: 1950, desc: "The spearhead that took Seoul: T-34-85s with motorised infantry, before the bazookas and Pershings arrived.",
    units: 'e_kp_hq:4 e_kp_supply:4 e_kp_dump:2 e_kp_rifle:12 e_kp_smg:8 e_kp_ptrd:4 e_kp_hmg:4 e_kp_45:4 e_kp_su76:6 e_kp_t3485:24 e_kp_ba64:4 e_kp_scouts:3 e_kp_61k:4 e_kp_82:6 e_kp_m30:6' },
  { id: 'kp1965', name: 'KPA Mechanized Division (1965)', nation: 'KP', era: 'ecw', year: 1965, desc: 'The rebuilt KPA of the 1960s: T-54s, BTR-152s and Katyushas along the DMZ.',
    units: 'e_kp_hq:4 e_kp_supply:6 e_kp_dump:2 e_kp_rifle60:12 e_kp_motor:12 e_kp_hmg:6 e_kp_zis3:4 e_kp_su76:6 e_kp_t54:12 e_kp_t3485:9 e_kp_pt76:4 e_kp_scouts:4 e_kp_61k:4 e_kp_zsu57:3 e_kp_120:6 e_kp_m30:9 e_kp_ml20:3 e_kp_bm13:3 e_kp_p6:2 e_kp_komar:2' },
  { id: 'kr1950', name: 'ROK Infantry Division (June 1950)', nation: 'KR', era: 'ecw', year: 1950, desc: 'The ROK Army on the day of the invasion: riflemen and 57 mm guns with no tanks and little artillery.',
    units: 'e_kr_hq:4 e_kr_supply:4 e_kr_porters:4 e_kr_dump:2 e_kr_rifle:27 e_kr_hmg:8 e_kr_57rr:9 e_kr_57:6 e_kr_m8:4 e_kr_scouts:4 e_kr_bofors:2 e_kr_81:9 e_kr_105:6 e_kr_pt:2' },
  { id: 'kr1953', name: 'ROK Capital Division (1953)', nation: 'KR', era: 'ecw', year: 1953, desc: 'A hardened ROK division of the outpost war, rebuilt with Shermans, M36s and US artillery.',
    units: 'e_kr_hq:4 e_kr_supply:6 e_kr_porters:6 e_kr_dump:2 e_kr_rifle53:24 e_kr_marines:6 e_kr_hmg:8 e_kr_57rr:6 e_kr_106:4 e_kr_m36:6 e_kr_m4:9 e_kr_m24:4 e_kr_scouts:4 e_kr_m16:4 e_kr_bofors:3 e_kr_81:9 e_kr_107:6 e_kr_105:9 e_kr_155:3 e_kr_pt:2 e_kr_pc:1' },
  { id: 'kr1965', name: 'ROK Infantry Division (1965)', nation: 'KR', era: 'ecw', year: 1965, desc: 'The army that went to Vietnam: M47s, recoilless rifles and a full US-pattern artillery group.',
    units: 'e_kr_hq:4 e_kr_supply:6 e_kr_dump:2 e_kr_rifle53:24 e_kr_marines:4 e_kr_hmg:6 e_kr_106:6 e_kr_m36:4 e_kr_m47:12 e_kr_m24:4 e_kr_scouts:4 e_kr_m16:4 e_kr_bofors:3 e_kr_107:6 e_kr_105:9 e_kr_155:6 e_kr_pc:2' },
  // early Cold War: Japan
  { id: 'jp1955', name: 'JGSDF Infantry Division (1955)', nation: 'JP', era: 'ecw', year: 1955, desc: 'The first Self-Defense Force divisions, equipped from US stocks: Garands, M24s and Shermans.',
    units: 'e_jp_hq:4 e_jp_supply:6 e_jp_dump:2 e_jp_rifle:27 e_jp_m4:9 e_jp_m24:6 e_jp_scouts:4 e_jp_m55:4 e_jp_m42:2 e_jp_107:6 e_jp_105:9 e_jp_155:3 e_jp_pt:2' },
  { id: 'jp1965', name: '7th Division (Hokkaido, 1965)', nation: 'JP', era: 'ecw', year: 1965, desc: 'The JGSDF\'s mechanised division facing the Soviet threat to Hokkaido: Type 61s, Type 60 APCs and the first Japanese ATGM.',
    units: 'e_jp_hq:4 e_jp_supply:6 e_jp_dump:2 e_jp_mech:15 e_jp_rifle:9 e_jp_mat:8 e_jp_rr:6 e_jp_t61:18 e_jp_m41:6 e_jp_m24:4 e_jp_scouts:4 e_jp_m42:4 e_jp_m55:3 e_jp_107:6 e_jp_105:9 e_jp_155:6 e_jp_pt:2' },
  // early Cold War: more 1960s divisions
  { id: 'frg1962', name: 'Panzergrenadierdivision (Bundeswehr, 1962)', nation: 'FRG', era: 'ecw', year: 1962, desc: 'The young Bundeswehr on the inner German border: HS.30s, M48s and the first Kanonenjagdpanzer.',
    units: 'e_frg_hq:4 e_frg_supply:6 e_frg_dump:2 e_frg_pzgren:18 e_frg_jaeger:6 e_frg_cobra:6 e_frg_106:4 e_frg_jpzk:6 e_frg_m48:12 e_frg_m47:6 e_frg_spzkurz:6 e_frg_m41:3 e_frg_spaeh:4 e_frg_m42:4 e_frg_bofors:3 e_frg_120:6 e_frg_m52:9 e_frg_m44:3 e_frg_lars:2 e_frg_jaguar:2' },
  { id: 'frg1965pz', name: 'Panzerdivision (Bundeswehr, 1965)', nation: 'FRG', era: 'ecw', year: 1965, desc: 'The first Leopards arrive: a panzer division of Leopard 1s and M48s with Panzergrenadiers in HS.30s.',
    units: 'e_frg_hq:4 e_frg_supply:6 e_frg_dump:2 e_frg_pzgren:12 e_frg_cobra:4 e_frg_jpzk:4 e_frg_leo1:18 e_frg_m48:12 e_frg_spzkurz:6 e_frg_spaeh:3 e_frg_m42:6 e_frg_120:6 e_frg_m52:6 e_frg_m44:6 e_frg_lars:3' },
  { id: 'fr1960', name: '7e Division mécanique rapide (1960)', nation: 'FR', era: 'ecw', year: 1960, desc: "France's light, fast 'Javelot' division: AMX-13s, EBRs, SS.11 jeeps and AMX-VTTs.",
    units: 'e_fr_hq:4 e_fr_supply:6 e_fr_dump:2 e_fr_meca:15 e_fr_inf:6 e_fr_ss11:6 e_fr_amx13ss:4 e_fr_amx13:18 e_fr_m47:6 e_fr_ebr:8 e_fr_ferret:3 e_fr_recce:4 e_fr_bofors:4 e_fr_120:6 e_fr_amx105:9 e_fr_155:3' },
  { id: 'fr1962para', name: '11e Division parachutiste (1962)', nation: 'FR', era: 'ecw', year: 1962, desc: 'Paratroopers back from Algeria: light infantry with recoilless guns, SS.11s and jeeps.',
    units: 'e_fr_hq:4 e_fr_supply:4 e_fr_dump:1 e_fr_para:27 e_fr_ss11:6 e_fr_ferret:3 e_fr_recce:6 e_fr_bofors:3 e_fr_120:6 e_fr_m101:6' },
  { id: 'us1963armd', name: 'US Armored Division (ROAD, 1963)', nation: 'US', era: 'ecw', year: 1963, desc: 'A ROAD armored division in Germany: M48A2s and M59-borne infantry with self-propelled artillery.',
    units: 'e_us_hq:4 e_us_m35:6 e_us_dump:2 e_us_mech:18 e_us_m40jeep:6 e_us_m56:3 e_us_m48:24 e_us_m41:6 e_us_scouts:4 e_us_m42:6 e_us_81:6 e_us_m44:9 e_us_m48avlb:2' },
  { id: 'us1958ab', name: '101st Airborne Division (Pentomic, 1958)', nation: 'US', era: 'ecw', year: 1958, desc: 'The atomic-age airborne division: five battle groups with M56 Scorpions, recoilless jeeps and light guns.',
    units: 'e_us_hq:4 e_us_m35:3 e_us_dump:1 e_us_rifle:30 e_us_m40jeep:9 e_us_m56:6 e_us_scouts:4 e_us_m16:3 e_us_81:9 e_us_m101:6' },
  { id: 'uk1963armd', name: '1st Division (BAOR, 1963)', nation: 'UK', era: 'ecw', year: 1963, desc: 'BAOR at the height of the Rhine Army: Centurions and Conquerors, Saracen-borne infantry and Saladins.',
    units: 'e_uk_hq:4 e_uk_bedford:6 e_uk_dump:2 e_uk_sec:18 e_uk_wombat:6 e_uk_cent:18 e_uk_conq:6 e_uk_saladin:6 e_uk_ferret:4 e_uk_bofors:4 e_uk_3in:6 e_uk_25pdr:9 e_uk_centavlb:2' },
  { id: 'su1962td', name: 'Soviet Tank Division (GSFG, 1962)', nation: 'SU', era: 'ecw', year: 1962, desc: 'A Group of Soviet Forces in Germany tank division at the time of the Berlin crisis: T-54s and T-10M heavies.',
    units: 'e_su_hq:4 e_su_zil:6 e_su_dump:2 e_su_motor:15 e_su_b10:6 e_su_d44:4 e_su_t54:27 e_su_t10:9 e_su_pt76:4 e_su_scouts:4 e_su_zsu57:6 e_su_120:6 e_su_m30:9 e_su_m46:3 e_su_mtu:2' },
  { id: 'su1965mrd', name: 'Soviet Motor Rifle Division (1965)', nation: 'SU', era: 'ecw', year: 1965, desc: 'Motor riflemen in BTR-152s with T-54s, recoilless guns and plenty of tube artillery.',
    units: 'e_su_hq:4 e_su_zil:6 e_su_dump:2 e_su_motor:21 e_su_rifle:6 e_su_b10:9 e_su_d44:6 e_su_t54:15 e_su_pt76:4 e_su_scouts:4 e_su_zsu57:4 e_su_120:9 e_su_m30:9 e_su_m46:6' },
  // late Cold War: Korea and Japan
  { id: 'kp1985', name: 'KPA Mechanized Corps (1985)', nation: 'KP', era: 'cw', year: 1985, desc: "The DMZ breakthrough force: Ch'ŏnma-hos and VTT-323s under a sky full of Koksan and Grad fire.",
    units: 'c_kp_hq:4 c_kp_supply:6 c_kp_dump:2 c_kp_mech:15 c_kp_inf:9 c_kp_light:6 c_kp_sagger:6 c_kp_brdmat:4 c_kp_chonma:18 c_kp_t55:9 c_kp_t59:6 c_kp_pt76:4 c_kp_brdm:3 c_kp_recon:4 c_kp_zsu57:4 c_kp_zu23:6 c_kp_strela:6 c_kp_120:6 c_kp_d30:9 c_kp_m46:6 c_kp_koksan:4 c_kp_bm21:4 c_kp_mtu:2 c_kp_osa:2 c_kp_shershen:2 c_kp_chaho:2' },
  { id: 'kp1985sf', name: 'KPA Light Infantry & Special Forces (1985)', nation: 'KP', era: 'cw', year: 1985, desc: 'Infiltrators for the mountains and the rear: light infantry, sniper brigades and special purpose teams with mortars and MRLs.',
    units: 'c_kp_hq:3 c_kp_supply:3 c_kp_dump:1 c_kp_light:18 c_kp_sf:12 c_kp_inf:9 c_kp_sagger:6 c_kp_b10:6 c_kp_recon:6 c_kp_strela:6 c_kp_zu23:3 c_kp_107:9 c_kp_120:6 c_kp_sohung:2 c_kp_chaho:2' },
  { id: 'kr1987', name: 'ROK Capital Mechanized Division (1987)', nation: 'KR', era: 'cw', year: 1987, desc: "The 'Tiger' Division with the brand-new K1 tank and K200 KIFV, K55 SP guns and Kooryong rockets.",
    units: 'c_kr_hq:4 c_kr_kifvcp:2 c_kr_supply:6 c_kr_dump:2 c_kr_mech:18 c_kr_inf:6 c_kr_90rr:6 c_kr_tow:6 c_kr_k1:18 c_kr_m48a5k:12 c_kr_scout:4 c_kr_recon:4 c_kr_500md:3 c_kr_vulcan:6 c_kr_redeye:6 c_kr_107:6 c_kr_k55:9 c_kr_kh179:3 c_kr_k136:3 c_kr_avlb:2 c_kr_pkm:2 c_kr_paekku:2' },
  { id: 'kr1980', name: 'ROK Infantry Division (DMZ, 1980)', nation: 'KR', era: 'cw', year: 1980, desc: 'A front-line infantry division on the DMZ: M48A3Ks, recoilless rifles, TOW jeeps and rangers.',
    units: 'c_kr_hq:4 c_kr_supply:6 c_kr_dump:2 c_kr_inf:24 c_kr_mech77:6 c_kr_ranger:4 c_kr_90rr:9 c_kr_106:6 c_kr_tow:4 c_kr_m48a3k:12 c_kr_m48a5k:4 c_kr_recon:4 c_kr_vulcan:4 c_kr_redeye:6 c_kr_81:9 c_kr_107:6 c_kr_kh178:9 c_kr_kh179:3 c_kr_pkm:2 c_kr_ulsan:1' },
  { id: 'jp1985', name: '7th Armored Division (JGSDF, 1985)', nation: 'JP', era: 'cw', year: 1985, desc: "Japan's only armoured division, in Hokkaido: Type 74s, Type 73 APCs and Type 75 SP artillery.",
    units: 'c_jp_hq:4 c_jp_supply:6 c_jp_dump:2 c_jp_mech:15 c_jp_t89:3 c_jp_jyumat:6 c_jp_chumat:6 c_jp_t74:24 c_jp_t87rcv:4 c_jp_scouts:4 c_jp_oh6:2 c_jp_ah1s:3 c_jp_t87aa:4 c_jp_tansam:2 c_jp_stinger:6 c_jp_107:6 c_jp_t75sp:9 c_jp_t75mrl:3 c_jp_t67avlb:2 c_jp_pt11:2' },
  { id: 'jp1985inf', name: 'JGSDF Infantry Division (Northern Army, 1985)', nation: 'JP', era: 'cw', year: 1985, desc: 'A Hokkaido infantry division: truck-borne infantry with Jyu-MATs and Type 60 recoilless, Type 61s and FH70s.',
    units: 'c_jp_hq:4 c_jp_supply:6 c_jp_dump:2 c_jp_rifle:24 c_jp_mech:3 c_jp_jyumat:6 c_jp_chumat:6 c_jp_rr:6 c_jp_t74:9 c_jp_t61:9 c_jp_t87rcv:2 c_jp_scouts:4 c_jp_oh6:2 c_jp_ah1s:2 c_jp_stinger:6 c_jp_107:9 c_jp_t74sp:3 c_jp_fh70:9 c_jp_pt11:2 c_jp_pg:1' },
];
for (const o of AORB) {
  o.builtin = true;
  o.units = o.units.split(/\s+/).filter(Boolean).map(s => { const [k, n] = s.split(':'); return [k, +n]; }).filter(([k, n]) => n > 0);
  for (const [k] of o.units) if (!DEFS[k]) console.error('units_asia: orbat', o.id, 'has unknown unit', k);
  ORB.BUILTIN.push(o);
}
