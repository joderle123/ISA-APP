// Funkenreich (Rollenspiel-Prototyp, Auftrag 5.12.2026): packt die ausgewählten 32×32-Kacheln in EIN Bild.
//   node tools/funken/atlas.mjs [Ordner des Pakets]
// Quelle der Grafik: „Dungeon Crawl Stone Soup“-Kacheln, CC0 (gemeinfrei),
//   https://opengameart.org/content/dungeon-crawl-32x32-tiles  (Datei „Dungeon Crawl Stone Soup Full_0.zip“)
// Ergebnis: src/funken/atlas.png und src/funken/atlas.json ({ Name: Nummer der Zelle }). Beide Dateien liegen im Repo,
// das Paket selbst nicht. Zum Neu-Packen das ZIP entpacken und den Ordner angeben. Braucht Playwright (wie die Tests).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');
const HIER = dirname(fileURLToPath(import.meta.url));
const PAKET = process.argv[2] || process.env.FUNKEN_PAKET;
if (!PAKET || !existsSync(PAKET)) { console.error('Ordner des Kachel-Pakets angeben (siehe Kopf der Datei).'); process.exit(1); }
const ZIEL = join(HIER, '..', '..', 'src', 'funken');

// Reihen: [Name, Ordner, Muster (RegExp auf den Dateinamen ohne .png), höchstens] → Name0, Name1, …
const REIHEN = [
  // Böden
  ['gras', 'dungeon/floor/grass', /^grass_[0-2]_new$/, 3], ['blume', 'dungeon/floor/grass', /^grass_flowers_(blue|red|yellow)_[1-3]_new$/, 9],
  ['grasErde', 'dungeon/floor/grass', /^grass0-dirt-mix_[1-3]$/, 3],
  ['erde', 'dungeon/floor', /^dirt_[0-2]_new$/, 3], ['sand', 'dungeon/floor', /^sand_[1-8]$/, 8], ['kalk', 'dungeon/floor', /^limestone_?\d+$/, 8],
  ['grau', 'dungeon/floor', /^rect_gray_[0-3]_new$/, 4], ['kiesel', 'dungeon/floor', /^pebble_brown_[0-8]_new$/, 9], ['hoehle', 'dungeon/floor', /^lair_[0-3]_new$/, 4],
  ['vulkan', 'dungeon/floor', /^volcanic_floor_?\d+$/, 7], ['lava', 'dungeon/floor', /^lava_[0-3]$/, 4], ['marmor', 'dungeon/floor', /^marble_floor_?\d+$/, 6],
  ['gruft', 'dungeon/floor', /^crypt_\d+$/, 6], ['moos', 'dungeon/floor', /^moss_[0-3]$/, 4], ['sumpf', 'dungeon/floor', /^swamp_[0-3]_new$/, 4],
  ['eis', 'dungeon/floor', /^ice_[0-3]_new$/, 4], ['sandstein', 'dungeon/floor', /^sandstone_floor_?\d+$/, 8], ['sandFels', 'dungeon/floor', /^floor_sand_stone_?\d+$/, 8], ['grauErde', 'dungeon/floor', /^grey_dirt_[0-7]_new$/, 8], ['matsch', 'dungeon/floor', /^mud_?\d+$/, 4], ['mosaik', 'dungeon/floor', /^mosaic_?\d+$/, 6], ['weiss', 'dungeon/floor', /^white_marble_?\d+$/, 6],
  // Wände
  ['ziegel', 'dungeon/wall', /^brick_brown_[0-7]$/, 8], ['stein', 'dungeon/wall', /^stone_brick_\d+$/, 8], ['fels', 'dungeon/wall', /^lair_[0-3]_new$/, 4],
  ['vulkanWand', 'dungeon/wall', /^volcanic_wall_[0-6]$/, 7], ['marmorWand', 'dungeon/wall', /^marble_wall_\d+$/, 8], ['gruftWand', 'dungeon/wall', /^catacombs_\d+$/, 8],
  ['ranken', 'dungeon/wall', /^brick_brown-vines_[1-4]$/, 4], ['fackel', 'dungeon/wall/torches', /^torch_[0-4]$/, 5],
  // Natur, Wasser
  ['baum', 'dungeon/trees', /^tree_[12]_(lightred|red|yellow)$/, 6], ['mangrove', 'dungeon/trees', /^mangrove_[1-3]$/, 3],
  ['wasser', 'dungeon/water', /^shallow_water(_2)?$/, 2], ['tief', 'dungeon/water', /^deep_water(_2)?$/, 2],
  // Geschosse und Effekte
  ['pfeil', 'effect', /^arrow_[0-7]$/, 8], ['magie', 'effect', /^magic_dart_[0-5]$/, 6], ['flamme', 'effect', /^flame_[0-2]$/, 3], ['blitz', 'effect', /^zap_[0-3]$/, 4],
  ['frost', 'effect', /^frost_[0-1]$/, 2], ['eiszapfen', 'effect', /^icicle_[0-7]$/, 8], ['steinpfeil', 'effect', /^stone_arrow_[0-7]$/, 8], ['stich', 'effect', /^sting_[0-2]$/, 3],
  ['feuerwolke', 'effect', /^cloud_fire_[0-2]$/, 3], ['kaeltewolke', 'effect', /^cloud_cold_[0-2]$/, 3], ['goldaura', 'effect', /^goldaura_[0-2]$/, 3],
  ['hitzeaura', 'effect', /^heataura_[0-2]$/, 3], ['glitzer', 'effect', /^gold_sparkles_[1-3]$/, 3], ['strahl', 'effect', /^irradiate_[0-3]$/, 4], ['schatten', 'effect', /^umbra_[0-3]$/, 4],
  ['gold', 'item/gold', /^gold_pile_(1|3|5|9|16|25)$/, 6],
];
// Einzelne Kacheln: Name → Pfad (ohne .png)
const EINZELN = {
  // Dinge in der Welt
  tuerZu: 'dungeon/doors/closed_door', tuerAuf: 'dungeon/doors/open_door', treppeAb: 'dungeon/gateways/stone_stairs_down', treppeAuf: 'dungeon/gateways/stone_stairs_up',
  portal: 'dungeon/gateways/portal', portalStern: 'dungeon/gateways/starry_portal', bogen: 'dungeon/gateways/stone_arch', hoehleEin: 'dungeon/gateways/enter_lair',
  gruftEin: 'dungeon/gateways/enter_crypt', vulkanEin: 'dungeon/gateways/enter_gehenna', zurueck: 'dungeon/gateways/return', ausgang: 'dungeon/gateways/exit',
  truheZu: 'dungeon/chest_2_closed', truheAuf: 'dungeon/chest_2_open', kiste: 'dungeon/large_box', felsbrocken: 'dungeon/boulder',
  brunnen: 'dungeon/blue_fountain', brunnen2: 'dungeon/blue_fountain_2', funkelBrunnen: 'dungeon/sparkling_fountain', funkelBrunnen2: 'dungeon/sparkling_fountain_2',
  ladenWaffe: 'dungeon/shops/shop_weapon', ladenTrank: 'dungeon/shops/shop_potions', ladenRuestung: 'dungeon/shops/shop_armor', ladenBuch: 'dungeon/shops/shop_books', ladenAlles: 'dungeon/shops/shop_general',
  altar: 'dungeon/altars/altar_new', statueHeld: 'dungeon/statues/statue_ancient_hero', statueSchwert: 'dungeon/statues/statue_sword', statueEngel: 'dungeon/statues/statue_angel',
  statueDrache: 'dungeon/statues/statue_dragon', saeule: 'dungeon/statues/crumbled_column_1', saeule2: 'dungeon/statues/crumbled_column_3', sockel: 'dungeon/statues/pedestal',
  busch: 'monster/fungi_plants/bush_2', busch2: 'monster/fungi_plants/bush_3', pflanze: 'monster/fungi_plants/plant',
  // Figur: Grundkörper
  koerperM: 'player/base/human_male', koerperF: 'player/base/human_female',
  // Haare
  haarKurzSchwarz: 'player/hair/short_black', haarKurzRot: 'player/hair/short_red', haarKurzGelb: 'player/hair/short_yellow', haarLangSchwarz: 'player/hair/long_black',
  haarLangGelb: 'player/hair/long_yellow', haarLangRot: 'player/hair/long_red', haarZopf: 'player/hair/pigtails_brown', haarBraun: 'player/hair/brown_1', haarFemSchwarz: 'player/hair/fem_black', haarFemRot: 'player/hair/fem_red',
  // Beine, Schuhe, Umhang
  hoseBraun: 'player/legs/pants_brown', hoseGruen: 'player/legs/pants_darkgreen', hoseBlau: 'player/legs/pants_blue', hoseSchwarz: 'player/legs/pants_black', beinPanzer: 'player/legs/leg_armor_0', beinPanzer2: 'player/legs/leg_armor_2',
  schuhBraun: 'player/boots/middle_brown', schuhGrau: 'player/boots/middle_gray', schuhGold: 'player/boots/middle_gold', schuhKurz: 'player/boots/short_brown',
  umhangGruen: 'player/cloak/green', umhangRot: 'player/cloak/red', umhangBlau: 'player/cloak/blue', umhangSchwarz: 'player/cloak/black',
  // Rüstungen an der Figur (Krieger · Jäger · Magier)
  rLeder: 'player/body/leather_armor', rRing: 'player/body/ringmail', rKette: 'player/body/chainmail', rBand: 'player/body/banded', rPlatte: 'player/body/plate', rKristall: 'player/body/crystal_plate',
  rJagd: 'player/body/leather_armor_2', rGruen: 'player/body/leather_green', rNieten: 'player/body/leather_stud', rWald: 'player/body/legolas', rStreuner: 'player/body/aragorn', rSchuppe: 'player/body/dragon_scale_green',
  rRobeBraun: 'player/body/robe_brown', rRobeBlau: 'player/body/robe_blue', rRobeLila: 'player/body/robe_purple', rRobeRot: 'player/body/robe_red_gold', rRobeNacht: 'player/body/robe_of_night', rRobeBunt: 'player/body/robe_rainbow',
  // Kopf
  kHelm: 'player/head/iron_1', kHelm2: 'player/head/helm_plume', kHelmGold: 'player/head/full_gold', kKapuze: 'player/head/hood_green', kFeder: 'player/head/feather_green', kHutBlau: 'player/head/wizard_blue', kHutLila: 'player/head/wizard_purple', kHutRot: 'player/head/wizard_red',
  // Schilde (linke Hand)
  sRund: 'player/hand_left/buckler_round_2', sDrachen: 'player/hand_left/shield_kite_1', sRitter: 'player/hand_left/shield_knight_blue', sGold: 'player/hand_left/lshield_gold',
  // Waffen in der Hand
  hSchwert1: 'player/hand_right/short_sword', hSchwert2: 'player/hand_right/long_sword_slant_new', hSchwert3: 'player/hand_right/scimitar_new', hSchwert4: 'player/hand_right/broadsword',
  hSchwert5: 'player/hand_right/great_sword_slant_new', hSchwert6: 'player/hand_right/katana', hSchwert7: 'player/hand_right/triple_sword_new', hSchwert8: 'player/hand_right/blessed_blade',
  hBogen1: 'player/hand_right/bow', hBogen2: 'player/hand_right/bow_2', hBogen3: 'player/hand_right/bow_3', hBogen4: 'player/hand_right/crossbow', hBogen5: 'player/hand_right/bow_blue', hBogen6: 'player/hand_right/great_bow',
  hBogen7: 'player/hand_right/crossbow_3', hBogen8: 'player/hand_right/legolas',
  hStab1: 'player/hand_right/staff_plain', hStab2: 'player/hand_right/staff_mage', hStab3: 'player/hand_right/staff_fork', hStab4: 'player/hand_right/staff_ruby', hStab5: 'player/hand_right/staff_fancy', hStab6: 'player/hand_right/great_staff',
  hStab7: 'player/hand_right/staff_scepter', hStab8: 'player/hand_right/staff_large',
  // Gegenstände (Bilder im Inventar)
  iSchwert1: 'item/weapon/short_sword_1_new', iSchwert2: 'item/weapon/long_sword_1_new', iSchwert3: 'item/weapon/scimitar_1_new', iSchwert4: 'item/weapon/elven_broadsword',
  iSchwert5: 'item/weapon/greatsword_1_new', iSchwert6: 'item/weapon/katana', iSchwert7: 'item/weapon/triple_sword_new', iSchwert8: 'item/weapon/blessed_blade',
  iBogen1: 'item/weapon/ranged/shortbow_1', iBogen2: 'item/weapon/ranged/bow_1', iBogen3: 'item/weapon/ranged/longbow', iBogen4: 'item/weapon/ranged/crossbow_1', iBogen5: 'item/weapon/ranged/longbow_2', iBogen6: 'item/weapon/ranged/longbow_3',
  iBogen7: 'item/weapon/ranged/arbalest_1', iBogen8: 'item/weapon/ranged/longbow_1',
  iStab1: 'item/staff/staff_0', iStab2: 'item/staff/staff_1', iStab3: 'item/staff/staff_3', iStab4: 'item/staff/staff_5', iStab5: 'item/staff/staff_7', iStab6: 'item/staff/staff_9', iStab7: 'item/staff/staff_4', iStab8: 'item/staff/staff_8',
  iLeder: 'item/armor/torso/leather_armor_1', iRing: 'item/armor/torso/ring_mail_1_new', iKette: 'item/armor/torso/chain_mail_1', iBand: 'item/armor/torso/banded_mail_1', iPlatte: 'item/armor/torso/plate_mail_1', iKristall: 'item/armor/torso/crystal_plate_mail',
  iJagd: 'item/armor/torso/leather_armor_2', iGruen: 'item/armor/torso/elven_leather_armor', iNieten: 'item/armor/torso/studded_leather_armor', iWald: 'item/armor/torso/leather_armor_3', iStreuner: 'item/armor/torso/animal_skin_1_new', iSchuppe: 'item/armor/torso/green_dragon_scales',
  iRobe1: 'item/armor/torso/robe_1_new', iRobe2: 'item/armor/torso/robe_2_new', iRobe3: 'item/armor/torso/robe_3', iRobe4: 'item/armor/torso/robe_art_1', iRobe5: 'item/armor/torso/robe_ego_1', iRobe6: 'item/armor/torso/robe_ego_2',
  trankRot: 'item/potion/ruby_new', trankBlau: 'item/potion/brilliant_blue_new', trankGold: 'item/potion/golden', trankGruen: 'item/potion/emerald',
  funkenstein: 'item/misc/misc_crystal_new', stein: 'item/misc/misc_stone_new', karteBild: 'item/misc/misc_deck_new', karteSelten: 'item/misc/misc_deck_rare_new', karteLegende: 'item/misc/misc_deck_legendary_new',
  rune: 'item/misc/runes/generic', schluessel: 'item/misc/key', apfel: 'item/food/apple', brot: 'item/food/bread_ration_new', kaese: 'item/food/cheese', pizza: 'item/food/pizza_new', honig: 'item/food/honeycomb_new', traube: 'item/food/grape',
  // Symbole für Fähigkeiten
  fWirbel: 'gui/spells/air/tornado', fSchrei: 'gui/spells/enchantment/berserker_rage_new', fSchild: 'gui/skills/shields', fDreifach: 'gui/skills/bows', fSprung: 'gui/spells/translocation/blink', fZielen: 'gui/spells/enchantment/sure_blade_new',
  fFeuerball: 'gui/spells/fire/fireball_new', fFrost: 'gui/spells/ice/freeze_new', fSammeln: 'gui/spells/enchantment/corona', fEile: 'gui/spells/enchantment/haste_new', fKette: 'gui/spells/air/chain_lightning_new', fHieb: 'gui/skills/long_blades',
  // Monster
  ratte: 'monster/animals/rat', ratteGrau: 'monster/animals/grey_rat', ratteGruen: 'monster/animals/green_rat', fledermaus: 'monster/animals/bat', riesenFledermaus: 'monster/animals/giant_bat', feuerFledermaus: 'monster/animals/fire_bat',
  schlange: 'monster/animals/snake', schlangeKlein: 'monster/animals/small_snake', biene: 'monster/animals/killer_bee', wespe: 'monster/animals/red_wasp', frosch: 'monster/animals/giant_frog', kaefer: 'monster/animals/giant_beetle',
  wolf: 'monster/animals/wolf', warg: 'monster/animals/warg', spinne: 'monster/animals/spider', wolfsSpinne: 'monster/animals/wolf_spider_new', skorpion: 'monster/animals/giant_scorpion', baer: 'monster/animals/grizzly_bear',
  hund: 'monster/animals/hound', hoellenhund: 'monster/animals/hell_hound_new', gluehwurm: 'monster/animals/giant_firefly', krabbe: 'monster/animals/fire_crab', lavaWurm: 'monster/animals/lava_worm', motte: 'monster/animals/ghost_moth_new',
  schleim: 'monster/amorphous/jelly', schleimBlau: 'monster/amorphous/azure_jelly_new', schleimGruen: 'monster/amorphous/acid_blob', schlick: 'monster/amorphous/ooze_new',
  pilz: 'monster/fungi_plants/wandering_mushroom_new', dornen: 'monster/fungi_plants/thorn_hunter', baumgeist: 'monster/fungi_plants/treant', giftpflanze: 'monster/fungi_plants/oklob_plant',
  kobold: 'monster/kobold_new', koboldGross: 'monster/big_kobold_new', goblin: 'monster/goblin_new', hobgoblin: 'monster/hobgoblin_new', gnoll: 'monster/gnoll_new', gnollSchamane: 'monster/gnoll_shaman',
  ork: 'monster/orc_new', orkKrieger: 'monster/orc_warrior_new', orkZauberer: 'monster/orc_wizard_new', orkRitter: 'monster/orc_knight_new', orkFuerst: 'monster/orc_warlord', oger: 'monster/ogre_new', troll: 'monster/troll', zyklop: 'monster/cyclops_new',
  minotaurus: 'monster/minotaur', greif: 'monster/griffon', harpyie: 'monster/harpy',
  skelett: 'monster/undead/skeletons/skeleton_humanoid_small_new', skelettKrieger: 'monster/undead/skeletal_warrior_new', geist: 'monster/undead/ghost_new', phantom: 'monster/undead/phantom_new', schemen: 'monster/undead/shadow_new', nachtmahr: 'monster/undead/shadow_wraith',
  schaedel: 'monster/undead/flying_skull', mumie: 'monster/undead/mummy', gespenst: 'monster/undead/wraith', eisGespenst: 'monster/undead/freezing_wraith', lich: 'monster/undead/lich', uralterLich: 'monster/undead/ancient_lich_new', knochenDrache: 'monster/undead/bone_dragon_new',
  kobaltAuge: 'monster/eyes/giant_eyeball', goldAuge: 'monster/eyes/golden_eye_new', leuchtAuge: 'monster/eyes/shining_eye_new',
  feuerGeist: 'monster/nonliving/fire_elemental_new', wasserGeist: 'monster/nonliving/water_elemental_new', erdGeist: 'monster/nonliving/earth_elemental', luftGeist: 'monster/nonliving/air_elemental_new', feuerWirbel: 'monster/nonliving/fire_vortex_1',
  steinGolem: 'monster/nonliving/stone_golem', kristallGolem: 'monster/nonliving/crystal_golem', eisenGolem: 'monster/nonliving/iron_golem', wasserspeier: 'monster/nonliving/gargoyle', kugelblitz: 'monster/nonliving/ball_lightning',
  kobold3: 'monster/demons/imp', teufelchen: 'monster/demons/red_devil_new', eisTeufel: 'monster/demons/ice_devil', schattenKobold: 'monster/demons/shadow_imp_new', feuerDaemon: 'monster/demons/efreet', balrog: 'monster/demons/balrug_new', hoellenWaechter: 'monster/demons/hell_sentinel',
  drache: 'monster/dragons/dragon', eisDrache: 'monster/dragons/ice_dragon_new', dampfDrache: 'monster/dragons/steam_dragon', sumpfDrache: 'monster/dragons/swamp_dragon_new', flugechse: 'monster/dragons/wyvern_new', goldDrache: 'monster/dragons/golden_dragon',
  feuerRiese: 'monster/fire_giant_new', frostRiese: 'monster/frost_giant_new', steinRiese: 'monster/stone_giant_new',
  // Leute in der Stadt
  // Akademie (Auftrag-Änderung 5.12.2026): Übungspuppen, Meister, Tor, Neuling-Ausstattung
  puppe: 'monster/statues/training_dummy_new', puppeAlt: 'monster/statues/training_dummy_old', statueBogen: 'dungeon/statues/statue_archer',
  nMeisterinKlinge: 'monster/deep_elf_blademaster', nMeisterBogen: 'monster/deep_elf_master_archer', nMeisterinZauber: 'monster/enchantress_human',
  torL: 'dungeon/doors/gate_open_left', torM: 'dungeon/doors/gate_open_middle', torR: 'dungeon/doors/gate_open_right',
  brunnenTrocken: 'dungeon/dry_fountain',
  hNeuling: 'player/hand_right/short_sword_2', iNeuling: 'item/weapon/dagger_new', rNeuling: 'player/body/shirt_white_1',
  nSchmied: 'monster/dwarf_new', nHaendler: 'monster/human_new', nWeise: 'monster/wizard', nKoch: 'monster/halfling_new', nWache: 'monster/vault/vault_guard_new', nElf: 'monster/elf_new', nGnom: 'monster/gnome', nHund: 'monster/animals/jackal_new', nSchaf: 'monster/animals/sheep',
  // Etappe A (5.12.2026): neue Ausrüstungsplätze, Materialien, Monster der Region 2, Wahrzeichen
  iRing1: 'item/ring/wooden', iRing2: 'item/ring/copper', iRing3: 'item/ring/silver', iRing4: 'item/ring/gold', iRing5: 'item/ring/diamond',
  iAmulett1: 'item/amulet/stone_1_green', iAmulett2: 'item/amulet/cameo_blue', iAmulett3: 'item/amulet/celtic_yellow', iAmulett4: 'item/amulet/crystal_white', iAmulett5: 'item/amulet/face_1_gold',
  iUmhang1: 'item/armor/back/cloak_1_leather', iUmhang2: 'item/armor/back/cloak_2', iUmhang3: 'item/armor/back/cloak_3', iUmhang4: 'item/armor/back/cloak_4',
  iSchuhe1: 'item/armor/feet/low_boots', iSchuhe2: 'item/armor/feet/boots_1_brown_new', iSchuhe3: 'item/armor/feet/boots_3_stripe_new', iSchuhe4: 'item/armor/feet/boots_4_green', iSchuhe5: 'item/armor/feet/boots_iron_2',
  iHelm1: 'item/armor/headgear/cap_1', iHelm2: 'item/armor/headgear/helmet_1', iHelm3: 'item/armor/headgear/plumed_helmet', iHelm4: 'item/armor/headgear/helmet_3_new', iHelm5: 'item/armor/headgear/helmet_art_1',
  iKapuze1: 'item/armor/headgear/cap_2', iKapuze2: 'item/armor/headgear/elven_leather_helm', iKapuze3: 'item/armor/headgear/hat_1', iKapuze4: 'item/armor/headgear/hat_3',
  iHut1: 'item/armor/headgear/hat_2', iHut2: 'item/armor/headgear/wizard_hat_1', iHut3: 'item/armor/headgear/wizard_hat_2', iHut4: 'item/armor/headgear/cornuthaum',
  iSchild1: 'item/armor/shields/buckler_1_new', iSchild2: 'item/armor/shields/shield_1', iSchild3: 'item/armor/shields/shield_3_round', iSchild4: 'item/armor/shields/shield_2_kite', iSchild5: 'item/armor/shields/large_shield_1_new', iSchild6: 'item/armor/shields/large_shield_3_new',
  iBuch1: 'item/book/dark_brown_new', iBuch2: 'item/book/cyan_new', iBuch3: 'item/book/dark_blue_new', iBuch4: 'item/book/book_indigo', iBuch5: 'item/book/book_orange', iBuch6: 'item/book/dark_green_new',
  iKoecher1: 'item/weapon/ranged/orcish_arrow', iKoecher2: 'item/weapon/ranged/elven_arrow', iKoecher3: 'item/weapon/ranged/silver_arrow', iKoecher4: 'item/weapon/ranged/needle-c',
  mErz: 'item/misc/misc_stone_new', mSeide: 'item/weapon/ranged/throwing_net', mSporen: 'monster/fungi_plants/giant_spore', mEssenz: 'item/misc/misc_orb', mKristall: 'item/misc/misc_crystal_new', mFell: 'item/armor/torso/animal_skin_1_new', mMond: 'item/misc/misc_phial',
  spinneSprung: 'monster/animals/jumping_spider_new', spinneNetz: 'monster/animals/orb_spider', spinneRot: 'monster/animals/redback_new', tarantel: 'monster/animals/tarantella_new', spinneFall: 'monster/animals/trapdoor_spider_new', milbe: 'monster/animals/giant_mite',
  keiler: 'monster/animals/hog_new', schwarzbaer: 'monster/animals/black_bear_new', dryade: 'monster/dryad', schirmling: 'monster/fungi_plants/deathcap', sporling: 'monster/fungi_plants/giant_spore', ranke: 'monster/fungi_plants/vine_stalker', holzGolem: 'monster/nonliving/wood_golem',
  pedestal: 'dungeon/statues/pedestal', statueAlt: 'dungeon/statues/statue_ancient_hero', saeuleKaputt: 'dungeon/statues/crumbled_column_2',

};

