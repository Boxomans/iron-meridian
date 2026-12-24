'use strict';
// ======================= ORBATS =======================
// An orbat is a formation's deck: which units a side may bring and how many of each (WARNO-style).
// Built-in historical orbats are scaled to a reinforced division's fighting elements; every nation and era also gets
// an "all units" orbat; custom orbats are kept in localStorage.
const ORB = { KEY: 'ironMeridian.orbats.v1' };
// units: 'key:count key:count …'
ORB.BUILTIN = [
  // ---------- World War I ----------
  { id: 'uk1916', name: 'British Infantry Division (Somme, 1916)', nation: 'UK', era: 'ww1', year: 1916, desc: 'A New Army division going over the top on 1 July: masses of riflemen, Lewis guns and bombers behind a long bombardment, with no tanks yet.',
    units: 'w1uk_hq:4 w1uk_staff:2 w1uk_wagon:6 w1uk_lorry:3 w1uk_dump:2 w1uk_inf:24 w1uk_lewis:10 w1uk_bomb:8 w1uk_vickers:8 w1uk_cav:3 w1uk_scouts:4 w1uk_stokes:6 w1uk_18pdr:8 w1uk_45h:4 w1uk_6in:3' },
  { id: 'uk1917', name: 'Tank Corps Brigade (Cambrai, 1917)', nation: 'UK', era: 'ww1', year: 1917, desc: 'Massed Mark IVs leading infantry through the wire, with a short surprise bombardment.',
    units: 'w1uk_hq:3 w1uk_staff:2 w1uk_lorry:4 w1uk_dump:2 w1uk_mk4m:12 w1uk_mk4f:12 w1uk_inf:12 w1uk_lewis:6 w1uk_bomb:4 w1uk_vickers:4 w1uk_scouts:3 w1uk_18pdr:6 w1uk_45h:3 w1uk_6in:2' },
  { id: 'uk1918', name: 'British Division (Hundred Days, 1918)', nation: 'UK', era: 'ww1', year: 1918, desc: 'The all-arms army of 1918: Mark Vs and Whippets, Lewis-heavy platoons, armoured cars and plentiful guns.',
    units: 'w1uk_hq:4 w1uk_staff:2 w1uk_lorry:6 w1uk_dump:2 w1uk_inf:18 w1uk_lewis:12 w1uk_bomb:6 w1uk_vickers:8 w1uk_mk5:8 w1uk_whippet:6 w1uk_rrac:3 w1uk_cav:3 w1uk_scouts:3 w1uk_stokes:6 w1uk_18pdr:9 w1uk_45h:4 w1uk_6in:3' },
  { id: 'fr1917', name: 'Artillerie spéciale (Chemin des Dames, 1917)', nation: 'FR', era: 'ww1', year: 1917, desc: "France's first tank groups: Schneider CA1s and Saint-Chamonds supporting the Nivelle offensive.",
    units: 'w1fr_hq:3 w1fr_staff:2 w1fr_lorry:4 w1fr_dump:2 w1fr_ca1:10 w1fr_sc:8 w1fr_inf:14 w1fr_bomb:4 w1fr_hmg:6 w1fr_37:3 w1fr_mort:4 w1fr_75:8 w1fr_155:3' },
  { id: 'fr1918', name: "Division d'infanterie (1918)", nation: 'FR', era: 'ww1', year: 1918, desc: 'A veteran poilu division of 1918 with swarms of Renault FTs and the famous 75s.',
    units: 'w1fr_hq:4 w1fr_staff:2 w1fr_wagon:4 w1fr_lorry:4 w1fr_dump:2 w1fr_inf:24 w1fr_bomb:6 w1fr_hmg:8 w1fr_37:4 w1fr_ft:10 w1fr_ftmg:6 w1fr_ac:2 w1fr_cav:2 w1fr_mort:6 w1fr_75:9 w1fr_155:4' },
  { id: 'de1916', name: 'Infanterie-Division (Verdun, 1916)', nation: 'DE', era: 'ww1', year: 1916, desc: 'A German division of the attrition battles: dense MG 08 companies, flamethrowers, minenwerfer and heavy howitzers.',
    units: 'w1de_hq:4 w1de_staff:2 w1de_wagon:6 w1de_lorry:2 w1de_dump:2 w1de_inf:26 w1de_mg08:10 w1de_flam:4 w1de_cav:2 w1de_obs:4 w1de_lmw:6 w1de_fk16:8 w1de_lefh:4 w1de_sfh:4' },
  { id: 'de1918', name: 'Stoßdivision (Kaiserschlacht, 1918)', nation: 'DE', era: 'ww1', year: 1918, desc: 'An attack division for the spring offensive: stormtroops, light MGs, infantry guns and a few A7Vs and captured tanks.',
    units: 'w1de_hq:4 w1de_staff:2 w1de_wagon:4 w1de_lorry:3 w1de_dump:2 w1de_inf:16 w1de_lmg:10 w1de_storm:12 w1de_flam:6 w1de_mg08:6 w1de_tgew:6 w1de_ig:4 w1de_a7v:4 w1de_beute:4 w1de_ehrhardt:2 w1de_obs:3 w1de_lmw:8 w1de_fk16:8 w1de_lefh:6 w1de_sfh:4' },
  { id: 'ru1916', name: 'Russian Infantry Division (Brusilov, 1916)', nation: 'RU', era: 'ww1', year: 1916, desc: 'A large rifle division of the Brusilov offensive with Cossack cavalry and armoured cars.',
    units: 'w1ru_hq:4 w1ru_staff:1 w1ru_wagon:8 w1ru_lorry:2 w1ru_dump:2 w1ru_inf:30 w1ru_bomb:6 w1ru_maxim:8 w1ru_garford:2 w1ru_austin:3 w1ru_cossack:4 w1ru_scouts:3 w1ru_76:10 w1ru_122:4' },
  { id: 'us1918', name: 'AEF Infantry Division (Meuse-Argonne, 1918)', nation: 'US', era: 'ww1', year: 1918, desc: 'A huge "square" American division with French-built guns and tanks.',
    units: 'w1us_hq:4 w1us_staff:2 w1us_truck:6 w1us_dump:2 w1us_inf:26 w1us_bar:10 w1us_mg:10 w1us_37:4 w1us_ft:8 w1us_cav:2 w1us_scouts:3 w1us_stokes:6 w1us_75:10 w1us_155:4' },
  { id: 'ot1915', name: 'Ottoman Infantry Division (Gallipoli, 1915)', nation: 'OT', era: 'ww1', year: 1915, desc: 'Mehmetçik holding the heights over the beaches: dense riflemen, MG 09s, snipers and Krupp mountain guns.',
    units: 'w1ot_hq:4 w1ot_staff:1 w1ot_wagon:4 w1ot_camels:3 w1ot_dump:2 w1ot_inf:28 w1ot_assault:4 w1ot_snipers:6 w1ot_mg:8 w1ot_cav:2 w1ot_obs:4 w1ot_mtn:4 w1ot_75:4 w1ot_150:2' },
  { id: 'ot1917', name: 'Yıldırım Army Group (Gaza–Beersheba, 1917)', nation: 'OT', era: 'ww1', year: 1917, desc: 'Ottoman divisions in Palestine stiffened by the German Asia Corps: assault detachments, camel corps and German heavy guns.',
    units: 'w1ot_hq:4 w1ot_staff:2 w1ot_camels:6 w1ot_wagon:2 w1ot_dump:2 w1ot_inf:20 w1ot_assault:8 w1ot_snipers:4 w1ot_mg:8 w1ot_cav:4 w1ot_camelcorps:4 w1ot_obs:3 w1de_mg08:4 w1de_storm:4 w1ot_mtn:4 w1ot_75:6 w1ot_150:2 w1de_sfh:2' },
  { id: 'hj1917', name: 'Arab Northern Army (Aqaba, 1917)', nation: 'HJ', era: 'ww1', year: 1917, desc: 'The Arab Revolt in the desert: Bedouin camel raiders, Sharifian regulars and demolition parties, with British armoured cars and mountain guns.',
    units: 'w1hj_hq:3 w1hj_camels:6 w1hj_dump:2 w1hj_regular:14 w1hj_tribal:16 w1hj_mg:6 w1hj_demo:6 w1hj_camel:8 w1hj_rrac:4 w1hj_scouts:6 w1hj_stokes:4 w1hj_10pdr:4 w1hj_65:2' },
  // ---------- World War II ----------
  { id: 'us1945inf', name: 'US Infantry Division (1945)', nation: 'US', era: 'ww2', year: 1945, desc: 'A late-war US infantry division with its attached tank and tank-destroyer battalions and superb artillery.',
    units: 'w2us_jeephq:4 w2us_m20:2 w2us_cckw:6 w2us_dump:2 w2us_rifle:27 w2us_eng:6 w2us_bazooka:9 w2us_mg:9 w2us_57:6 w2us_3in:6 w2us_m10:6 w2us_m36:4 w2us_m4:9 w2us_m4e8:6 w2us_m5:4 w2us_m8:4 w2us_scouts:4 w2us_m16:4 w2us_bofors:4 w2us_60:9 w2us_81:6 w2us_105:9 w2us_155:3' },
  { id: 'us1944armd', name: 'US Armored Division (1944)', nation: 'US', era: 'ww2', year: 1944, desc: 'A "light" armored division of 1944: three Sherman battalions, half-tracked infantry and self-propelled artillery.',
    units: 'w2us_jeephq:3 w2us_m20:4 w2us_cckw:6 w2us_dump:2 w2us_armd:18 w2us_eng:3 w2us_bazooka:6 w2us_m18:6 w2us_m36:4 w2us_m4:18 w2us_m4e8:12 w2us_jumbo:3 w2us_m24:6 w2us_m5:4 w2us_m8:6 w2us_scouts:4 w2us_m16:6 w2us_81:6 w2us_priest:9 w2us_155:3' },
  { id: 'us1944ab', name: 'US Airborne Division (Market Garden, 1944)', nation: 'US', era: 'ww2', year: 1944, desc: 'Paratroopers with only what they could jump or glide in with: no tanks, light guns.',
    units: 'w2us_jeephq:4 w2us_cckw:3 w2us_dump:1 w2us_para:30 w2us_bazooka:12 w2us_mg:9 w2us_57:6 w2us_scouts:3 w2us_bofors:3 w2us_60:9 w2us_81:6 w2us_105:6' },
  { id: 'uk1944inf', name: 'British Infantry Division (Normandy, 1944)', nation: 'UK', era: 'ww2', year: 1944, desc: 'A British infantry division with an attached armoured brigade of Churchills and Shermans.',
    units: 'w2uk_dingo:4 w2uk_hqht:2 w2uk_bedford:6 w2uk_dump:2 w2uk_sec:27 w2uk_carsec:6 w2uk_piat:9 w2uk_vickers:6 w2uk_6pdr:9 w2uk_17pdr:6 w2uk_achilles:4 w2uk_churchill:6 w2uk_shermanv:6 w2uk_firefly:3 w2uk_stuart:3 w2uk_daimler:4 w2uk_recce:4 w2uk_bofors:4 w2uk_3in:6 w2uk_25pdr:9 w2uk_55:3' },
  { id: 'uk1944armd', name: 'British Armoured Division (Normandy, 1944)', nation: 'UK', era: 'ww2', year: 1944, desc: 'Cromwells and Fireflies with a motor battalion in carriers and self-propelled Sextons.',
    units: 'w2uk_dingo:3 w2uk_hqht:4 w2uk_bedford:6 w2uk_dump:2 w2uk_sec:12 w2uk_carsec:6 w2uk_kangsec:4 w2uk_piat:6 w2uk_6pdr:6 w2uk_17pdr:4 w2uk_achilles:4 w2uk_cromwell:18 w2uk_firefly:6 w2uk_shermanv:6 w2uk_stuart:6 w2uk_daimler:6 w2uk_recce:3 w2uk_crusaa:4 w2uk_bofors:3 w2uk_3in:6 w2uk_sexton:9 w2uk_25pdr:3' },
  { id: 'uk1944para', name: '6th Airborne Division (Normandy, 1944)', nation: 'UK', era: 'ww2', year: 1944, desc: 'British paratroopers and commandos holding the Orne bridges.',
    units: 'w2uk_dingo:3 w2uk_bedford:3 w2uk_dump:1 w2uk_para:27 w2uk_commando:6 w2uk_piat:12 w2uk_vickers:6 w2uk_6pdr:6 w2uk_17pdr:2 w2uk_recce:3 w2uk_bofors:2 w2uk_3in:9 w2uk_25pdr:3' },
  { id: 'de1940pz', name: 'Panzer-Division (France, 1940)', nation: 'DE', era: 'ww2', year: 1940, desc: 'The Blitzkrieg division: many light tanks, few medium, motorised riflemen and the 88.',
    units: 'w2de_kubel:3 w2de_251hq:2 w2de_opel:6 w2de_dump:2 w2de_inf40:18 w2de_pio:3 w2de_pz2:10 w2de_pz38t:12 w2de_pz3:4 w2de_pz4d:6 w2de_222:4 w2de_aufkl:4 w2de_flak38:4 w2de_flak88:2 w2de_grw34:6 w2de_lefh:9 w2de_sfh:3' },
  { id: 'de1944pz', name: 'Panzer-Division (1944)', nation: 'DE', era: 'ww2', year: 1944, desc: 'A full-strength 1944 panzer division: Panzer IVs and Panthers, half-tracked panzergrenadiers, Wespe and Hummel.',
    units: 'w2de_kubel:3 w2de_251hq:4 w2de_opel:6 w2de_dump:2 w2de_pzgren:18 w2de_gren:6 w2de_pio:4 w2de_pschreck:6 w2de_mg42:6 w2de_pak40:6 w2de_stug:6 w2de_jpz4:4 w2de_pz4:18 w2de_panther:12 w2de_puma:4 w2de_222:3 w2de_aufkl:4 w2de_flak38:6 w2de_wirbel:3 w2de_flak88:2 w2de_grw34:6 w2de_lefh:6 w2de_wespe:6 w2de_hummel:3 w2de_nw41:3 w2de_sfh:2' },
  { id: 'de1944inf', name: 'Infanterie-Division (Normandy, 1944)', nation: 'DE', era: 'ww2', year: 1944, desc: 'A horse-drawn infantry division: strong in MG 42s, Panzerschrecks and anti-tank guns, weak in transport.',
    units: 'w2de_kubel:4 w2de_horse:6 w2de_opel:3 w2de_dump:2 w2de_gren:27 w2de_pio:4 w2de_pschreck:9 w2de_mg42:9 w2de_pak40:6 w2de_pak43:2 w2de_stug:6 w2de_hetzer:4 w2de_aufkl:4 w2de_flak38:6 w2de_flak88:3 w2de_grw34:9 w2de_sig:3 w2de_lefh:9 w2de_sfh:3 w2de_nw41:3' },
  { id: 'de1944tiger', name: 'schwere Panzer-Abteilung (Tiger, 1944)', nation: 'DE', era: 'ww2', year: 1944, desc: 'An independent heavy tank battalion with Tiger Is and Tiger IIs and a panzergrenadier escort.',
    units: 'w2de_kubel:2 w2de_251hq:2 w2de_opel:4 w2de_dump:1 w2de_tiger:12 w2de_kingtiger:6 w2de_pzgren:6 w2de_pschreck:3 w2de_puma:2 w2de_flak38:3 w2de_wirbel:2 w2de_grw34:3' },
  { id: 'de1945vg', name: 'Volksgrenadier-Division (1945)', nation: 'DE', era: 'ww2', year: 1945, desc: 'The last-ditch division: assault rifles and Panzerfausts everywhere, Hetzers instead of tanks.',
    units: 'w2de_kubel:3 w2de_horse:8 w2de_opel:2 w2de_dump:2 w2de_volks:27 w2de_pschreck:9 w2de_mg42:6 w2de_pak40:4 w2de_hetzer:8 w2de_jpz4:2 w2de_aufkl:3 w2de_flak38:6 w2de_grw34:9 w2de_lefh:9 w2de_sfh:3 w2de_nw41:4' },
  { id: 'su1943rifle', name: 'Soviet Rifle Division (Kursk, 1943)', nation: 'SU', era: 'ww2', year: 1943, desc: 'A rifle division dug in at Kursk: anti-tank rifles and 45s by the dozen, mortars and a T-34 regiment.',
    units: 'w2su_gazhq:4 w2su_zis5:6 w2su_dump:2 w2su_rifle:27 w2su_mrifle:6 w2su_smg:9 w2su_eng:3 w2su_ptrd:12 w2su_maxim:9 w2su_45:12 w2su_zis3:9 w2su_t3476:6 w2su_razv:4 w2su_ba64:3 w2su_dshk:4 w2su_61k:3 w2su_82:9 w2su_120:6 w2su_m30:6 w2su_ml20:2' },
  { id: 'su1944tank', name: 'Soviet Tank Corps (Bagration, 1944)', nation: 'SU', era: 'ww2', year: 1944, desc: 'A tank corps breaking through in Belorussia: T-34/85s with tank riders, SU-85s and Katyushas.',
    units: 'w2su_gazhq:3 w2su_ba64hq:3 w2su_stude:6 w2su_dump:2 w2su_desant:12 w2su_guards:9 w2su_smg:6 w2su_ptrd:6 w2su_zis3:6 w2su_su76:6 w2su_su85:6 w2su_su100:3 w2su_isu152:3 w2su_t3485:24 w2su_is2:4 w2su_t70:3 w2su_ba64:4 w2su_razv:3 w2su_61k:4 w2su_dshk:4 w2su_120:6 w2su_m30:6 w2su_bm13:4' },
  { id: 'su1945guards', name: 'Guards Rifle Division (Berlin, 1945)', nation: 'SU', era: 'ww2', year: 1945, desc: 'A Guards division in the storm of Berlin: assault engineers, IS-2s, ISU-152s and massed guns.',
    units: 'w2su_gazhq:4 w2su_stude:6 w2su_dump:2 w2su_guards:24 w2su_smg:9 w2su_eng:9 w2su_ptrd:6 w2su_maxim:6 w2su_45:6 w2su_zis3:9 w2su_su76:9 w2su_isu152:3 w2su_is2:3 w2su_t3485:6 w2su_razv:4 w2su_61k:4 w2su_82:9 w2su_120:9 w2su_m30:9 w2su_ml20:3 w2su_bm13:6' },
  { id: 'fr1940dlm', name: 'Division légère mécanique (1940)', nation: 'FR', era: 'ww2', year: 1940, desc: "France's cavalry tank division: SOMUA S35s and Hotchkiss H39s, the best Allied armour at Hannut.",
    units: 'w2fr_laffly:3 w2fr_pc:3 w2fr_lorry:6 w2fr_dump:2 w2fr_dragons:18 w2fr_hmg:6 w2fr_25:6 w2fr_47:4 w2fr_s35:14 w2fr_h39:12 w2fr_panhard:6 w2fr_amr35:4 w2fr_cav:3 w2fr_25aa:3 w2fr_81:6 w2fr_75:6 w2fr_105:6' },
  { id: 'fr1940dcr', name: 'Division cuirassée (1940)', nation: 'FR', era: 'ww2', year: 1940, desc: 'A heavy armoured division built around the Char B1 bis.',
    units: 'w2fr_laffly:3 w2fr_pc:2 w2fr_lorry:6 w2fr_dump:2 w2fr_b1:12 w2fr_h39:14 w2fr_dragons:9 w2fr_hmg:3 w2fr_47:4 w2fr_panhard:2 w2fr_25aa:2 w2fr_81:3 w2fr_105:6 w2fr_155:3' },
  { id: 'fr1940inf', name: "Division d'infanterie (1940)", nation: 'FR', era: 'ww2', year: 1940, desc: 'A line infantry division with a battalion of R35 support tanks.',
    units: 'w2fr_laffly:4 w2fr_lorry:6 w2fr_dump:2 w2fr_inf:27 w2fr_chass:3 w2fr_hmg:9 w2fr_25:9 w2fr_47:4 w2fr_r35:6 w2fr_cav:4 w2fr_panhard:2 w2fr_25aa:4 w2fr_81:6 w2fr_75:9 w2fr_155:3' },
  { id: 'it1942ariete', name: 'Divisione corazzata Ariete (El Alamein, 1942)', nation: 'IT', era: 'ww2', year: 1942, desc: 'The Ariete armoured division: M13/40s and M15/42s, Semoventi and Bersaglieri.',
    units: 'w2it_hq:4 w2it_supply:6 w2it_dump:2 w2it_bers:12 w2it_fuc:6 w2it_hmg:6 w2it_47:9 w2it_sem75:8 w2it_m1340:12 w2it_m1542:10 w2it_l6:4 w2it_ab41:6 w2it_20:6 w2it_81:6 w2it_75:6 w2it_100:4' },
  { id: 'it1942folgore', name: 'Divisione paracadutisti Folgore (1942)', nation: 'IT', era: 'ww2', year: 1942, desc: 'Elite paratroopers fighting as infantry at El Alamein, rich in 47 mm guns.',
    units: 'w2it_hq:3 w2it_supply:4 w2it_dump:1 w2it_para:27 w2it_hmg:9 w2it_47:9 w2it_20:3 w2it_81:9 w2it_75:3' },
  { id: 'jp1944inf', name: 'Japanese Infantry Division (1944)', nation: 'JP', era: 'ww2', year: 1944, desc: 'A large Imperial Army division: strong infantry with grenade dischargers and HMGs, light armour.',
    units: 'w2jp_hq:4 w2jp_supply:6 w2jp_dump:2 w2jp_rifle:30 w2jp_hmg:9 w2jp_37:6 w2jp_47:6 w2jp_chiha:6 w2jp_shinhoto:4 w2jp_hago:4 w2jp_scouts:4 w2jp_20aa:4 w2jp_81:9 w2jp_75:6 w2jp_105:4' },
  { id: 'jp1945tank', name: '2nd Tank Division (Luzon, 1945)', nation: 'JP', era: 'ww2', year: 1945, desc: "Japan's armoured force in the Philippines: Shinhoto Chi-Ha, Chi-He and Ho-Ni.",
    units: 'w2jp_hq:3 w2jp_supply:6 w2jp_dump:2 w2jp_rifle:9 w2jp_shinhoto:18 w2jp_chihe:6 w2jp_honi:6 w2jp_hago:6 w2jp_47:6 w2jp_scouts:3 w2jp_20aa:3 w2jp_81:3 w2jp_75:3 w2jp_105:3' },
  { id: 'jp1944snlf', name: 'Special Naval Landing Force (1944)', nation: 'JP', era: 'ww2', year: 1944, desc: 'Naval infantry defending island strongpoints.',
    units: 'w2jp_hq:3 w2jp_supply:4 w2jp_dump:1 w2jp_snlf:24 w2jp_hmg:12 w2jp_37:6 w2jp_47:4 w2jp_hago:4 w2jp_20aa:6 w2jp_81:6 w2jp_75:4' },
  // ---------- Early Cold War ----------
  { id: 'us1951', name: 'US Infantry Division (Korea, 1951)', nation: 'US', era: 'ecw', year: 1951, desc: 'A Korean War infantry division with Super Bazookas, Easy Eights and Pershings.',
    units: 'e_us_hq:4 e_us_m35:6 e_us_dump:2 e_us_rifle:27 w2us_mg:9 w2us_57:3 w2us_m4e8:9 w2us_m26:6 e_us_scouts:4 e_us_m16:6 w2us_60:9 e_us_81:9 e_us_m101:9 w2us_155:3' },
  { id: 'us1962', name: 'US Mechanized Division (1962)', nation: 'US', era: 'ecw', year: 1962, desc: 'A ROAD-era mechanized division in Germany: M48 Pattons, M59 APCs and recoilless rifles.',
    units: 'e_us_hq:4 e_us_m35:6 e_us_dump:2 e_us_mech:24 e_us_m40jeep:9 e_us_m56:4 e_us_m48:18 e_us_m41:6 e_us_scouts:6 e_us_m42:6 e_us_81:9 e_us_m101:6 e_us_m44:6' },
  { id: 'uk1952', name: '1st Commonwealth Division (Korea, 1952)', nation: 'UK', era: 'ecw', year: 1952, desc: 'British and Commonwealth infantry on the Jamestown Line with Centurions and 25-pounders.',
    units: 'e_uk_hq:4 e_uk_bedford:6 e_uk_dump:2 e_uk_kor:27 w2uk_vickers:9 w2uk_17pdr:4 e_uk_cent:9 e_uk_ferret:4 w2uk_recce:3 e_uk_bofors:3 e_uk_3in:9 e_uk_25pdr:9' },
  { id: 'uk1960', name: 'BAOR Infantry Brigade Group (1960)', nation: 'UK', era: 'ecw', year: 1960, desc: 'The Rhine Army around 1960: Saracens, Centurions, Conquerors and Wombats.',
    units: 'e_uk_hq:4 e_uk_bedford:6 e_uk_dump:2 e_uk_sec:24 e_uk_wombat:6 e_uk_cent:12 e_uk_conq:4 e_uk_saladin:6 e_uk_ferret:6 e_uk_bofors:4 e_uk_3in:9 e_uk_25pdr:6' },
  { id: 'su1958', name: 'Soviet Motor Rifle Division (1958)', nation: 'SU', era: 'ecw', year: 1958, desc: 'A late-1950s motor rifle division: BTR-152s, T-54s, T-10 heavies and PT-76 scouts.',
    units: 'e_su_hq:4 e_su_zil:6 e_su_dump:2 e_su_motor:24 e_su_rifle:6 e_su_b10:6 e_su_d44:6 w2su_su100:4 e_su_t54:18 e_su_t10:3 e_su_pt76:6 e_su_scouts:4 e_su_zsu57:4 e_su_120:6 e_su_m30:9 e_su_m46:3' },
  // ---------- Late Cold War ----------
  { id: 'eg1973', name: 'Egyptian Infantry Division (Suez crossing, 1973)', nation: 'EG', era: 'cw', year: 1973, desc: 'Crossing the canal under an SA-6 umbrella: infantry swarming with RPGs and Sagger teams to break the Israeli counterattacks.',
    units: 'c_eg_hq:3 c_eg_btrpu:2 c_eg_zil:6 c_eg_dump:2 c_eg_inf:18 c_eg_mech:8 c_eg_rpg:10 c_eg_commando:4 c_eg_sagger:14 c_eg_b10:6 c_eg_brdmat:6 c_eg_su100:4 c_eg_t55:12 c_eg_t62:4 c_eg_pt76:3 c_eg_brdm:4 c_eg_recon:4 c_eg_kub:3 c_eg_zsu:4 c_eg_strela:10 c_eg_120:6 c_eg_d30:8 c_eg_m46:4 c_eg_bm21:3' },
  { id: 'sy1973', name: 'Syrian Mechanized Division (Golan, 1973)', nation: 'SY', era: 'cw', year: 1973, desc: 'The armoured assault on the Golan Heights: masses of T-55s and T-62s with BMP-1 infantry, behind a heavy barrage.',
    units: 'c_sy_hq:3 c_sy_zil:6 c_sy_dump:2 c_sy_mech:10 c_sy_mot:10 c_sy_commando:3 c_sy_sagger:8 c_sy_t55:18 c_sy_t62:10 c_sy_t54:6 c_sy_brdm:4 c_sy_recon:4 c_sy_kub:3 c_sy_zsu:4 c_sy_strela:8 c_sy_d30:10 c_sy_m46:6 c_sy_bm21:4 c_sy_mi8:2' },
  { id: 'iq1988', name: 'Republican Guard Armoured Division (1988)', nation: 'IQ', era: 'cw', year: 1988, desc: "Iraq's elite at the end of the Iran–Iraq War: T-72s and BMP-1s with French missiles and helicopters and long-range GHN-45 guns.",
    units: 'c_iq_btrpu:3 c_iq_uaz:2 c_iq_supply:6 c_iq_dump:2 c_iq_rg:14 c_iq_mech:8 c_iq_sf:4 c_iq_milan:8 c_iq_sagger:4 c_iq_t72:16 c_iq_t62:8 c_iq_t69:6 c_iq_brdm:4 c_iq_recon:4 c_iq_roland:3 c_iq_zsu:4 c_iq_strela:8 c_iq_d30:6 c_iq_ghn45:6 c_iq_2s1:6 c_iq_bm21:3 c_iq_gazelle:4 c_iq_mi24:3' },
  { id: 'iq1988inf', name: 'Iraqi Infantry Division (Basra, 1988)', nation: 'IQ', era: 'cw', year: 1988, desc: 'A regular army division holding the southern front: entrenched infantry, Type 69 tanks and plentiful artillery.',
    units: 'c_iq_uaz:3 c_iq_supply:8 c_iq_dump:2 c_iq_inf:26 c_iq_mech:8 c_iq_sagger:8 c_iq_t69:12 c_iq_t62:6 c_iq_brdm:3 c_iq_recon:4 c_iq_zsu:4 c_iq_strela:10 c_iq_d30:10 c_iq_ghn45:4 c_iq_bm21:4' },
  { id: 'us1985armd', name: 'US Armored Division (1985)', nation: 'US', era: 'cw', year: 1985, desc: 'A heavy division in West Germany: Abrams, Bradleys, Apaches and MLRS.',
    units: 'b_m577:4 b_hmmwv_cp:3 b_m35:4 b_hemtt:4 b_depot_truck:2 b_mech:18 b_eng:3 b_dragon:6 b_m901:6 b_m1ip:18 b_m1a1:12 b_m3a1:8 b_scouts:4 b_oh58:3 b_m163:4 b_chap:3 b_stinger:6 b_m106:6 b_m109:9 b_m270:3 b_tpq37:1 b_tpq36:1 b_ah64:4 b_ah1:4' },
  { id: 'us1985mech', name: 'US Mechanized Infantry Division (1985)', nation: 'US', era: 'cw', year: 1985, desc: 'Infantry-heavy, with M113s alongside Bradleys and older M60A3s.',
    units: 'b_m577:4 b_hmmwv_cp:3 b_m35:6 b_hemtt:2 b_depot_truck:2 b_mech:18 b_rifles:12 b_eng:3 b_dragon:9 b_m901:6 b_m1ip:12 b_m60a3:9 b_m3a1:6 b_scouts:4 b_oh58:3 b_m163:4 b_chap:3 b_stinger:6 b_m106:9 b_m109:9 b_m270:2 b_tpq36:1 b_ah1:6' },
  { id: 'us1985ab', name: '82nd Airborne Division (1985)', nation: 'US', era: 'cw', year: 1985, desc: 'Light paratroop infantry with Dragons, Stingers and Cobras; no heavy armour.',
    units: 'b_hmmwv_cp:4 b_m35:6 b_depot_truck:2 b_rifles:24 b_rangers:6 b_dragon:9 b_scouts:4 b_lrrp:4 b_oh58:4 b_stinger:9 b_m106:6 b_ah1:6' },
  { id: 'frg1985pz', name: 'Panzerdivision (Bundeswehr, 1985)', nation: 'FRG', era: 'cw', year: 1985, desc: 'A West German armoured division: Leopard 2s, Marders and Gepards.',
    units: 'g_fuchs_cp:4 g_man5:6 g_man10:2 b_pzgren:18 g_jaeger:6 b_milan:6 b_jaguar:6 b_leo2:18 b_leo1:9 b_luchs:6 g_fernsp:4 b_gepard:6 g_fliegerfaust:6 g_pzmrs:6 g_m109g:9 g_lars:3 g_tpq36:1 b_bo105:4' },
  { id: 'uk1985armd', name: '1st Armoured Division (BAOR, 1985)', nation: 'UK', era: 'cw', year: 1985, desc: 'The British Army of the Rhine: Challengers, Chieftains, FV432s and the new Warriors.',
    units: 'k_fv439:4 k_landrover:2 k_bedford:6 k_bedtm:2 k_mech:12 k_inf:12 k_milan:6 k_striker:6 k_chally:12 k_chieftain:12 k_scimitar:6 k_recce:4 k_gazelle:3 k_rapier:4 k_javelin:6 k_mortar:6 k_abbot:6 k_m109:6 k_cymbeline:1 k_lynx:4' },
  { id: 'uk1985para', name: '5th Airborne Brigade (1985)', nation: 'UK', era: 'cw', year: 1985, desc: 'Paras, SAS and MILAN teams with light recce and Lynx support.',
    units: 'k_landrover:4 k_bedford:4 k_bedtm:1 k_para:18 k_milan:9 k_sas:4 k_recce:4 k_scimitar:3 k_javelin:6 k_mortar:6 k_gazelle:3 k_lynx:3' },
  { id: 'fr1985db', name: '5e Division blindée (1985)', nation: 'FR', era: 'cw', year: 1985, desc: 'A French armoured division: AMX-30B2s, AMX-10Ps and Roland.',
    units: 'f_vabpc:4 f_p4:2 f_trm4:6 f_trm10:2 f_mech:12 f_inf:9 f_milan:6 f_vabhot:6 f_amx30b2:18 f_amx30:9 f_amx10rc:6 f_eclaireurs:4 f_roland:4 f_mistral:6 f_mo120:6 f_auf1:9 f_tpq36:1 f_gazelle:4' },
  { id: 'fr1985dlb', name: '6e Division légère blindée (1985)', nation: 'FR', era: 'cw', year: 1985, desc: 'The rapid-reaction light armoured division: Legionnaires, AMX-10RCs and ERC-90s.',
    units: 'f_p4:4 f_vabpc:2 f_trm4:6 f_trm10:2 f_legion:15 f_inf:9 f_milan:9 f_vabhot:6 f_amx10rc:12 f_erc90:9 f_eclaireurs:4 f_mistral:6 f_mo120:9 f_gazelle:6' },
  { id: 'su1985td', name: 'Soviet Tank Division (GSFG, 1985)', nation: 'SU', era: 'cw', year: 1985, desc: 'A Group of Soviet Forces in Germany tank division: T-80s in mass, BMPs and Hinds.',
    units: 'r_btrpu:4 r_uaz:2 r_ural:6 r_kraz:2 r_depot_truck:2 r_msb:12 r_msb1:6 r_sap:3 r_fagot:6 r_shturms:4 r_t80b:24 r_t80bv:9 r_brm:6 r_razv:4 r_brdm:3 r_tunguska:3 r_zsu:4 r_osa:3 r_igla:6 r_2s1:9 r_2s3:6 r_bm21:4 r_ark1:1 r_zoopark:1 r_mi24v:4 r_mi8:2' },
  { id: 'su1985mrd', name: 'Soviet Motor Rifle Division (1985)', nation: 'SU', era: 'cw', year: 1985, desc: 'BTR and BMP motor riflemen with T-72s and T-64s, heavy on ATGMs and air defence.',
    units: 'r_btrpu:4 r_uaz:2 r_ural:6 r_kraz:2 r_depot_truck:2 r_msr:18 r_msb:12 r_sap:3 r_fagot:6 r_metis:6 r_brdmk:4 r_shturms:3 r_t72b:12 r_t64b:9 r_brdm:4 r_razv:4 r_brm:3 r_zsu:4 r_strela:4 r_osa:3 r_igla:6 r_2s12:6 r_2s1:9 r_2s3:3 r_bm21:4 r_ark1:1 r_mi24v:3 r_mi8:2' },
  { id: 'su1985vdv', name: 'VDV Airborne Division (1985)', nation: 'SU', era: 'cw', year: 1985, desc: 'Soviet paratroopers with Spetsnaz, MANPADS and heliborne support.',
    units: 'r_uaz:4 r_ural:6 r_kraz:1 r_depot_truck:1 r_vdv:24 r_metis:9 r_spetsnaz:4 r_razv:4 r_igla:9 r_2s12:6 r_mi2:2 r_mi24p:3 r_mi8:4' },
  { id: 'gdr1985', name: '7. Panzerdivision (NVA, 1985)', nation: 'GDR', era: 'cw', year: 1985, desc: 'An East German tank division: T-72Ms and T-55AM2s with BMP-1 motor riflemen.',
    units: 'd_spwpu:4 d_w50:6 d_ural:2 d_motb:12 d_mot:9 d_fagot:6 d_t72m:18 d_t55:9 d_brdm:4 d_aufkl:4 d_strela1:4 d_zsu:4 d_strela2:6 d_2s1:9 d_bm21:3 d_ark1:1 d_mi24d:4' },
  { id: 'pl1985', name: '4. Dywizja Zmechanizowana (LWP, 1985)', nation: 'PL', era: 'cw', year: 1985, desc: 'A Polish mechanised division: SKOTs and BWP-1s, T-55 Meridas and T-72M1s.',
    units: 'p_skotr:4 p_star:6 p_jelcz:2 p_zmech:18 p_zmechb:9 p_fagot:6 p_t72m1:9 p_t55:12 p_brdm:4 p_zwiad:4 p_osa:3 p_zsu:4 p_strela2:6 p_2s1:9 p_dana:3 p_ark1:1 p_mi24d:3 p_mi2urp:3' },
  { id: 'cs1985', name: '1. tanková divize (ČSLA, 1985)', nation: 'CS', era: 'cw', year: 1985, desc: 'A Czechoslovak tank division with DANA howitzers and RM-70 rocket launchers.',
    units: 'c_skotr:4 c_v3s:6 c_t815:2 c_motb:12 c_mot:6 c_fagot:6 c_t72m1:18 c_t55:9 c_brdm:4 c_pruzk:4 c_strela10:4 c_jesterka:4 c_strela2:6 c_dana:9 c_rm70:3 c_ark1:1 c_mi24d:4' },
];
for (const o of ORB.BUILTIN) {
  o.builtin = true;
  o.units = o.units.split(/\s+/).filter(Boolean).map(s => { const [k, n] = s.split(':'); return [k, +n]; });
}
// how many of each unit an "all units" orbat allows
ORB.defCount = d => d.cmd ? 6 : d.depotKit ? 3 : d.supply ? 8 : d.radar ? 2 : ({ INF: 16, SUP: 10, TNK: 12, REC: 8, AA: 8, ART: 8, HEL: 6, AIR: 4 })[d.cat] || 6;
ORB.auto = function () {
  if (ORB._auto) return ORB._auto;
  const out = [];
  for (const e of ERAS) for (const n of NATIONS) {
    const u = UNIT_LIST.filter(d => d.buy && d.nation === n.id && d.era === e.id);
    if (!u.some(d => d.cat !== 'NAV' && !d.eng && !d.bridge)) continue; // nobody to fight on land (a navy only)
    out.push({ id: `all-${e.id}-${n.id}`, name: `${n.name} — all units`, nation: n.id, era: e.id, year: null, auto: true, builtin: true,
      desc: `Every ${n.name} unit of the ${e.name} (${e.years}) roster.`, units: u.map(d => [d.key, ORB.defCount(d)]) });
  }
  return (ORB._auto = out);
};
ORB.custom = function () {
  try { const l = JSON.parse(localStorage.getItem(ORB.KEY) || '[]'); return Array.isArray(l) ? l.filter(o => o && o.id && Array.isArray(o.units)) : []; } catch (e) { return []; }
};
ORB.saveCustom = function (list) { try { localStorage.setItem(ORB.KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };
// historical order: by year, then by nation name, then by name
ORB.byDate = (a, b) => (a.year || 0) - (b.year || 0) || (NATION[a.nation] ? NATION[a.nation].name : '').localeCompare(NATION[b.nation] ? NATION[b.nation].name : '') || a.name.localeCompare(b.name);
ORB.byYearNation = function (list) {
  const out = [];
  for (const o of list.slice().sort(ORB.byDate)) {
    let y = out[out.length - 1];
    if (!y || y[0] !== (o.year || 0)) out.push(y = [o.year || 0, []]);
    let n = y[1][y[1].length - 1];
    if (!n || n[0] !== o.nation) y[1].push(n = [o.nation, []]);
    n[1].push(o);
  }
  return out;
};
// air wings and naval forces are orbats of their own, added to a side next to its divisions: for every nation and era
// that has them, an air wing (its planes, an airfield and AA to guard it), a surface task force (destroyers and cruisers)
// and a coastal patrol flotilla (patrol and gun boats), the last two with the era's supply boats
ORB.support = function () {
  if (ORB._sup) return ORB._sup;
  const out = [];
  for (const e of ERAS) for (const n of NATIONS) {
    const of = d => d.era === e.id && d.nation === n.id;
    const divs = ORB.BUILTIN.filter(o => o.era === e.id && o.nation === n.id && o.year);
    const year = divs.length ? Math.max(...divs.map(o => o.year)) : +(String(e.years).match(/(\d{4})\D*$/) || [0, 0])[1] || null;
    const sup = HIST.filter(d => d.supBoat && d.era === e.id);
    const mk = (kind, name, desc, units) => { const m = ORB.NAV_META[`${kind}-${e.id}-${n.id}`];
      out.push({ id: `${kind}-${e.id}-${n.id}`, kind, name: m ? m[1] : name, nation: n.id, era: e.id, year: m ? m[0] : year, builtin: true, desc: m ? m[2] + ' ' + desc : desc, units }); };
    // a nation can field more than one air wing in an era (the 1950s Korean War wing and the 1960s Vietnam one): a plane
    // with d.wings flies in the wings it lists ('era-nation-tag'), any other in its era's plain 'era-nation' wing
    const base = e.id + '-' + n.id, wkeys = new Set();
    for (const d of HIST) if (d.plane) for (const k of d.wings || [d.era + '-' + d.nation]) if (k === base || k.startsWith(base + '-')) wkeys.add(k);
    for (const wk of [...wkeys].sort()) {
    const planes = HIST.filter(d => d.plane && (d.wings || [d.era + '-' + d.nation]).includes(wk));
    if (planes.length) {
      const aa = HIST.filter(d => d.cat === 'AA' && !d.plane && !d.tel && !d.airRadar && !d.static && of(d)).slice(0, 1), meta = ORB.AIR_META[wk];
      if (meta) { out.push({ id: `air-${wk}`, kind: 'air', name: meta[1], nation: n.id, era: e.id, year: meta[0], builtin: true,
        desc: `${meta[2]} Two of each aircraft (${planes.map(d => d.name).join(', ')}), the airfield they fly from and AA guns to guard it.`,
        units: planes.map(d => [d.key, 2]).concat([['b_airfield', 1]], aa.map(d => [d.key, 2])) }); }
      else mk('air', `${n.name} Air Wing (${e.short})`, `A squadron-strength air wing: two of each of its ${planes.length} aircraft types, the airfield they fly from and AA guns to guard it.`,
        planes.map(d => [d.key, 2]).concat([['b_airfield', 1]], aa.map(d => [d.key, 2])));
    }
    }
    const ships = HIST.filter(d => d.warship && !d.cvg && of(d)); // carriers and their escorts come in their own task groups (carriers.js)
    if (ships.length) mk('navy', `${n.name} Surface Task Force (${e.short})`, ORB.taskDesc(ships) + 'They can only be placed on water, so on dry maps they go unused.',
      ships.map(d => [d.key, d.warship === 'DD' ? 4 : d.warship === 'CL' || d.warship === 'FF' || d.warship === 'FFG' ? 2 : 1]).concat(sup.map(d => [d.key, 2])));
    const boats = HIST.filter(d => d.type === 'boat' && !d.warship && !d.supBoat && of(d));
    if (boats.length) mk('coast', `${n.name} Coastal Patrol Flotilla (${e.short})`, 'Patrol and gun boats for rivers, lakes and coasts, with a supply craft. Placed on water only.',
      boats.map(d => [d.key, 3]).concat(sup.map(d => [d.key, 1])));
  }
  return (ORB._sup = out);
};
// the air wings by name and date: each era's aircraft in the game come from one part of it, so the wing is dated to that
ORB.AIR_META = {
  'ww1-US': [1918, 'US Air Service Group (Meuse-Argonne, 1918)', 'Pursuit and observation squadrons of the AEF.'],
  'ww1-UK': [1918, 'RAF Wing (Hundred Days, 1918)', 'Fighter, fighter-reconnaissance and day-bomber squadrons of the new RAF.'],
  'ww1-FR': [1918, 'Groupe de combat (1918)', 'SPADs and Nieuports with Breguet and Salmson bombers and spotters.'],
  'ww1-DE': [1918, 'Luftstreitkräfte Geschwader (1918)', 'A Jagdgeschwader with Schlachtstaffeln, spotters and a Gotha bomber flight.'],
  'ww1-RU': [1916, 'Imperial Russian Air Service (1916)', 'Nieuport fighters, Anatra spotters and the great Ilya Muromets bombers.'],
  'ww2-US': [1945, 'USAAF Tactical Air Command (1945)', 'Ninth Air Force fighter-bombers and medium bombers over Germany, with the first P-80s.'],
  'ww2-UK': [1944, 'RAF 2nd Tactical Air Force (Normandy, 1944)', 'Spitfires, rocket Typhoons and Mosquito fighter-bombers.'],
  'ww2-DE': [1945, 'Luftwaffe Gefechtsverband (1945)', 'The last Luftwaffe: Bf 109s, Fw 190s, Me 262 jets, Stukas and Ju 88s.'],
  'ww2-SU': [1944, 'VVS Air Division (Bagration, 1944)', 'Yak fighters, Il-2 Shturmoviks and Pe-2 dive bombers.'],
  'ww2-JP': [1944, 'Japanese Air Group (Philippines, 1944)', 'Zeros, Hayates and Val dive bombers.'],
  'ecw-US': [1952, 'Fifth Air Force & Task Force 77 (Korea, 1952)', 'Sabres and Thunderjets, carrier Panthers, Corsairs and Skyraiders, and B-26 night intruders.'],
  'ecw-UK': [1956, 'RAF Strike Wing (Suez, 1956)', 'Meteors, Venoms, Hunters, Sea Furies and Canberras.'],
  'ecw-FR': [1956, "Armée de l'Air Escadre (Suez, 1956)", 'Ouragans and Mystère IVs with A-26 Invaders.'],
  'ecw-SU': [1953, 'VVS Air Division (1953)', 'MiG-15s and MiG-17s, Il-10s, La-11s and Il-28 jet bombers.'],
};
// the naval forces by name and date, from the ships each nation has in the game
ORB.NAV_META = {
  'navy-ww1-US': [1918, 'US Naval Forces in European Waters (Queenstown, 1918)', 'Wickes flush-deckers with scout and armoured cruisers on Atlantic convoy duty.'],
  'navy-ww1-UK': [1918, 'Harwich Force (1918)', 'Light cruisers and destroyers guarding the southern North Sea.'],
  'coast-ww1-UK': [1918, 'Coastal Motor Boat Flotilla (Zeebrugge, 1918)', 'Fast torpedo-carrying CMBs of the Dover Patrol.'],
  'navy-ww1-FR': [1917, 'Flottille de torpilleurs (Otranto, 1917)', 'French destroyers and a flotilla leader in the Adriatic.'],
  'coast-ww1-FR': [1916, 'Flottille fluviale (1916)', 'River patrol launches on the canals and rivers of Flanders.'],
  'navy-ww1-DE': [1915, 'Baltic Scouting Group (1915)', 'Torpedo boats, a light cruiser and an armoured cruiser raiding the Russian coast.'],
  'navy-ww1-RU': [1916, 'Baltic Fleet Mine Division (1916)', 'Novik-class destroyers, the fastest of their day, with a cruiser in support.'],
  'navy-ww1-IT': [1917, 'Regia Marina Scouting Force (Otranto, 1917)', 'Destroyers and scout cruisers contesting the Otranto Barrage.'],
  'coast-ww1-IT': [1918, 'MAS Flotilla (Premuda, 1918)', 'The motor torpedo boats that sank the Szent István.'],
  'navy-ww2-US': [1944, 'Task Group 38.2 Screen (Leyte Gulf, 1944)', 'Fletchers screening Brooklyn and Baltimore cruisers, with Buckley-class destroyer escorts.'],
  'coast-ww2-US': [1943, 'Motor Torpedo Boat Squadron (Solomons, 1943)', 'Elco PT boats hunting barges and the Tokyo Express at night.'],
  'navy-ww2-UK': [1943, 'Home Fleet Cruiser Squadron (North Cape, 1943)', 'Tribal destroyers with Town and County cruisers on Arctic convoy cover, and River-class frigates.'],
  'coast-ww2-UK': [1942, 'Coastal Forces ML Flotilla (St Nazaire, 1942)', 'Fairmile B motor launches of the Channel and the St Nazaire raid.'],
  'navy-ww2-SU': [1941, 'Baltic Fleet Squadron (Tallinn, 1941)', 'Gnevny-class destroyers and the cruiser Kirov.'],
  'coast-ww2-SU': [1942, 'Volga Flotilla (Stalingrad, 1942)', 'Armoured river boats with tank turrets, ferrying and firing across the Volga.'],
  'navy-ww2-DE': [1945, 'Kriegsmarine Battle Group (Baltic, 1945)', 'Destroyers and cruisers shelling the advancing Red Army along the Baltic coast.'],
  'coast-ww2-DE': [1944, 'Schnellboot-Flottille (Channel, 1944)', 'S-boats raiding the invasion shipping off Normandy.'],
  'navy-ww2-IT': [1941, 'Regia Marina Cruiser Division (Matapan, 1941)', 'Soldati destroyers with Zara and Abruzzi cruisers.'],
  'coast-ww2-IT': [1942, 'Squadriglia MAS (Black Sea, 1942)', 'Italian torpedo boats sent to the Black Sea for the siege of Sevastopol.'],
  'navy-ww2-JP': [1944, 'Second Fleet Screen (Leyte Gulf, 1944)', 'Fubuki destroyers with Agano and Takao cruisers.'],
  'coast-ecw-US': [1965, 'Swift Boat & PTF Force (Vietnam, 1965)', 'Coastal patrol craft and Nasty fast patrol boats of Market Time.'],
  'coast-ecw-FRG': [1960, 'Schnellbootgeschwader (Baltic, 1960)', 'The Bundesmarine\'s first Jaguar-class torpedo boats.'],
  'coast-ecw-UK': [1960, '2nd Fast Patrol Boat Squadron (Portsmouth, 1960)', 'Dark and Brave class gas-turbine fast patrol boats.'],
  'coast-ecw-FR': [1953, 'Dinassaut River Flotilla (Indochina, 1953)', 'Armoured LCM monitors of the river assault divisions.'],
  'coast-ecw-SU': [1962, 'Baltic Fleet Fast Attack Brigade (1962)', 'Armoured boats, P-6 torpedo boats and the first Komar and Osa missile boats.'],
  'coast-ecw-JP': [1963, 'JMSDF Torpedo Boat Division (1963)', 'Postwar Japanese fast torpedo boats.'],
  'coast-ecw-KP': [1965, 'KPA Navy Fast Attack Squadron (1965)', 'Soviet-built torpedo boats and Komar missile boats.'],
  'coast-ecw-KR': [1950, 'ROKN Patrol Force (Korea, 1950)', 'PT boats and the subchaser Baekdusan, which sank a North Korean landing ship on the first night of the war.'],
  'coast-cw-US': [1985, 'PHM Squadron Two (Key West, 1985)', 'River and coastal patrol boats, an Asheville gunboat and a Pegasus missile hydrofoil.'],
  'coast-cw-FRG': [1985, 'Schnellbootgeschwader (Baltic, 1985)', 'Type 148 missile boats waiting for the Warsaw Pact fleets.'],
  'coast-cw-FR': [1985, 'Escadrille de vedettes lance-missiles (1985)', 'La Combattante missile boats.'],
  'coast-cw-SU': [1985, 'Baltic Fleet Light Forces Brigade (1985)', 'Shmel river monitors, Osa II missile boats and Turya hydrofoils.'],
  'coast-cw-JP': [1985, 'JMSDF Coastal Defence Group (1985)', 'Torpedo boats and Mizutori subchasers.'],
  'coast-cw-EG': [1973, 'Egyptian Navy Missile Boats (Yom Kippur, 1973)', 'Osa boats of the first missile-boat war.'],
  'coast-cw-SY': [1973, 'Syrian Navy Missile Boats (Latakia, 1973)', 'Osa boats of the Battle of Latakia.'],
  'coast-cw-IQ': [1980, 'Iraqi Navy Missile Boats (Persian Gulf, 1980)', 'Osa boats at the start of the Iran–Iraq War.'],
  'coast-cw-KP': [1985, 'KPA Navy East Sea Fleet (1985)', 'Missile, torpedo and fire-support craft of the northern coast.'],
  'coast-cw-KR': [1987, 'ROKN Coastal Squadron (1987)', 'Chamsuri patrol boats, Paek Ku missile gunboats and a Dong Hae corvette.'],
};
// what a surface task force is made of, in words: "Destroyers screening cruisers", "Frigates", ...
ORB.taskDesc = function (ships) {
  const has = c => ships.some(d => d.warship === c || c === 'FF' && d.warship === 'FFG');
  const big = has('CA') || has('CL') ? 'cruisers' : null, scr = [has('DD') && 'destroyers', has('FF') && 'frigates'].filter(Boolean);
  const t = big ? (scr.length ? scr.join(' and ') + ' screening ' + big : big) : scr.join(' and ');
  return t.charAt(0).toUpperCase() + t.slice(1) + ', out in the rear water area, with supply craft. ';
};
ORB.all = () => ORB.BUILTIN.concat(ORB.support(), ORB.auto(), ORB.custom());
ORB.get = id => ORB.all().find(o => o.id === id) || null;
ORB.value = o => o.units.reduce((a, [k, n]) => a + (DEFS[k] ? G.totalCost(DEFS[k]) * n : 0), 0);
ORB.count = o => o.units.reduce((a, [k, n]) => a + (DEFS[k] ? n : 0), 0);
ORB.label = o => `${o.name}${o.year ? '' : ''}`;
ORB.nations = ids => [...new Set(ids.map(ORB.get).filter(Boolean).map(o => o.nation))];
// a side's deck from its orbats: key -> { max, used }; unlimited: every listed unit, no counts
ORB.roster = function (ids, unlimited, count) {
  const m = new Map();
  for (const id of ids) {
    const o = ORB.get(id); if (!o) continue;
    const mult = count ? count(id) : 1;  // several copies of the same orbat
    for (const [k, n] of o.units) {
      const d = DEFS[k]; if (!d || !d.buy || n <= 0) continue;
      const e = m.get(k) || { max: 0, used: 0 };
      e.max = unlimited ? Infinity : e.max + n * mult;
      m.set(k, e);
    }
    if (o.kind) continue; // air wings and naval forces bring only what they list
    const side = (NATION[o.nation] || {}).home || 'B';
    // and its engineers' bridge layers (two of them)
    let brs = HIST.filter(d => d.bridge && d.era === o.era && d.nation === o.nation);
    if (!brs.length) brs = HIST.filter(d => d.bridge && d.era === o.era && d.side === side).slice(0, 1);
    for (const d of brs) { const e = m.get(d.key) || { max: 0, used: 0 }; e.max = unlimited ? Infinity : e.max + 2 * mult; m.set(d.key, e); }
    // and engineers (they rebuild destroyed depots), three squads of its nation's, when it lists none of its own
    if (!o.units.some(([k]) => DEFS[k] && DEFS[k].eng)) {
      const eng = UNIT_LIST.filter(d => d.eng && d.buy !== false && d.era === o.era && d.nation === o.nation).sort((a, b) => a.cost - b.cost)[0];
      if (eng) { const e = m.get(eng.key) || { max: 0, used: 0 }; e.max = unlimited ? Infinity : e.max + 3 * mult; m.set(eng.key, e); }
    }
    // and the long-range missile batteries its army fielded in that era (corps and army air defence), one of each
    for (const d of UNIT_LIST) if (d.battery && d.era === o.era && d.nation === o.nation && !o.units.some(([k]) => k === d.key)) {
      const e = m.get(d.key) || { max: 0, used: 0 }; e.max = unlimited ? Infinity : e.max + mult; m.set(d.key, e);
      for (const [lk, n] of d.battery) { const f = m.get(lk) || { max: 0, used: 0 }; f.max = unlimited ? Infinity : f.max + n * mult; m.set(lk, f); }
    }
    const nat = HIST.some(d => d.plane && d.era === o.era && d.nation === o.nation) ? o.nation : ((o.era === 'ww2' && ORB.AIR_PROXY2[o.nation]) || (o.era === 'ecw' && ORB.AIR_PROXY50[o.nation]) || ORB.AIR_PROXY[o.nation]);
    // observation balloons, in eras that flew them: its nation's (or its air ally's), two of each
    { const bal = HIST.filter(d => d.balloon && d.era === o.era && (d.nation === o.nation || d.nation === nat));
      for (const d of (bal.length ? bal : HIST.filter(d => d.balloon && d.era === o.era).slice(0, 1))) { const e = m.get(d.key) || { max: 0, used: 0 }; e.max = unlimited ? Infinity : e.max + 2 * mult; m.set(d.key, e); } }
  }
  return m;
};
ORB.AIR_PROXY = { OT: 'DE', HJ: 'UK', JP: 'FR', CA: 'UK', AU: 'UK', IT: 'FR', PL: 'UK', NZ: 'UK', IN: 'UK' };
// 1950s air forces largely flew American or Soviet types
ORB.AIR_PROXY50 = { KP: 'SU', CN: 'SU', KR: 'US', JP: 'US', FRG: 'US', IT: 'US', CA: 'UK', AU: 'UK', NZ: 'UK', IN: 'UK', PL: 'SU', CS: 'SU', GDR: 'SU', EG: 'SU', SY: 'SU', IQ: 'SU', IL: 'FR' };
// WW2 allies flew each other's aircraft
ORB.AIR_PROXY2 = { IT: 'DE', FR: 'US', PL: 'UK', CA: 'UK', AU: 'UK', NZ: 'UK', IN: 'UK', FI: 'DE', HU: 'DE', RO: 'DE', CN: 'US' };
ORB.DEFAULT = { B: ['us1985armd'], R: ['su1985td'] };
