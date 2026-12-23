// ---- frigates and destroyer escorts: the green-water escorts, smaller and cheaper than destroyers. They join their
// nation's Surface Task Force (two of each class) and carry the search radars of their day
SHIP.FF = { hp: 18, armor: [1, 1, 1, 0], speed: 52, crew: 190, stealth: 0.4 };
SHIP.FFG = Object.assign({}, SHIP.FF, { hp: 20, crew: 210 });
NG('N4IN_W2F', 'QF 4-inch Mk XVI guns', 102, 2);
NG('N3IN_W2', '3-inch/50 guns', 102, 3);
NG('N45IN_MK6', '4.5-inch Mk 6 guns', 120, 2);
NG('N100SU', '100 mm B-34 guns', 102, 3);
NG('N3IN_E', '3-inch/50 twin guns', 102, 2);
NG('N76MK75', '76 mm Mk 75 gun', 102, 1);
NG('N76SU', '76 mm AK-726 guns', 102, 2);
NG('N76OTO', '76 mm OTO Melara gun', 102, 1);
Object.assign(W, {
  SM1MR: { n: 'RIM-66 Standard SM-1MR', k: 'AA', rh: 12000, mn: 1000, he: 6, sup: 35, acc: 0.55, rt: 8, am: 8, ms: 900 },
  SEAWOLF: { n: 'Sea Wolf GWS.25', k: 'AA', rh: 6000, mn: 300, he: 5, sup: 30, acc: 0.65, rt: 6, am: 12, ms: 800 },
  SAN4: { n: '4K33 Osa-M (SA-N-4)', k: 'AA', rh: 9000, mn: 800, he: 6, sup: 30, acc: 0.55, rt: 7, am: 10, ms: 600 },
});
// ---- 1944: River-class frigate, Buckley-class destroyer escort
ship('w2uk_ff', 'River-class frigate', 'UK', 'ww2', 'FF', 90, 'N4IN_W2F', [['BOFORS40'], ['OERLIKON2']]);
ship('w2us_ff', 'Buckley-class destroyer escort', 'US', 'ww2', 'FF', 95, 'N3IN_W2', [['BOFORS40'], ['OERLIKON2']]);
// ---- 1950s–60s: Whitby-class (Type 12), Riga-class, Dealey-class escort
ship('e_uk_ff', 'Whitby-class frigate (Type 12)', 'UK', 'ecw', 'FF', 120, 'N45IN_MK6', [['BOFORS40']]);
ship('e_su_ff', 'Riga-class frigate (Project 50)', 'SU', 'ecw', 'FF', 110, 'N100SU', [['BOFORS40']]);
ship('e_us_ff', 'Dealey-class destroyer escort', 'US', 'ecw', 'FF', 115, 'N3IN_E', [['AA3IN50']]);
// ---- 1985: Oliver Hazard Perry, Knox, Krivak I, Type 22 Broadsword, Bremen
ship('c_us_ffg', 'Oliver Hazard Perry-class frigate (FFG-7)', 'US', 'cw', 'FFG', 180, 'N76MK75', [['SM1MR'], ['HARPOON'], ['PHALANX']]);
ship('c_us_ff', 'Knox-class frigate', 'US', 'cw', 'FF', 150, 'N5IN54_45', [['SEASPARROW'], ['HARPOON'], ['PHALANX']]);
ship('c_su_ff', 'Krivak I-class frigate (Project 1135)', 'SU', 'cw', 'FFG', 170, 'N76SU', [['SAN4']]);
ship('c_uk_ff', 'Type 22 frigate (Broadsword)', 'UK', 'cw', 'FFG', 185, 'N76OTO', [['EXOCET'], ['SEAWOLF']]);
ship('c_frg_ff', 'Bremen-class frigate (F122)', 'FRG', 'cw', 'FFG', 175, 'N76OTO', [['HARPOON'], ['SEASPARROW']]);
DEFS.c_uk_ff.weapons = [['EXOCET'], ['SEAWOLF'], ['BOFORS40'], ['BOFORS40']]; // the Type 22 carried no main gun: missiles and two Bofors
// search radars of their day (the 1944 ones come with the US and British rule in radars.js)
for (const k of ['e_uk_ff', 'e_su_ff', 'e_us_ff']) Object.assign(DEFS[k], { scanAir: 25000, scanSea: 20000 });
for (const k of ['c_us_ffg', 'c_us_ff', 'c_su_ff', 'c_uk_ff', 'c_frg_ff']) Object.assign(DEFS[k], { scanAir: 35000, scanSea: 25000 });