// Abgeleitete Kacheln: grüne Bäume aus den Herbstbäumen (Blätter umgefärbt, Stamm bleibt). [Name, Quelle, Art]
const ABGELEITET = [];
for (let i = 0; i < 6; i++) ABGELEITET.push(['baumGruen' + i, 'baum' + i, 'gruen']);
for (let i = 0; i < 3; i++) ABGELEITET.push(['baumDunkel' + i, 'baum' + (i * 2), 'dunkel']);

// Dateien einsammeln
const liste = [], fehlt = [];
const dateien = (ordner) => { try { return readdirSync(join(PAKET, ordner)).filter((n) => n.endsWith('.png')).map((n) => n.slice(0, -4)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })); } catch (e) { return []; } };
for (const [name, ordner, muster, max] of REIHEN) {
  const treffer = dateien(ordner).filter((n) => muster.test(n)).slice(0, max);
  if (!treffer.length) fehlt.push(name + ' (' + ordner + ' ' + muster + ')');
  treffer.forEach((n, i) => liste.push([name + i, join(PAKET, ordner, n + '.png')]));
}
for (const [name, pfad] of Object.entries(EINZELN)) {
  const p = join(PAKET, pfad + '.png');
  if (existsSync(p)) liste.push([name, p]); else fehlt.push(name + ' (' + pfad + ')');
}
if (fehlt.length) { console.error('Nicht gefunden:\n  ' + fehlt.join('\n  ')); if (!process.env.TROTZDEM) process.exit(1); }

