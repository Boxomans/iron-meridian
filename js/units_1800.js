'use strict';
// ======================= THE NINETEENTH CENTURY (1800–1899) =======================
// Three eras before the Great War. Black-powder weapons are slow and short-ranged; squads are companies
// in miniature. Shock troops (cavalry, spearmen, warriors) have `charge` (how far they will rush a visible
// enemy) and `shock` (the morale hit when they arrive). Field guns fire round shot (direct, small burst that
// ploughs through ranks) and canister (short-range, wide cone); howitzers and rockets fire indirectly.
ERAS.unshift(
  { id: 'nap', name: 'Napoleonic Era', short: '1800s', years: '1800–1830' },
  { id: 'mid', name: 'Rifle-Musket Era', short: '1850s', years: '1846–1866' },
  { id: 'col', name: 'Late Nineteenth Century', short: '1870s', years: '1867–1899' },
);
for (const e of ERAS) ERA[e.id] = e;
for (const n of [
  { id: 'LK', name: 'Lakota Sioux', short: 'LAK', home: 'R' },
  { id: 'CM', name: 'Comanche', short: 'COM', home: 'R' },
  { id: 'ZU', name: 'Zulu Kingdom', short: 'ZUL', home: 'R' },
]) { NATIONS.push(n); NATION[n.id] = n; }

// ---------------- weapons ----------------
const NW = {
  // ---- hand-to-hand
  BAYONET: { n: 'Bayonet', k: 'SA', rg: 15, he: 0.55, sup: 18, acc: 0.55, mov: 0.6, rt: 3, am: 999 },
  SABRE: { n: 'Sabre', k: 'SA', rg: 15, he: 0.8, sup: 28, acc: 0.6, mov: 1, rt: 2.5, am: 999 },
  HSABRE: { n: 'Heavy cavalry sword', k: 'SA', rg: 15, he: 1.0, sup: 34, acc: 0.6, mov: 1, rt: 2.5, am: 999 },
  LANCE: { n: 'Lance', k: 'SA', rg: 18, he: 1.0, sup: 32, acc: 0.6, mov: 1, rt: 3, am: 999 },
  PIKE: { n: 'Pike / yari', k: 'SA', rg: 18, he: 0.75, sup: 22, acc: 0.55, mov: 0.6, rt: 3, am: 999 },
  KATANA: { n: 'Katana', k: 'SA', rg: 12, he: 0.95, sup: 30, acc: 0.6, mov: 1, rt: 2.5, am: 999 },
  IKLWA: { n: 'Iklwa stabbing spear', k: 'SA', rg: 12, he: 1.1, sup: 32, acc: 0.6, mov: 1, rt: 2.5, am: 999 },
  WARCLUB: { n: 'War club & tomahawk', k: 'SA', rg: 12, he: 0.85, sup: 26, acc: 0.6, mov: 1, rt: 2.5, am: 999 },
  // ---- thrown and drawn
  ASSEGAI: { n: 'Throwing assegai', k: 'SA', rg: 35, he: 0.45, sup: 14, acc: 0.4, mov: 0.8, rt: 5, am: 3 },
  BOW: { n: 'Horse bow', k: 'SA', rg: 110, he: 0.25, sup: 7, acc: 0.32, mov: 0.8, rt: 3, am: 60 },
  YUMI: { n: 'Yumi longbow', k: 'SA', rg: 160, he: 0.25, sup: 7, acc: 0.3, mov: 0.4, rt: 3.5, am: 60 },
  // ---- muskets and rifles
  MATCHLOCK: { n: 'Tanegashima matchlock', k: 'SA', rg: 100, he: 0.4, sup: 10, acc: 0.2, mov: 0, rt: 25, am: 40 },
  TRADEMUSKET: { n: 'Old trade musket', k: 'SA', rg: 100, he: 0.35, sup: 8, acc: 0.12, mov: 0.2, rt: 25, am: 20 },
  MUSKET: { n: 'Smoothbore musket (volley)', k: 'SA', rg: 150, he: 0.6, sup: 12, acc: 0.22, mov: 0, rt: 18, am: 60 },
  CHARLEVILLE: { n: 'Charleville 1777 (volley)', k: 'SA', rg: 150, he: 0.6, sup: 12, acc: 0.22, mov: 0, rt: 18, am: 60 },
  BROWNBESS: { n: 'Brown Bess (volley)', k: 'SA', rg: 150, he: 0.62, sup: 12, acc: 0.23, mov: 0, rt: 17, am: 60 },
  BAKER: { n: 'Baker rifle', k: 'SA', rg: 260, he: 0.35, sup: 8, acc: 0.34, mov: 0.1, rt: 25, am: 60 },
  KENTUCKY: { n: 'Long rifle', k: 'SA', rg: 260, he: 0.33, sup: 7, acc: 0.34, mov: 0.1, rt: 28, am: 50 },
  FLCARBINE: { n: 'Flintlock carbine & pistols', k: 'SA', rg: 90, he: 0.3, sup: 7, acc: 0.18, mov: 0.5, rt: 20, am: 30 },
  RIFLEMUSKET: { n: 'Rifle-musket (Minié)', k: 'SA', rg: 300, he: 0.5, sup: 10, acc: 0.3, mov: 0.1, rt: 18, am: 60 },
  ENFIELD53: { n: 'Pattern 1853 Enfield', k: 'SA', rg: 320, he: 0.5, sup: 10, acc: 0.31, mov: 0.1, rt: 18, am: 60 },
  SPRINGFIELD61: { n: 'Springfield M1861', k: 'SA', rg: 300, he: 0.5, sup: 10, acc: 0.3, mov: 0.1, rt: 18, am: 60 },
  MINIE_FR: { n: 'Fusil Minié 1849', k: 'SA', rg: 280, he: 0.48, sup: 10, acc: 0.29, mov: 0.1, rt: 19, am: 60 },
  SMOOTH_RU: { n: 'Russian 1845 smoothbore', k: 'SA', rg: 150, he: 0.55, sup: 11, acc: 0.2, mov: 0, rt: 18, am: 60 },
  SHARPS: { n: 'Sharps carbine', k: 'SA', rg: 250, he: 0.32, sup: 8, acc: 0.3, mov: 0.4, rt: 8, am: 80 },
  SPENCER: { n: 'Spencer repeater', k: 'SA', rg: 250, he: 0.33, sup: 10, acc: 0.3, mov: 0.5, rt: 4, am: 100 },
  REVOLVER: { n: 'Colt revolvers', k: 'SA', rg: 35, he: 0.4, sup: 12, acc: 0.4, mov: 1, rt: 3, am: 60 },
  BREECH_COL: { n: 'Breech-loading rifle', k: 'SA', rg: 400, he: 0.32, sup: 7, acc: 0.34, mov: 0.2, rt: 6, am: 150 },
  MARTINI: { n: 'Martini-Henry', k: 'SA', rg: 420, he: 0.35, sup: 8, acc: 0.36, mov: 0.2, rt: 6, am: 150 },
  CHASSEPOT: { n: 'Chassepot 1866', k: 'SA', rg: 450, he: 0.32, sup: 8, acc: 0.36, mov: 0.2, rt: 5, am: 150 },
  BERDAN: { n: 'Berdan II', k: 'SA', rg: 420, he: 0.33, sup: 8, acc: 0.35, mov: 0.2, rt: 6, am: 150 },
  TRAPDOOR: { n: 'Springfield Trapdoor M1873', k: 'SA', rg: 420, he: 0.34, sup: 8, acc: 0.35, mov: 0.2, rt: 7, am: 150 },
  CARBINE73: { n: 'Springfield carbine M1873', k: 'SA', rg: 300, he: 0.3, sup: 8, acc: 0.32, mov: 0.4, rt: 7, am: 100 },
  WINCHESTER: { n: 'Winchester repeater', k: 'SA', rg: 180, he: 0.3, sup: 10, acc: 0.3, mov: 0.6, rt: 3, am: 120 },
  MURATA: { n: 'Murata Type 18', k: 'SA', rg: 420, he: 0.32, sup: 8, acc: 0.36, mov: 0.2, rt: 6, am: 150 },
  MINIE_JP: { n: 'Enfield / Minié (Boshin)', k: 'SA', rg: 300, he: 0.48, sup: 10, acc: 0.29, mov: 0.1, rt: 19, am: 60 },
  GATLING: { n: 'Gatling gun', k: 'SA', rg: 900, he: 0.4, sup: 16, acc: 0.3, mov: 0, rt: 1.2, am: 400 },
  MITRAILLEUSE: { n: 'Reffye mitrailleuse', k: 'SA', rg: 1400, he: 0.42, sup: 16, acc: 0.3, mov: 0, rt: 2, am: 300 },
  // ---- smoothbore field guns: round shot (direct, a little burst through the ranks) and canister
  ROUND6: { n: '6-pdr round shot', k: 'HE', rg: 900, ap: 2, he: 0.9, rad: 6, sup: 20, acc: 0.35, mov: 0, rt: 15, am: 60 },
  ROUND9: { n: '9-pdr round shot', k: 'HE', rg: 1000, ap: 3, he: 1.1, rad: 7, sup: 24, acc: 0.35, mov: 0, rt: 17, am: 60 },
  ROUND12: { n: '12-pdr round shot', k: 'HE', rg: 1100, ap: 4, he: 1.3, rad: 8, sup: 28, acc: 0.35, mov: 0, rt: 20, am: 60 },
  CANISTER: { n: 'Canister', k: 'HE', rg: 280, ap: 0, he: 0.9, rad: 26, sup: 38, acc: 0.6, mov: 0, rt: 15, am: 20 },
  NAPOLEON12: { n: '12-pdr Napoleon (shell)', k: 'HE', rg: 1400, ap: 3, he: 1.3, rad: 12, sup: 30, acc: 0.35, mov: 0, rt: 18, am: 60 },
  PARROTT10: { n: '10-pdr Parrott rifle', k: 'HE', rg: 1800, ap: 3, he: 1.1, rad: 10, sup: 26, acc: 0.42, mov: 0, rt: 18, am: 60 },
  RML9: { n: 'RML 9-pdr', k: 'HE', rg: 1800, ap: 3, he: 1.2, rad: 12, sup: 28, acc: 0.42, mov: 0, rt: 15, am: 60 },
  KRUPP4: { n: 'Krupp 4-pdr breechloader', k: 'HE', rg: 2200, ap: 3, he: 1.2, rad: 12, sup: 28, acc: 0.45, mov: 0, rt: 10, am: 60 },
  CANON4: { n: 'Canon de 4 La Hitte', k: 'HE', rg: 2000, ap: 3, he: 1.1, rad: 12, sup: 26, acc: 0.4, mov: 0, rt: 15, am: 60 },
  OZUTSU: { n: 'Ōzutsu bronze cannon', k: 'HE', rg: 700, ap: 2, he: 0.9, rad: 6, sup: 20, acc: 0.3, mov: 0, rt: 30, am: 30 },
  HOTCHKISS165: { n: 'Hotchkiss 1.65-inch mountain gun', k: 'HE', rg: 2500, ap: 2, he: 0.9, rad: 10, sup: 24, acc: 0.45, mov: 0, rt: 8, am: 60 },
  // ---- indirect: howitzers, mortars and rockets
  HOW55: { n: '5.5-inch howitzer', k: 'ARTY', ind: 1, rg: 1500, mn: 200, ap: 1, he: 1.4, rad: 18, sup: 34, rt: 25, burst: 4, rs: 40, rl: 4, am: 30, disp: 90 },
  HOW6FR: { n: 'Obusier de 6 pouces', k: 'ARTY', ind: 1, rg: 1500, mn: 200, ap: 1, he: 1.4, rad: 18, sup: 34, rt: 25, burst: 4, rs: 40, rl: 4, am: 30, disp: 90 },
  LICORNE: { n: 'Licorne howitzer', k: 'ARTY', ind: 1, rg: 1700, mn: 200, ap: 1, he: 1.4, rad: 18, sup: 34, rt: 22, burst: 4, rs: 40, rl: 4, am: 30, disp: 90 },
  CONGREVE: { n: 'Congreve rockets', k: 'ARTY', ind: 1, rg: 2000, mn: 300, ap: 0, he: 0.8, rad: 14, sup: 40, rt: 40, sal: 8, si: 0.6, rl: 6, am: 24, disp: 320 },
  HALE: { n: 'Hale rockets', k: 'ARTY', ind: 1, rg: 1800, mn: 300, ap: 0, he: 0.9, rad: 14, sup: 40, rt: 40, sal: 6, si: 0.6, rl: 6, am: 18, disp: 260 },
  MORTAR13: { n: '13-inch siege mortar', k: 'ARTY', ind: 1, rg: 3800, mn: 500, ap: 3, he: 3.5, rad: 40, sup: 60, rt: 90, burst: 2, rs: 120, rl: 8, am: 10, disp: 140 },
  COEHORN: { n: 'Coehorn mortar', k: 'ARTY', ind: 1, rg: 1100, mn: 100, ap: 1, he: 1.0, rad: 14, sup: 28, rt: 20, burst: 4, rs: 30, rl: 3, am: 30, disp: 70 },
};
// fire was dense and close: a company's volley into a packed line at 100 m drops several men, so muzzle-loaders
// hit hard per shot (and each shot is a volley); breech-loaders and bows fire faster with lighter blows
for (const k in NW) {
  const w = NW[k];
  if (w.k !== 'SA' || w.rg <= 40) continue;
  if (w.rt >= 15) { w.he = +(w.he * 3).toFixed(2); w.sup += 8; } else if (w.rt >= 3) { w.he = +(w.he * 2).toFixed(2); w.sup += 3; }
}
NW.CANISTER.he = 1.6;
for (const k in NW) if (W[k]) console.error('units_1800: weapon key clash', k);
Object.assign(W, NW);