// Im Browser zusammensetzen (Bilder als data-URL, damit die Leinwand lesbar bleibt)
const quelle = Object.fromEntries(liste.map(([n], i) => [n, i]));
const abgeleitet = ABGELEITET.filter(([, q]) => quelle[q] != null).map(([n, q, art]) => [n, quelle[q], art]);
const SPALTEN = 32, K = 32, zeilen = Math.ceil((liste.length + abgeleitet.length) / SPALTEN);
const b = await chromium.launch(); const s = await b.newPage();
const daten = await s.evaluate(async ({ bilder, SPALTEN, K, zeilen, abgeleitet }) => {
  const c = document.createElement('canvas'); c.width = SPALTEN * K; c.height = zeilen * K; const x = c.getContext('2d');
  const gross = [];
  for (let i = 0; i < bilder.length; i++) {
    const im = new Image(); im.src = bilder[i]; await im.decode();
    if (im.width !== K || im.height !== K) gross.push(i + ':' + im.width + 'x' + im.height);
    x.drawImage(im, 0, 0, Math.min(K, im.width), Math.min(K, im.height), (i % SPALTEN) * K, Math.floor(i / SPALTEN) * K, Math.min(K, im.width), Math.min(K, im.height));
  }
  abgeleitet.forEach(([, q, art], j) => {
    const i = bilder.length + j, d = x.getImageData((q % SPALTEN) * K, Math.floor(q / SPALTEN) * K, K, K), p = d.data;
    for (let o = 0; o < p.length; o += 4) {
      const r = p[o], g = p[o + 1], b = p[o + 2], hi = Math.max(r, g), lo = Math.min(r, g);
      if (p[o + 3] && hi > 110 && b < hi * 0.6) {   // Blatt (gelb/rot) → grün
        const f = art === 'dunkel' ? 0.62 : 0.82;
        p[o] = Math.round(lo * 0.38 * f + 10); p[o + 1] = Math.round(hi * 0.86 * f + 12); p[o + 2] = Math.round(b * 0.5 * f + lo * 0.12);
      }
    }
    x.putImageData(d, (i % SPALTEN) * K, Math.floor(i / SPALTEN) * K);
  });
  return { png: c.toDataURL('image/png'), gross };
}, { bilder: liste.map(([, p]) => 'data:image/png;base64,' + readFileSync(p).toString('base64')), SPALTEN, K, zeilen, abgeleitet });
await b.close();
writeFileSync(join(ZIEL, 'atlas.png'), Buffer.from(daten.png.split(',')[1], 'base64'));
writeFileSync(join(ZIEL, 'atlas.json'), JSON.stringify({ spalten: SPALTEN, k: K, bild: Object.fromEntries(liste.map(([n], i) => [n, i]).concat(abgeleitet.map(([n], j) => [n, liste.length + j]))) }));
console.log('atlas.png', liste.length, 'Kacheln,', SPALTEN * K + '×' + zeilen * K, 'px' + (daten.gross.length ? ' · andere Größe: ' + daten.gross.map((g) => liste[+g.split(':')[0]][0] + ' ' + g.split(':')[1]).join(', ') : ''));