const NHIST = [];
const HN = (key, name, nation, era, cat, cost, o) => { H(key, name, nation, era, cat, cost, o); NHIST.push(DEFS[key]); };
// building blocks
const coy = (hp, w, o) => sq(hp, w, Object.assign({ speed: 7, stealth: 1.0 }, o));                 // a company in close order
const lightcoy = (hp, w, o) => sq(hp, w, Object.assign({ speed: 9, stealth: 1.7, optics: OP.good }, o)); // skirmishers / riflemen
const cav = (hp, w, o) => sq(hp, w, Object.assign({ speed: 34, stealth: 0.9, optics: OP.good, charge: 300, shock: 35 }, o));
const hcav = (hp, w, o) => cav(hp, w, Object.assign({ speed: 30, charge: 280, shock: 48 }, o));
const warriors = (hp, w, o) => sq(hp, w, Object.assign({ speed: 13, stealth: 1.8, charge: 200, shock: 32 }, o));
const gun = (hp, w, o) => crew(hp, w, Object.assign({ speed: 4, stealth: 1.0 }, o));                // field gun and its team
const hgun = (hp, w, o) => crew(hp, w, Object.assign({ speed: 16, stealth: 1.0 }, o));              // horse artillery
const wagon = (o) => truck(Object.assign({ speed: 8, crew: 3, stealth: 0.9 }, o));
const staff = (w, o) => sq(6, w, Object.assign({ cmd: true, speed: 28, optics: OP.good, stealth: 1.1 }, o));
const pack = (o) => truck(Object.assign({ move: 'foot', speed: 9, crew: 6, stealth: 1.3 }, o));

// ================= NAPOLEONIC ERA (1800–1830) =================
// --- United Kingdom (Peninsula & Waterloo)
HN('n_uk_hq', 'Staff of the Duke (Command)', 'UK', 'nap', 'LOG', 30, staff([['FLCARBINE'], ['SABRE']]));
HN('n_uk_wagon', 'Commissariat Wagon', 'UK', 'nap', 'LOG', 14, wagon({ supply: 300 }));
HN('n_uk_mules', 'Mule Train', 'UK', 'nap', 'LOG', 12, pack({ supply: 200 }));
HN('n_uk_dump', 'Royal Waggon Train Park', 'UK', 'nap', 'LOG', 50, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('n_uk_line', 'Line Infantry Company', 'UK', 'nap', 'INF', 16, coy(14, [['BROWNBESS'], ['BAYONET']]));
HN('n_uk_guards', 'Foot Guards Company', 'UK', 'nap', 'INF', 22, coy(15, [['BROWNBESS'], ['BAYONET']], { optics: OP.good }));
HN('n_uk_high', 'Highland Company', 'UK', 'nap', 'INF', 20, coy(14, [['BROWNBESS'], ['BAYONET']], { charge: 80, shock: 22 }));
HN('n_uk_light', 'Light Company', 'UK', 'nap', 'INF', 16, lightcoy(10, [['BROWNBESS'], ['BAYONET']]));
HN('n_uk_95th', '95th Rifles Company', 'UK', 'nap', 'REC', 22, lightcoy(9, [['BAKER'], ['BAYONET']], { stealth: 2.0, optics: OP.vg }));
HN('n_uk_ldrag', 'Light Dragoons', 'UK', 'nap', 'REC', 20, cav(8, [['FLCARBINE'], ['SABRE']]));
HN('n_uk_hdrag', 'Heavy Dragoons (Union Brigade)', 'UK', 'nap', 'TNK', 30, hcav(9, [['HSABRE']]));
HN('n_uk_9pdr', '9-pdr Foot Battery', 'UK', 'nap', 'SUP', 32, gun(9, [['ROUND9'], ['CANISTER']]));
HN('n_uk_rha', '6-pdr Royal Horse Artillery', 'UK', 'nap', 'SUP', 30, hgun(8, [['ROUND6'], ['CANISTER']]));
HN('n_uk_how', '5.5-inch Howitzer', 'UK', 'nap', 'ART', 30, gun(8, [['HOW55']]));
HN('n_uk_rocket', 'Congreve Rocket Troop', 'UK', 'nap', 'ART', 30, crew(6, [['CONGREVE']], { speed: 18 }));

// --- France (Grande Armée)
HN('n_fr_hq', "L'Empereur et son état-major", 'FR', 'nap', 'LOG', 32, staff([['FLCARBINE'], ['SABRE']]));
HN('n_fr_wagon', 'Caisson du train', 'FR', 'nap', 'LOG', 14, wagon({ supply: 300 }));
HN('n_fr_dump', "Parc d'artillerie", 'FR', 'nap', 'LOG', 50, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('n_fr_ligne', 'Fusiliers de ligne', 'FR', 'nap', 'INF', 15, coy(14, [['CHARLEVILLE'], ['BAYONET']], { charge: 60, shock: 18 }));
HN('n_fr_gren', 'Grenadiers à pied de la Garde', 'FR', 'nap', 'INF', 26, coy(15, [['CHARLEVILLE'], ['BAYONET']], { optics: OP.good, charge: 90, shock: 28 }));
HN('n_fr_volt', 'Voltigeurs', 'FR', 'nap', 'INF', 16, lightcoy(10, [['CHARLEVILLE'], ['BAYONET']]));
HN('n_fr_chass', 'Chasseurs à cheval', 'FR', 'nap', 'REC', 20, cav(8, [['FLCARBINE'], ['SABRE']]));
HN('n_fr_lanc', 'Chevau-légers lanciers', 'FR', 'nap', 'REC', 24, cav(8, [['LANCE']], { shock: 40 }));
HN('n_fr_cuir', 'Cuirassiers', 'FR', 'nap', 'TNK', 34, hcav(10, [['HSABRE'], ['FLCARBINE']], { shock: 52 }));
HN('n_fr_12', 'Canon de 12 (batterie à pied)', 'FR', 'nap', 'SUP', 36, gun(10, [['ROUND12'], ['CANISTER']]));
HN('n_fr_6', 'Canon de 6 (artillerie à cheval)', 'FR', 'nap', 'SUP', 30, hgun(8, [['ROUND6'], ['CANISTER']]));
HN('n_fr_how', 'Obusier de 6 pouces', 'FR', 'nap', 'ART', 30, gun(8, [['HOW6FR']]));
// 1812: the multinational Grande Armée that marched on Moscow
HN('n_fr_vistule', 'Légion de la Vistule (Polish infantry)', 'FR', 'nap', 'INF', 17, coy(14, [['CHARLEVILLE'], ['BAYONET']], { charge: 70, shock: 22 }));
HN('n_fr_rhin', 'Rhine Confederation line', 'FR', 'nap', 'INF', 13, coy(14, [['CHARLEVILLE'], ['BAYONET']], { charge: 50, shock: 15 }));
HN('n_fr_drag', 'Dragons', 'FR', 'nap', 'TNK', 26, hcav(10, [['HSABRE'], ['FLCARBINE']], { shock: 42 }));
HN('n_fr_carab', 'Carabiniers-à-cheval', 'FR', 'nap', 'TNK', 36, hcav(10, [['HSABRE'], ['FLCARBINE']], { shock: 55 }));
HN('n_fr_pollanc', 'Lanciers polonais de la Garde', 'FR', 'nap', 'REC', 28, cav(8, [['LANCE'], ['SABRE']], { shock: 46 }));

// --- Russian Empire (1812)
HN('n_ru_hq', 'Kutuzov and Staff', 'RU', 'nap', 'LOG', 28, staff([['FLCARBINE'], ['SABRE']]));
HN('n_ru_wagon', 'Supply Wagon (1812)', 'RU', 'nap', 'LOG', 13, wagon({ supply: 300 }));
HN('n_ru_dump', 'Artillery Park', 'RU', 'nap', 'LOG', 48, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('n_ru_musk', 'Musketeer Company', 'RU', 'nap', 'INF', 14, coy(15, [['MUSKET'], ['BAYONET']], { charge: 70, shock: 22 }));
HN('n_ru_gren', 'Grenadier Company', 'RU', 'nap', 'INF', 20, coy(15, [['MUSKET'], ['BAYONET']], { charge: 90, shock: 28 }));
HN('n_ru_jager', 'Jäger Company', 'RU', 'nap', 'INF', 16, lightcoy(10, [['MUSKET'], ['BAYONET']]));
HN('n_ru_opol', 'Opolchenie Militia', 'RU', 'nap', 'INF', 8, coy(14, [['PIKE'], ['TRADEMUSKET']], { charge: 60, shock: 14 }));
HN('n_ru_cossack', 'Don Cossacks', 'RU', 'nap', 'REC', 18, cav(8, [['LANCE'], ['FLCARBINE']], { speed: 38, stealth: 1.4, shock: 30 }));
HN('n_ru_hussar', 'Hussars', 'RU', 'nap', 'REC', 20, cav(8, [['SABRE'], ['FLCARBINE']]));
HN('n_ru_cuir', 'Cuirassiers (1812)', 'RU', 'nap', 'TNK', 32, hcav(10, [['HSABRE']], { shock: 50 }));
HN('n_ru_12', '12-pdr Position Battery', 'RU', 'nap', 'SUP', 34, gun(10, [['ROUND12'], ['CANISTER']]));
HN('n_ru_6', '6-pdr Horse Battery', 'RU', 'nap', 'SUP', 28, hgun(8, [['ROUND6'], ['CANISTER']]));
HN('n_ru_licorne', 'Licorne Howitzer', 'RU', 'nap', 'ART', 30, gun(8, [['LICORNE']]));

// --- United States (War of 1812)
HN('n_us_hq', 'General and Staff (1812)', 'US', 'nap', 'LOG', 25, staff([['FLCARBINE'], ['SABRE']]));
HN('n_us_wagon', 'Supply Wagon (1812)', 'US', 'nap', 'LOG', 13, wagon({ supply: 300 }));
HN('n_us_dump', 'Quartermaster Depot (1812)', 'US', 'nap', 'LOG', 45, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('n_us_reg', 'Regular Infantry Company', 'US', 'nap', 'INF', 15, coy(13, [['CHARLEVILLE'], ['BAYONET']]));
HN('n_us_militia', 'Militia Company', 'US', 'nap', 'INF', 8, coy(13, [['MUSKET']], { stealth: 1.3 }));
HN('n_us_rifle', 'Rifle Regiment Company', 'US', 'nap', 'REC', 20, lightcoy(9, [['KENTUCKY']], { stealth: 2.1, optics: OP.vg }));
HN('n_us_drag', 'Light Dragoons (US)', 'US', 'nap', 'REC', 18, cav(8, [['FLCARBINE'], ['SABRE']]));
HN('n_us_6', '6-pdr Field Gun (US)', 'US', 'nap', 'SUP', 28, gun(8, [['ROUND6'], ['CANISTER']]));
HN('n_us_12', '12-pdr Field Gun (US)', 'US', 'nap', 'SUP', 33, gun(10, [['ROUND12'], ['CANISTER']]));

// --- Japan (late Edo)
HN('n_jp_hq', 'Daimyō and Retinue', 'JP', 'nap', 'LOG', 28, staff([['KATANA'], ['YUMI']]));
HN('n_jp_porters', 'Porters (ninsoku)', 'JP', 'nap', 'LOG', 10, pack({ supply: 200 }));
HN('n_jp_dump', 'Han Storehouse', 'JP', 'nap', 'LOG', 40, wagon({ supply: 1500, depotKit: true, crew: 12 }));
HN('n_jp_samurai', 'Samurai Retainers', 'JP', 'nap', 'INF', 22, coy(10, [['YUMI'], ['KATANA']], { speed: 9, charge: 100, shock: 30 }));
HN('n_jp_yari', 'Ashigaru Yari Company', 'JP', 'nap', 'INF', 10, coy(14, [['PIKE']], { charge: 50, shock: 18 }));
HN('n_jp_teppo', 'Ashigaru Teppō Company', 'JP', 'nap', 'INF', 12, coy(12, [['MATCHLOCK'], ['PIKE']]));
HN('n_jp_yumi', 'Ashigaru Archers', 'JP', 'nap', 'INF', 10, lightcoy(10, [['YUMI']]));
HN('n_jp_cav', 'Mounted Samurai', 'JP', 'nap', 'TNK', 26, hcav(7, [['PIKE'], ['KATANA']], { shock: 40 }));
HN('n_jp_scouts', 'Shinobi Scouts', 'JP', 'nap', 'REC', 16, lightcoy(4, [['YUMI'], ['KATANA']], { stealth: 2.4, optics: OP.vg, speed: 12 }));
HN('n_jp_ozutsu', 'Ōzutsu Bronze Cannon', 'JP', 'nap', 'SUP', 22, gun(8, [['OZUTSU']]));

// --- Zulu Kingdom (Shaka, 1820s)
HN('n_zu_hq', 'Shaka and the Izinduna', 'ZU', 'nap', 'LOG', 25, staff([['IKLWA'], ['ASSEGAI']], { speed: 16, stealth: 1.6 }));
HN('n_zu_udibi', 'Udibi Carrier Boys', 'ZU', 'nap', 'LOG', 8, pack({ supply: 200, speed: 12 }));
HN('n_zu_cattle', 'Royal Cattle Kraal', 'ZU', 'nap', 'LOG', 35, pack({ supply: 1200, depotKit: true, speed: 6, crew: 14 }));
HN('n_zu_ibutho', 'Ibutho (Young Regiment)', 'ZU', 'nap', 'INF', 12, warriors(14, [['IKLWA'], ['ASSEGAI']]));
HN('n_zu_veteran', 'Married Veterans (Head)', 'ZU', 'nap', 'INF', 16, warriors(15, [['IKLWA'], ['ASSEGAI']], { shock: 38, speed: 12 }));
HN('n_zu_horns', 'Horn Runners', 'ZU', 'nap', 'REC', 14, warriors(10, [['IKLWA'], ['ASSEGAI']], { speed: 17, charge: 260, optics: OP.good }));
HN('n_zu_scouts', 'Izinhloli Spies', 'ZU', 'nap', 'REC', 10, warriors(3, [['ASSEGAI']], { stealth: 2.4, optics: OP.vg, speed: 16, charge: 0 }));

// ================= RIFLE-MUSKET ERA (1846–1866) =================
// --- United Kingdom (Crimea, 1854)
HN('m_uk_hq', 'Lord Raglan and Staff', 'UK', 'mid', 'LOG', 28, staff([['REVOLVER'], ['SABRE']]));
HN('m_uk_wagon', 'Land Transport Corps Wagon', 'UK', 'mid', 'LOG', 14, wagon({ supply: 300 }));
HN('m_uk_dump', 'Balaklava Supply Base', 'UK', 'mid', 'LOG', 50, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('m_uk_line', 'Line Infantry (Enfield)', 'UK', 'mid', 'INF', 18, coy(13, [['ENFIELD53'], ['BAYONET']]));
HN('m_uk_high', '93rd Highlanders (Thin Red Line)', 'UK', 'mid', 'INF', 22, coy(13, [['ENFIELD53'], ['BAYONET']], { optics: OP.good }));
HN('m_uk_guards', 'Guards Brigade', 'UK', 'mid', 'INF', 22, coy(14, [['ENFIELD53'], ['BAYONET']], { charge: 80, shock: 24 }));
HN('m_uk_rifles', 'Rifle Brigade', 'UK', 'mid', 'REC', 22, lightcoy(9, [['ENFIELD53'], ['BAYONET']], { stealth: 2.0, optics: OP.vg }));
HN('m_uk_light', 'Light Brigade (Light Dragoons)', 'UK', 'mid', 'REC', 24, cav(8, [['SABRE'], ['FLCARBINE']], { shock: 40 }));
HN('m_uk_heavy', 'Heavy Brigade', 'UK', 'mid', 'TNK', 30, hcav(9, [['HSABRE']]));
HN('m_uk_9pdr', '9-pdr Field Battery', 'UK', 'mid', 'SUP', 32, gun(9, [['ROUND9'], ['CANISTER']]));
HN('m_uk_how', '24-pdr Howitzer', 'UK', 'mid', 'ART', 34, gun(9, [['HOW55']]));
HN('m_uk_siege', '13-inch Siege Mortar', 'UK', 'mid', 'ART', 60, crew(12, [['MORTAR13']], { speed: 2 }));

// --- France (Crimea & Solferino)
HN('m_fr_hq', 'Maréchal et état-major', 'FR', 'mid', 'LOG', 28, staff([['REVOLVER'], ['SABRE']]));
HN('m_fr_wagon', "Fourgon de l'intendance", 'FR', 'mid', 'LOG', 14, wagon({ supply: 300 }));
HN('m_fr_dump', 'Parc de siège', 'FR', 'mid', 'LOG', 50, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('m_fr_ligne', 'Infanterie de ligne (1854)', 'FR', 'mid', 'INF', 17, coy(13, [['MINIE_FR'], ['BAYONET']], { charge: 70, shock: 22 }));
HN('m_fr_zouave', 'Zouaves', 'FR', 'mid', 'INF', 24, coy(12, [['MINIE_FR'], ['BAYONET']], { speed: 10, stealth: 1.4, charge: 120, shock: 32 }));
HN('m_fr_chasseurs', 'Chasseurs à pied', 'FR', 'mid', 'REC', 20, lightcoy(9, [['MINIE_FR'], ['BAYONET']], { stealth: 2.0, optics: OP.vg }));
HN('m_fr_chassaf', "Chasseurs d'Afrique", 'FR', 'mid', 'REC', 22, cav(8, [['SABRE'], ['FLCARBINE']]));
HN('m_fr_cuir', 'Cuirassiers (1859)', 'FR', 'mid', 'TNK', 32, hcav(10, [['HSABRE']], { shock: 50 }));
HN('m_fr_lahitte', 'Canon de 4 La Hitte (rayé)', 'FR', 'mid', 'SUP', 34, gun(8, [['CANON4'], ['CANISTER']]));
HN('m_fr_12', 'Canon-obusier de 12', 'FR', 'mid', 'SUP', 32, gun(10, [['ROUND12'], ['CANISTER']]));

// --- Russian Empire (Crimea)
HN('m_ru_hq', 'Menshikov and Staff', 'RU', 'mid', 'LOG', 26, staff([['REVOLVER'], ['SABRE']]));
HN('m_ru_wagon', 'Supply Wagon (1854)', 'RU', 'mid', 'LOG', 13, wagon({ supply: 300 }));
HN('m_ru_dump', 'Sevastopol Arsenal', 'RU', 'mid', 'LOG', 50, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('m_ru_line', 'Line Infantry (1854)', 'RU', 'mid', 'INF', 14, coy(15, [['SMOOTH_RU'], ['BAYONET']], { charge: 80, shock: 24 }));
HN('m_ru_rifles', 'Rifle Battalion (Liège rifles)', 'RU', 'mid', 'REC', 18, lightcoy(9, [['RIFLEMUSKET'], ['BAYONET']], { stealth: 1.9 }));
HN('m_ru_sailors', 'Naval Infantry (Sevastopol)', 'RU', 'mid', 'INF', 16, coy(12, [['SMOOTH_RU'], ['BAYONET']], { stealth: 1.5, charge: 70, shock: 26 }));
HN('m_ru_cossack', 'Cossacks (1854)', 'RU', 'mid', 'REC', 18, cav(8, [['LANCE'], ['FLCARBINE']], { speed: 38, stealth: 1.4 }));
HN('m_ru_hussar', 'Hussars (1854)', 'RU', 'mid', 'TNK', 26, hcav(9, [['SABRE']], { shock: 42 }));
HN('m_ru_12', '12-pdr Battery (1854)', 'RU', 'mid', 'SUP', 32, gun(10, [['ROUND12'], ['CANISTER']]));
HN('m_ru_licorne', 'Licorne Howitzer (1854)', 'RU', 'mid', 'ART', 30, gun(8, [['LICORNE']]));

// --- United States (Union Army, 1861-65)
HN('m_us_hq', 'Brigade Commander and Staff', 'US', 'mid', 'LOG', 26, staff([['REVOLVER'], ['SABRE']]));
HN('m_us_wagon', 'Army Wagon (6-mule)', 'US', 'mid', 'LOG', 14, wagon({ supply: 350 }));
HN('m_us_dump', 'Supply Train Park', 'US', 'mid', 'LOG', 48, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('m_us_inf', 'Union Infantry Company', 'US', 'mid', 'INF', 16, coy(13, [['SPRINGFIELD61'], ['BAYONET']]));
HN('m_us_iron', 'Iron Brigade Company', 'US', 'mid', 'INF', 22, coy(13, [['SPRINGFIELD61'], ['BAYONET']], { optics: OP.good, charge: 70, shock: 22 }));
HN('m_us_zouave', 'Volunteer Zouaves', 'US', 'mid', 'INF', 18, coy(12, [['SPRINGFIELD61'], ['BAYONET']], { charge: 100, shock: 26 }));
HN('m_us_sharp', "Berdan's Sharpshooters", 'US', 'mid', 'REC', 24, lightcoy(8, [['SHARPS']], { stealth: 2.1, optics: OP.vg }));
HN('m_us_cav', 'Union Cavalry (Spencer)', 'US', 'mid', 'REC', 24, cav(8, [['SPENCER'], ['SABRE']]));
HN('m_us_dragoon', 'Mounted Dragoons (Sharps)', 'US', 'mid', 'TNK', 24, hcav(8, [['SHARPS'], ['SABRE'], ['REVOLVER']], { shock: 36 }));
HN('m_us_napoleon', '12-pdr Napoleon Battery', 'US', 'mid', 'SUP', 32, gun(9, [['NAPOLEON12'], ['CANISTER']]));
HN('m_us_parrott', '10-pdr Parrott Rifle', 'US', 'mid', 'SUP', 32, gun(8, [['PARROTT10']]));
HN('m_us_coehorn', 'Coehorn Mortar', 'US', 'mid', 'ART', 18, crew(5, [['COEHORN']], { speed: 6 }));
HN('m_us_dictator', '13-inch Mortar "Dictator"', 'US', 'mid', 'ART', 60, crew(12, [['MORTAR13']], { speed: 2 }));

// --- Japan (Boshin War)
HN('m_jp_hq', 'Imperial Commander (Saigō)', 'JP', 'mid', 'LOG', 26, staff([['REVOLVER'], ['KATANA']]));
HN('m_jp_porters', 'Porters (Boshin)', 'JP', 'mid', 'LOG', 10, pack({ supply: 250 }));
HN('m_jp_dump', 'Domain Arsenal', 'JP', 'mid', 'LOG', 42, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('m_jp_satsuma', 'Satsuma Rifle Company', 'JP', 'mid', 'INF', 18, coy(11, [['MINIE_JP'], ['KATANA']], { stealth: 1.4, charge: 60, shock: 26 }));
HN('m_jp_kiheitai', 'Kiheitai Militia', 'JP', 'mid', 'INF', 15, lightcoy(11, [['MINIE_JP'], ['BAYONET']]));
HN('m_jp_shinsengumi', 'Shinsengumi Swordsmen', 'JP', 'mid', 'INF', 22, warriors(8, [['KATANA'], ['REVOLVER']], { speed: 11, stealth: 1.7, charge: 140, shock: 34 }));
HN('m_jp_denshutai', 'Denshūtai (French-trained)', 'JP', 'mid', 'INF', 18, coy(12, [['MINIE_FR'], ['BAYONET']], { optics: OP.good }));
HN('m_jp_samurai', 'Samurai Spearmen', 'JP', 'mid', 'INF', 14, coy(12, [['PIKE'], ['MATCHLOCK']], { charge: 80, shock: 26 }));
HN('m_jp_cav', 'Mounted Samurai (Boshin)', 'JP', 'mid', 'REC', 22, cav(7, [['KATANA'], ['REVOLVER']]));
HN('m_jp_armstrong', 'Armstrong Breech-loader', 'JP', 'mid', 'SUP', 36, gun(8, [['RML9']]));
HN('m_jp_mountain', '4-pdr Mountain Gun (Boshin)', 'JP', 'mid', 'SUP', 26, gun(7, [['CANON4'], ['CANISTER']], { speed: 6 }));
HN('m_jp_gatling', 'Gatling Gun (Nagaoka)', 'JP', 'mid', 'SUP', 34, crew(5, [['GATLING']], { speed: 6 }));

// --- Comanche (Comanchería, 1840s-60s)
HN('m_cm_chief', 'War Chief and Council', 'CM', 'mid', 'LOG', 22, staff([['BOW'], ['LANCE']], { speed: 40, stealth: 1.6 }));
HN('m_cm_herd', 'Pony Herd', 'CM', 'mid', 'LOG', 10, pack({ supply: 200, speed: 30 }));
HN('m_cm_camp', 'Rancherías (Camp)', 'CM', 'mid', 'LOG', 35, pack({ supply: 1200, depotKit: true, speed: 8, crew: 14 }));
HN('m_cm_raiders', 'Mounted Raiders', 'CM', 'mid', 'REC', 18, cav(7, [['BOW'], ['LANCE']], { speed: 42, stealth: 1.7, shock: 34 }));
HN('m_cm_lancers', 'Lance Warriors', 'CM', 'mid', 'TNK', 22, hcav(8, [['LANCE'], ['BOW']], { speed: 40, stealth: 1.5, shock: 44 }));
HN('m_cm_dog', 'Dismounted Warriors', 'CM', 'mid', 'INF', 12, warriors(8, [['BOW'], ['WARCLUB']]));
HN('m_cm_guns', 'Warriors with Trade Muskets', 'CM', 'mid', 'INF', 12, warriors(7, [['TRADEMUSKET'], ['WARCLUB']], { charge: 120 }));
HN('m_cm_scouts', 'Scouts', 'CM', 'mid', 'REC', 12, cav(3, [['BOW']], { speed: 44, stealth: 2.3, optics: OP.vg, charge: 0 }));

// --- Lakota (1850s-60s, Red Cloud's War)
HN('m_lk_chief', 'Red Cloud and the Headmen', 'LK', 'mid', 'LOG', 22, staff([['BOW'], ['WARCLUB']], { speed: 38, stealth: 1.6 }));
HN('m_lk_herd', 'Pony Herd (Lakota)', 'LK', 'mid', 'LOG', 10, pack({ supply: 200, speed: 30 }));
HN('m_lk_camp', 'Tiyóšpaye Camp', 'LK', 'mid', 'LOG', 35, pack({ supply: 1200, depotKit: true, speed: 8, crew: 14 }));
HN('m_lk_mounted', 'Mounted Warriors', 'LK', 'mid', 'REC', 18, cav(7, [['BOW'], ['LANCE']], { speed: 40, stealth: 1.7 }));
HN('m_lk_akicita', 'Akicita Warrior Society', 'LK', 'mid', 'TNK', 22, hcav(8, [['LANCE'], ['WARCLUB'], ['BOW']], { speed: 38, stealth: 1.5, shock: 44 }));
HN('m_lk_foot', 'Warriors on Foot', 'LK', 'mid', 'INF', 12, warriors(8, [['BOW'], ['WARCLUB']]));
HN('m_lk_decoys', 'Decoy Party', 'LK', 'mid', 'REC', 12, cav(3, [['BOW']], { speed: 44, stealth: 2.3, optics: OP.vg, charge: 0 }));

// ================= LATE NINETEENTH CENTURY (1867–1899) =================
// --- United Kingdom (Zulu War, 1879)
HN('c19_uk_hq', 'Lord Chelmsford and Staff', 'UK', 'col', 'LOG', 28, staff([['REVOLVER'], ['SABRE']]));
HN('c19_uk_wagon', 'Ox Wagon', 'UK', 'col', 'LOG', 14, wagon({ supply: 400, speed: 5 }));
HN('c19_uk_dump', 'Wagon Laager (Depot)', 'UK', 'col', 'LOG', 50, wagon({ supply: 1500, depotKit: true, speed: 5, crew: 10 }));
HN('c19_uk_line', '24th Foot Company (Martini-Henry)', 'UK', 'col', 'INF', 22, coy(11, [['MARTINI'], ['BAYONET']]));
HN('c19_uk_nnc', 'Natal Native Contingent', 'UK', 'col', 'INF', 9, coy(12, [['ASSEGAI'], ['TRADEMUSKET']], { speed: 10, stealth: 1.4 }));
HN('c19_uk_nmp', 'Natal Mounted Police', 'UK', 'col', 'REC', 20, cav(6, [['MARTINI'], ['REVOLVER']], { charge: 0, stealth: 1.3 }));
HN('c19_uk_lancers', '17th Lancers', 'UK', 'col', 'TNK', 28, hcav(8, [['LANCE'], ['REVOLVER']], { shock: 45 }));
HN('c19_uk_rml', 'RML 7-pdr Mountain Gun', 'UK', 'col', 'SUP', 26, gun(6, [['RML9'], ['CANISTER']], { speed: 6 }));
HN('c19_uk_gatling', 'Gatling Gun (Naval Brigade)', 'UK', 'col', 'SUP', 34, crew(5, [['GATLING']], { speed: 6 }));
HN('c19_uk_rocket', 'Hale Rocket Battery', 'UK', 'col', 'ART', 24, crew(5, [['HALE']], { speed: 8 }));

// --- France (Franco-Prussian War, 1870)
HN('c19_fr_hq', 'Bazaine and Staff', 'FR', 'col', 'LOG', 28, staff([['REVOLVER'], ['SABRE']]));
HN('c19_fr_wagon', "Fourgon d'intendance (1870)", 'FR', 'col', 'LOG', 14, wagon({ supply: 350 }));
HN('c19_fr_dump', 'Parc de corps', 'FR', 'col', 'LOG', 50, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('c19_fr_ligne', 'Infanterie de ligne (Chassepot)', 'FR', 'col', 'INF', 20, coy(11, [['CHASSEPOT'], ['BAYONET']]));
HN('c19_fr_garde', 'Garde mobile', 'FR', 'col', 'INF', 12, coy(12, [['CHASSEPOT'], ['BAYONET']], { optics: OP.poor }));
HN('c19_fr_turcos', 'Tirailleurs algériens (Turcos)', 'FR', 'col', 'INF', 22, coy(11, [['CHASSEPOT'], ['BAYONET']], { speed: 10, stealth: 1.5, charge: 110, shock: 30 }));
HN('c19_fr_chasseurs', 'Chasseurs à pied (1870)', 'FR', 'col', 'REC', 20, lightcoy(9, [['CHASSEPOT'], ['BAYONET']], { stealth: 2.0, optics: OP.vg }));
HN('c19_fr_cuir', 'Cuirassiers de Reichshoffen', 'FR', 'col', 'TNK', 30, hcav(10, [['HSABRE']], { shock: 50 }));
HN('c19_fr_chassaf', "Chasseurs d'Afrique (1870)", 'FR', 'col', 'REC', 22, cav(8, [['SABRE'], ['CHASSEPOT']]));
HN('c19_fr_4', 'Canon de 4 (1870)', 'FR', 'col', 'SUP', 30, gun(8, [['CANON4'], ['CANISTER']]));
HN('c19_fr_mitr', 'Mitrailleuse Battery', 'FR', 'col', 'SUP', 36, gun(6, [['MITRAILLEUSE']]));

// --- Russian Empire (Russo-Turkish War, 1877)
HN('c19_ru_hq', 'Skobelev and Staff', 'RU', 'col', 'LOG', 28, staff([['REVOLVER'], ['SABRE']]));
HN('c19_ru_wagon', 'Supply Wagon (1877)', 'RU', 'col', 'LOG', 14, wagon({ supply: 350 }));
HN('c19_ru_dump', 'Field Arsenal (1877)', 'RU', 'col', 'LOG', 48, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('c19_ru_inf', 'Infantry Company (Berdan)', 'RU', 'col', 'INF', 18, coy(13, [['BERDAN'], ['BAYONET']], { charge: 80, shock: 26 }));
HN('c19_ru_krnka', 'Infantry Company (Krnka)', 'RU', 'col', 'INF', 15, coy(13, [['BREECH_COL'], ['BAYONET']], { charge: 80, shock: 24 }));
HN('c19_ru_rifles', 'Rifle Battalion (1877)', 'RU', 'col', 'REC', 20, lightcoy(9, [['BERDAN'], ['BAYONET']], { stealth: 2.0, optics: OP.vg }));
HN('c19_ru_cossack', 'Cossacks (1877)', 'RU', 'col', 'REC', 20, cav(8, [['LANCE'], ['BERDAN']], { speed: 38, stealth: 1.4 }));
HN('c19_ru_dragoon', 'Dragoons (1877)', 'RU', 'col', 'TNK', 26, hcav(9, [['SABRE'], ['BERDAN']], { shock: 40 }));
HN('c19_ru_krupp', '4-pdr Field Gun (1877)', 'RU', 'col', 'SUP', 32, gun(8, [['KRUPP4'], ['CANISTER']]));
HN('c19_ru_gatling', 'Gatling-Gorloff Gun', 'RU', 'col', 'SUP', 32, crew(5, [['GATLING']], { speed: 6 }));
HN('c19_ru_mortar', 'Siege Mortar (Plevna)', 'RU', 'col', 'ART', 50, crew(10, [['MORTAR13']], { speed: 2 }));

// --- United States (Indian Wars, 1876)
HN('c19_us_hq', 'Regimental Commander (1876)', 'US', 'col', 'LOG', 26, staff([['REVOLVER'], ['CARBINE73']]));
HN('c19_us_wagon', 'Supply Wagon (1876)', 'US', 'col', 'LOG', 14, wagon({ supply: 350 }));
HN('c19_us_mules', 'Pack Train', 'US', 'col', 'LOG', 12, pack({ supply: 250, speed: 10 }));
HN('c19_us_dump', 'Fort Supply Depot', 'US', 'col', 'LOG', 45, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('c19_us_inf', 'Infantry Company (Trapdoor)', 'US', 'col', 'INF', 18, coy(11, [['TRAPDOOR'], ['BAYONET']]));
HN('c19_us_7cav', '7th Cavalry Troop', 'US', 'col', 'REC', 22, cav(8, [['CARBINE73'], ['REVOLVER']], { charge: 250, shock: 28 }));
HN('c19_us_dismount', 'Dismounted Cavalry Skirmishers', 'US', 'col', 'INF', 18, lightcoy(8, [['CARBINE73'], ['REVOLVER']]));
HN('c19_us_scouts', 'Crow & Arikara Scouts', 'US', 'col', 'REC', 16, cav(4, [['WINCHESTER'], ['BOW']], { speed: 40, stealth: 2.1, optics: OP.vg, charge: 0 }));
HN('c19_us_gatling', 'Gatling Gun (1876)', 'US', 'col', 'SUP', 32, crew(5, [['GATLING']], { speed: 8 }));
HN('c19_us_hotch', 'Hotchkiss Mountain Gun', 'US', 'col', 'SUP', 28, gun(5, [['HOTCHKISS165']], { speed: 8 }));
HN('c19_us_3in', '3-inch Ordnance Rifle', 'US', 'col', 'SUP', 30, gun(8, [['PARROTT10'], ['CANISTER']]));

// --- Japan (Satsuma Rebellion & Sino-Japanese War)
HN('c19_jp_hq', 'Divisional Staff (1894)', 'JP', 'col', 'LOG', 28, staff([['REVOLVER'], ['KATANA']]));
HN('c19_jp_wagon', 'Transport Column', 'JP', 'col', 'LOG', 14, wagon({ supply: 350 }));
HN('c19_jp_dump', 'Field Magazine', 'JP', 'col', 'LOG', 48, wagon({ supply: 1500, depotKit: true, crew: 10 }));
HN('c19_jp_inf', 'Infantry Company (Murata)', 'JP', 'col', 'INF', 18, coy(12, [['MURATA'], ['BAYONET']], { charge: 80, shock: 26 }));
HN('c19_jp_battotai', 'Battōtai Sword Police (1877)', 'JP', 'col', 'INF', 20, warriors(8, [['KATANA'], ['MURATA']], { speed: 11, stealth: 1.6, charge: 140, shock: 36 }));
HN('c19_jp_rebels', 'Satsuma Rebels (1877)', 'JP', 'col', 'INF', 16, warriors(10, [['KATANA'], ['MINIE_JP']], { speed: 10, charge: 160, shock: 34 }));
HN('c19_jp_cav', 'Cavalry (1894)', 'JP', 'col', 'REC', 20, cav(7, [['SABRE'], ['MURATA']]));
HN('c19_jp_scouts', 'Scouts (1894)', 'JP', 'col', 'REC', 16, lightcoy(5, [['MURATA']], { stealth: 2.1, optics: OP.vg }));
HN('c19_jp_mtn', '75 mm Mountain Gun (1894)', 'JP', 'col', 'SUP', 30, gun(7, [['KRUPP4'], ['CANISTER']], { speed: 6 }));
HN('c19_jp_field', '75 mm Field Gun (1894)', 'JP', 'col', 'SUP', 32, gun(8, [['KRUPP4'], ['CANISTER']]));
HN('c19_jp_gatling', 'Gatling Gun (1894)', 'JP', 'col', 'SUP', 30, crew(5, [['GATLING']], { speed: 6 }));

// --- Lakota (Great Sioux War, 1876)
HN('c19_lk_chief', 'Crazy Horse and the War Leaders', 'LK', 'col', 'LOG', 25, staff([['WINCHESTER'], ['WARCLUB']], { speed: 40, stealth: 1.7 }));
HN('c19_lk_herd', 'Pony Herd (1876)', 'LK', 'col', 'LOG', 10, pack({ supply: 220, speed: 30 }));
HN('c19_lk_camp', 'Great Village (Little Bighorn)', 'LK', 'col', 'LOG', 38, pack({ supply: 1500, depotKit: true, speed: 8, crew: 16 }));
HN('c19_lk_mounted', 'Mounted Warriors (Winchester)', 'LK', 'col', 'REC', 22, cav(7, [['WINCHESTER'], ['WARCLUB']], { speed: 40, stealth: 1.7, shock: 34 }));
HN('c19_lk_bow', 'Mounted Warriors (Bows)', 'LK', 'col', 'REC', 16, cav(7, [['BOW'], ['LANCE']], { speed: 40, stealth: 1.8 }));
HN('c19_lk_charge', 'Warrior Society Charge', 'LK', 'col', 'TNK', 24, hcav(9, [['WARCLUB'], ['LANCE'], ['WINCHESTER']], { speed: 38, stealth: 1.6, charge: 320, shock: 46 }));
HN('c19_lk_foot', 'Warriors in the Ravines', 'LK', 'col', 'INF', 14, warriors(8, [['WINCHESTER'], ['BOW'], ['WARCLUB']], { stealth: 2.2 }));
HN('c19_lk_cheyenne', 'Northern Cheyenne Dog Soldiers', 'LK', 'col', 'INF', 20, warriors(8, [['TRAPDOOR'], ['WARCLUB']], { shock: 40, charge: 240 }));
HN('c19_lk_scouts', 'Wolves (Scouts)', 'LK', 'col', 'REC', 12, cav(3, [['WINCHESTER']], { speed: 44, stealth: 2.4, optics: OP.vg, charge: 0 }));

// --- Comanche (Red River War, 1874)
HN('c19_cm_chief', 'Quanah Parker and the War Chiefs', 'CM', 'col', 'LOG', 24, staff([['WINCHESTER'], ['LANCE']], { speed: 42, stealth: 1.7 }));
HN('c19_cm_herd', 'Pony Herd (1874)', 'CM', 'col', 'LOG', 10, pack({ supply: 220, speed: 30 }));
HN('c19_cm_camp', 'Palo Duro Camp', 'CM', 'col', 'LOG', 36, pack({ supply: 1300, depotKit: true, speed: 8, crew: 14 }));
HN('c19_cm_raiders', 'Raiders (1874)', 'CM', 'col', 'REC', 20, cav(7, [['WINCHESTER'], ['BOW']], { speed: 44, stealth: 1.8 }));
HN('c19_cm_lancers', 'Lance Warriors (1874)', 'CM', 'col', 'TNK', 24, hcav(8, [['LANCE'], ['REVOLVER']], { speed: 42, stealth: 1.6, shock: 44 }));
HN('c19_cm_foot', 'Dismounted Riflemen', 'CM', 'col', 'INF', 14, warriors(7, [['WINCHESTER'], ['WARCLUB']], { charge: 120 }));
HN('c19_cm_kiowa', 'Kiowa Allies', 'CM', 'col', 'REC', 16, cav(7, [['BOW'], ['LANCE']], { speed: 40, stealth: 1.7 }));
HN('c19_cm_scouts', 'Scouts (1874)', 'CM', 'col', 'REC', 12, cav(3, [['WINCHESTER']], { speed: 46, stealth: 2.4, optics: OP.vg, charge: 0 }));

// --- Zulu Kingdom (Anglo-Zulu War, 1879)
HN('c19_zu_hq', 'Ntshingwayo and the Izinduna', 'ZU', 'col', 'LOG', 25, staff([['IKLWA'], ['TRADEMUSKET']], { speed: 16, stealth: 1.7 }));
HN('c19_zu_udibi', 'Udibi Carrier Boys (1879)', 'ZU', 'col', 'LOG', 8, pack({ supply: 220, speed: 12 }));
HN('c19_zu_kraal', 'Military Kraal (Ondini)', 'ZU', 'col', 'LOG', 36, pack({ supply: 1300, depotKit: true, speed: 6, crew: 14 }));
HN('c19_zu_ibutho', 'Ibutho (uKhandempemvu)', 'ZU', 'col', 'INF', 13, warriors(15, [['IKLWA'], ['ASSEGAI'], ['TRADEMUSKET']]));
HN('c19_zu_veteran', 'Married Regiment (uThulwana)', 'ZU', 'col', 'INF', 16, warriors(15, [['IKLWA'], ['ASSEGAI']], { shock: 40, speed: 12 }));
HN('c19_zu_horns', 'Chest & Horns Runners', 'ZU', 'col', 'REC', 15, warriors(11, [['IKLWA'], ['ASSEGAI']], { speed: 17, charge: 260, optics: OP.good }));
HN('c19_zu_riflemen', 'Riflemen (captured Martinis)', 'ZU', 'col', 'INF', 15, warriors(8, [['MARTINI'], ['IKLWA']], { charge: 100, stealth: 2.0 }));
HN('c19_zu_scouts', 'Izinhloli Spies (1879)', 'ZU', 'col', 'REC', 10, warriors(3, [['ASSEGAI']], { stealth: 2.4, optics: OP.vg, speed: 16, charge: 0 }));

// crews and river crossing (fording is quicker for horsemen and warriors)
for (const d of NHIST) {
  d.crew = d.type === 'inf' ? 0 : (d.crew || 3);
  d.swim = d.type === 'inf' ? (d.speed >= 30 ? 90 : 150) : (d.swim || 0);
  d.amph = d.type !== 'inf' && d.type !== 'boat' && d.swim > 0;
  if (d.charge === 0) delete d.charge;
}

// ---------------- orbats ----------------
const NORB = [
  // Napoleonic
  { id: 'uk1815', name: 'Anglo-Allied Army (Waterloo, 1815)', nation: 'UK', era: 'nap', year: 1815, desc: "Wellington's ridge at Mont-Saint-Jean: redcoat lines and squares, the Guards at Hougoumont, the 95th in the sandpit and the Union Brigade waiting.",
    units: 'n_uk_hq:3 n_uk_wagon:6 n_uk_dump:2 n_uk_line:24 n_uk_guards:6 n_uk_high:6 n_uk_light:8 n_uk_95th:6 n_uk_ldrag:6 n_uk_hdrag:6 n_uk_9pdr:6 n_uk_rha:4 n_uk_how:2 n_uk_rocket:2' },
  { id: 'uk1812pen', name: 'Peninsular Army (Salamanca, 1812)', nation: 'UK', era: 'nap', year: 1812, desc: 'Veteran redcoats of the Peninsula with plenty of light troops and mule trains in the Spanish hills.',
    units: 'n_uk_hq:3 n_uk_wagon:3 n_uk_mules:6 n_uk_dump:2 n_uk_line:27 n_uk_high:6 n_uk_light:9 n_uk_95th:8 n_uk_ldrag:6 n_uk_hdrag:3 n_uk_9pdr:6 n_uk_rha:3 n_uk_how:2' },
  { id: 'fr1815', name: "Armée du Nord (Waterloo, 1815)", nation: 'FR', era: 'nap', year: 1815, desc: "Napoleon's last army: columns of fusiliers, the cuirassiers' great charges, the grand battery of 12-pounders and the Imperial Guard.",
    units: 'n_fr_hq:3 n_fr_wagon:6 n_fr_dump:2 n_fr_ligne:27 n_fr_gren:6 n_fr_volt:9 n_fr_chass:6 n_fr_lanc:4 n_fr_cuir:9 n_fr_12:8 n_fr_6:4 n_fr_how:3' },
  { id: 'fr1805', name: 'Grande Armée corps (Austerlitz, 1805)', nation: 'FR', era: 'nap', year: 1805, desc: "Soult's corps storming the Pratzen heights out of the fog: fast-marching columns and swarms of voltigeurs.",
    units: 'n_fr_hq:3 n_fr_wagon:4 n_fr_dump:2 n_fr_ligne:30 n_fr_gren:3 n_fr_volt:12 n_fr_chass:8 n_fr_cuir:4 n_fr_12:4 n_fr_6:6 n_fr_how:2' },
  { id: 'fr1812', name: 'Grande Armée (Borodino, 1812)', nation: 'FR', era: 'nap', year: 1812, desc: "The army of twenty nations that marched on Moscow: French columns beside Poles of the Vistula Legion and Rhine Confederation regiments, massed cuirassiers and carabiniers for the great redoubt, and a huge artillery park.",
    units: 'n_fr_hq:3 n_fr_wagon:8 n_fr_dump:3 n_fr_ligne:24 n_fr_vistule:8 n_fr_rhin:9 n_fr_gren:4 n_fr_volt:9 n_fr_chass:6 n_fr_pollanc:3 n_fr_drag:4 n_fr_cuir:8 n_fr_carab:3 n_fr_12:9 n_fr_6:5 n_fr_how:4' },
  { id: 'ru1812', name: 'First Western Army (Borodino, 1812)', nation: 'RU', era: 'nap', year: 1812, desc: "Kutuzov's army before Moscow: deep musketeer columns, grenadiers in the redoubts, masses of guns and Cossacks everywhere.",
    units: 'n_ru_hq:3 n_ru_wagon:6 n_ru_dump:2 n_ru_musk:27 n_ru_gren:9 n_ru_jager:8 n_ru_opol:8 n_ru_cossack:9 n_ru_hussar:4 n_ru_cuir:4 n_ru_12:9 n_ru_6:4 n_ru_licorne:4' },
  { id: 'us1814', name: 'Left Division (Lundy\'s Lane, 1814)', nation: 'US', era: 'nap', year: 1814, desc: 'The best American army of the War of 1812: Scott\'s drilled regulars with militia, riflemen and a few guns.',
    units: 'n_us_hq:3 n_us_wagon:4 n_us_dump:2 n_us_reg:18 n_us_militia:12 n_us_rifle:6 n_us_drag:3 n_us_6:4 n_us_12:2' },
  { id: 'us1815no', name: 'Jackson\'s Line (New Orleans, 1815)', nation: 'US', era: 'nap', year: 1815, desc: 'Militia, frontier riflemen and regulars behind the Rodriguez Canal earthworks, with batteries of naval guns.',
    units: 'n_us_hq:2 n_us_wagon:3 n_us_dump:2 n_us_reg:9 n_us_militia:18 n_us_rifle:9 n_us_drag:2 n_us_6:4 n_us_12:4' },
  { id: 'jp1808', name: 'Han Army (Edo period, c. 1808)', nation: 'JP', era: 'nap', year: 1808, desc: 'A daimyō\'s levy of the late Edo period: samurai with bows and swords, ashigaru with yari and matchlocks, and a few bronze cannon.',
    units: 'n_jp_hq:3 n_jp_porters:6 n_jp_dump:2 n_jp_samurai:9 n_jp_yari:15 n_jp_teppo:12 n_jp_yumi:9 n_jp_cav:6 n_jp_scouts:4 n_jp_ozutsu:4' },
  { id: 'zu1826', name: "Shaka's Army (1826)", nation: 'ZU', era: 'nap', year: 1826, desc: 'The army Shaka built: amabutho with the short iklwa in the "horns of the buffalo", fast enough to outrun horses over a day.',
    units: 'n_zu_hq:3 n_zu_udibi:8 n_zu_cattle:2 n_zu_ibutho:30 n_zu_veteran:12 n_zu_horns:12 n_zu_scouts:6' },
  // Rifle-musket era
  { id: 'uk1854', name: 'British Army of the East (Balaclava, 1854)', nation: 'UK', era: 'mid', year: 1854, desc: 'The Crimea: the Thin Red Line, the Heavy Brigade and the Light Brigade, Enfields against Russian columns.',
    units: 'm_uk_hq:3 m_uk_wagon:6 m_uk_dump:2 m_uk_line:24 m_uk_high:6 m_uk_guards:6 m_uk_rifles:6 m_uk_light:6 m_uk_heavy:6 m_uk_9pdr:6 m_uk_how:3 m_uk_siege:2' },
  { id: 'fr1859', name: "Armée d'Italie (Solferino, 1859)", nation: 'FR', era: 'mid', year: 1859, desc: 'Zouaves and chasseurs à pied with the new rifled La Hitte guns, Napoleon III\'s army in Lombardy.',
    units: 'm_fr_hq:3 m_fr_wagon:6 m_fr_dump:2 m_fr_ligne:24 m_fr_zouave:9 m_fr_chasseurs:8 m_fr_chassaf:6 m_fr_cuir:4 m_fr_lahitte:8 m_fr_12:4' },
  { id: 'ru1854', name: 'Army of the Crimea (Inkerman, 1854)', nation: 'RU', era: 'mid', year: 1854, desc: 'Masses of smoothbore infantry in the fog, sailors from Sevastopol, Cossacks and heavy batteries.',
    units: 'm_ru_hq:3 m_ru_wagon:6 m_ru_dump:2 m_ru_line:30 m_ru_rifles:6 m_ru_sailors:8 m_ru_cossack:8 m_ru_hussar:6 m_ru_12:9 m_ru_licorne:4' },
  { id: 'us1863', name: 'Army of the Potomac corps (Gettysburg, 1863)', nation: 'US', era: 'mid', year: 1863, desc: 'Union infantry on Cemetery Ridge with the Iron Brigade, Berdan\'s Sharpshooters, Spencer-armed cavalry and massed Napoleons.',
    units: 'm_us_hq:4 m_us_wagon:8 m_us_dump:2 m_us_inf:27 m_us_iron:6 m_us_zouave:6 m_us_sharp:6 m_us_cav:6 m_us_dragoon:3 m_us_napoleon:8 m_us_parrott:6 m_us_coehorn:3' },
  { id: 'us1864', name: 'Siege Lines (Petersburg, 1864)', nation: 'US', era: 'mid', year: 1864, desc: 'The trench war before Petersburg: entrenched infantry, sharpshooters, Coehorn mortars and the Dictator.',
    units: 'm_us_hq:3 m_us_wagon:8 m_us_dump:3 m_us_inf:24 m_us_iron:3 m_us_sharp:9 m_us_cav:4 m_us_napoleon:6 m_us_parrott:6 m_us_coehorn:8 m_us_dictator:2' },
  { id: 'jp1868', name: 'Imperial Army (Toba–Fushimi, 1868)', nation: 'JP', era: 'mid', year: 1868, desc: 'Satsuma and Chōshū with Western rifles and Armstrong guns against the Shogunate.',
    units: 'm_jp_hq:3 m_jp_porters:6 m_jp_dump:2 m_jp_satsuma:18 m_jp_kiheitai:12 m_jp_samurai:4 m_jp_cav:4 m_jp_armstrong:6 m_jp_mountain:4' },
  { id: 'jp1868bak', name: 'Shogunate Army (Boshin War, 1868)', nation: 'JP', era: 'mid', year: 1868, desc: 'The Tokugawa forces: French-trained Denshūtai, Shinsengumi swordsmen, traditional samurai and Nagaoka\'s Gatling.',
    units: 'm_jp_hq:3 m_jp_porters:6 m_jp_dump:2 m_jp_denshutai:12 m_jp_shinsengumi:8 m_jp_samurai:15 m_jp_cav:6 m_jp_mountain:6 m_jp_gatling:2' },
  { id: 'cm1850', name: 'Comanche War Band (Comanchería, 1850s)', nation: 'CM', era: 'mid', year: 1850, desc: 'The Lords of the Southern Plains: superb horse-archers and lancers who raid deep and are never where you expect.',
    units: 'm_cm_chief:3 m_cm_herd:6 m_cm_camp:2 m_cm_raiders:18 m_cm_lancers:12 m_cm_dog:8 m_cm_guns:6 m_cm_scouts:6' },
  { id: 'lk1866', name: "Red Cloud's Warriors (Fetterman Fight, 1866)", nation: 'LK', era: 'mid', year: 1866, desc: 'Lakota, Cheyenne and Arapaho warriors who lured a column over Lodge Trail Ridge with decoys and closed the trap.',
    units: 'm_lk_chief:3 m_lk_herd:6 m_lk_camp:2 m_lk_mounted:18 m_lk_akicita:9 m_lk_foot:12 m_lk_decoys:6' },
  // Late nineteenth century
  { id: 'uk1879', name: 'Centre Column (Isandlwana, 1879)', nation: 'UK', era: 'col', year: 1879, desc: "Chelmsford's column in Zululand: the 24th Foot with Martini-Henrys, the Natal Native Contingent, mounted police, rockets and two 7-pounders.",
    units: 'c19_uk_hq:3 c19_uk_wagon:8 c19_uk_dump:2 c19_uk_line:15 c19_uk_nnc:12 c19_uk_nmp:6 c19_uk_lancers:3 c19_uk_rml:3 c19_uk_gatling:2 c19_uk_rocket:2' },
  { id: 'uk1879ul', name: 'Second Invasion (Ulundi, 1879)', nation: 'UK', era: 'col', year: 1879, desc: 'The hollow square at Ulundi: lines of Martini-Henrys, Gatlings at the corners and the 17th Lancers waiting to ride out.',
    units: 'c19_uk_hq:3 c19_uk_wagon:6 c19_uk_dump:2 c19_uk_line:24 c19_uk_nnc:6 c19_uk_nmp:6 c19_uk_lancers:6 c19_uk_rml:6 c19_uk_gatling:4 c19_uk_rocket:2' },
  { id: 'fr1870', name: "Armée du Rhin (Gravelotte, 1870)", nation: 'FR', era: 'col', year: 1870, desc: 'Chassepot-armed infantry on the ridges, Turcos, mitrailleuses and the doomed cuirassiers.',
    units: 'c19_fr_hq:3 c19_fr_wagon:6 c19_fr_dump:2 c19_fr_ligne:24 c19_fr_garde:6 c19_fr_turcos:6 c19_fr_chasseurs:6 c19_fr_cuir:6 c19_fr_chassaf:4 c19_fr_4:8 c19_fr_mitr:4' },
  { id: 'ru1877', name: 'Army of the Danube (Plevna, 1877)', nation: 'RU', era: 'col', year: 1877, desc: 'Skobelev\'s assaults on the Plevna redoubts: Berdan rifles, Cossacks and the siege guns.',
    units: 'c19_ru_hq:3 c19_ru_wagon:6 c19_ru_dump:2 c19_ru_inf:21 c19_ru_krnka:9 c19_ru_rifles:6 c19_ru_cossack:9 c19_ru_dragoon:4 c19_ru_krupp:9 c19_ru_gatling:3 c19_ru_mortar:3' },
  { id: 'us1876', name: '7th Cavalry (Little Bighorn, 1876)', nation: 'US', era: 'col', year: 1876, desc: "Custer's regiment with its Crow and Arikara scouts and the pack train; the Gatlings were left behind.",
    units: 'c19_us_hq:3 c19_us_mules:6 c19_us_dump:1 c19_us_7cav:12 c19_us_dismount:6 c19_us_scouts:4' },
  { id: 'us1876col', name: 'Dakota Column (Great Sioux War, 1876)', nation: 'US', era: 'col', year: 1876, desc: "Terry's whole column: infantry with Trapdoor Springfields, cavalry, Gatlings and the 3-inch rifles.",
    units: 'c19_us_hq:3 c19_us_wagon:6 c19_us_mules:4 c19_us_dump:2 c19_us_inf:15 c19_us_7cav:12 c19_us_dismount:6 c19_us_scouts:6 c19_us_gatling:3 c19_us_hotch:2 c19_us_3in:2' },
  { id: 'jp1894', name: 'First Army (Pyongyang, 1894)', nation: 'JP', era: 'col', year: 1894, desc: 'The modern Imperial Japanese Army of the Sino-Japanese War: Murata rifles, mountain and field guns.',
    units: 'c19_jp_hq:3 c19_jp_wagon:6 c19_jp_dump:2 c19_jp_inf:27 c19_jp_cav:6 c19_jp_scouts:4 c19_jp_mtn:6 c19_jp_field:6 c19_jp_gatling:2' },
  { id: 'jp1877', name: 'Satsuma Rebellion (Tabaruzaka, 1877)', nation: 'JP', era: 'col', year: 1877, desc: "Saigō's samurai rebels against the conscript army and its Battōtai sword police in the hills of Kyūshū.",
    units: 'c19_jp_hq:3 c19_jp_wagon:4 c19_jp_dump:2 c19_jp_rebels:24 c19_jp_battotai:6 c19_jp_inf:9 c19_jp_scouts:4 c19_jp_mtn:4' },
  { id: 'lk1876', name: 'Lakota & Cheyenne (Little Bighorn, 1876)', nation: 'LK', era: 'col', year: 1876, desc: 'The great village on the Greasy Grass: Crazy Horse, Gall and the Cheyenne Dog Soldiers with Winchesters and bows.',
    units: 'c19_lk_chief:4 c19_lk_herd:8 c19_lk_camp:2 c19_lk_mounted:15 c19_lk_bow:15 c19_lk_charge:9 c19_lk_foot:12 c19_lk_cheyenne:6 c19_lk_scouts:6' },
  { id: 'cm1874', name: 'Comanche & Kiowa (Adobe Walls, 1874)', nation: 'CM', era: 'col', year: 1874, desc: 'Quanah Parker\'s war party of the Red River War: lancers, raiders and Kiowa allies.',
    units: 'c19_cm_chief:3 c19_cm_herd:8 c19_cm_camp:2 c19_cm_raiders:18 c19_cm_lancers:12 c19_cm_foot:6 c19_cm_kiowa:9 c19_cm_scouts:6' },
  { id: 'zu1879', name: 'Zulu Impi (Isandlwana, 1879)', nation: 'ZU', era: 'col', year: 1879, desc: "Cetshwayo's main army: twenty thousand warriors in the chest and horns, coming over the ridge at the run.",
    units: 'c19_zu_hq:3 c19_zu_udibi:10 c19_zu_kraal:2 c19_zu_ibutho:30 c19_zu_veteran:15 c19_zu_horns:15 c19_zu_riflemen:6 c19_zu_scouts:6' },
];
for (const o of NORB) {
  o.builtin = true;
  o.units = o.units.split(/\s+/).filter(Boolean).map(s => { const [k, n] = s.split(':'); return [k, +n]; }).filter(([k, n]) => n > 0);
  for (const [k] of o.units) if (!DEFS[k]) console.error('units_1800: orbat', o.id, 'has unknown unit', k);
  ORB.BUILTIN.push(o);
}
