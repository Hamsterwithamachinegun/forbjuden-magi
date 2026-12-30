import type { Card, ChoiceScenario, EncounterEnv, EnemyMove, EnemyTemplate, HeroId, ShopItem, ZoneId } from '../types';

/**
 * Flip to true once Nano Banana generates the 8 dedicated Zone 3 images:
 * hero_stage3, enemy_soldier, enemy_priest, enemy_royal_guard, boss_shadow_team,
 * bg_zone3_tile, env_outpost_courtyard, env_shadow_gate.
 */
export const ZONE3_ART_READY = true;
/** All 4 top-down RPG battle map underlays painted (public/art/map_underlay_zone1..4.webp) */
export const MAP_UNDERLAY_ART_READY = true;
/** All 7 boss victory comics painted (z1..z4 + sylvana, rootking, aurelion) */
export const VICTORY_COMICS_ART_READY = true;
/** Flip to true once Nano Banana paints public/art/hero_berserker_stage0..4.webp */
export const BERSERKER_ART_READY = true;
/** Flip to true once Nano Banana paints public/art/hero_necro_stage0..4.webp + minion_plague_skeleton.webp */
export const NECRO_ART_READY = true;
/** Flip to true once Nano Banana paints Elves & Boss B sprites */
export const ELVES_BOSSES_ART_READY = true;

export const ART_FILES = {
  hero0: 'art/hero_stage0.webp',
  hero1: 'art/hero_stage1.webp',
  hero2: 'art/hero_stage2.webp',
  hero3: ZONE3_ART_READY ? 'art/hero_stage3.webp' : 'art/hero_stage2.webp',
  hero4: 'art/hero_stage4.webp',
  berserker0: 'art/hero_berserker_stage0.webp',
  berserker1: 'art/hero_berserker_stage1.webp',
  berserker2: 'art/hero_berserker_stage2.webp',
  berserker3: 'art/hero_berserker_stage3.webp',
  berserker4: 'art/hero_berserker_stage4.webp',
  necro0: 'art/hero_necro_stage0.webp',
  necro1: 'art/hero_necro_stage1.webp',
  necro2: 'art/hero_necro_stage2.webp',
  necro3: 'art/hero_necro_stage3.webp',
  necro4: 'art/hero_necro_stage4.webp',
  minion_skeleton: 'art/minion_plague_skeleton.webp',
  boar: 'art/enemy_boar.webp',
  armored_boar: 'art/enemy_armored_boar.webp',
  guard: 'art/enemy_light_guard.webp',
  giant_boar: 'art/boss_giant_boar.webp',
  slime: 'art/enemy_slime.webp',
  toxic_slime: 'art/enemy_toxic_slime.webp',
  giant_slime: 'art/boss_giant_slime.webp',
  soldier: ZONE3_ART_READY ? 'art/enemy_soldier.webp' : 'art/enemy_light_guard.webp',
  priest: ZONE3_ART_READY ? 'art/enemy_priest.webp' : 'art/enemy_light_guard.webp',
  royal_guard: ZONE3_ART_READY ? 'art/enemy_royal_guard.webp' : 'art/enemy_light_guard.webp',
  shadow_team: ZONE3_ART_READY ? 'art/boss_shadow_team.webp' : 'art/enemy_light_guard.webp',
  templar: 'art/enemy_templar.webp',
  sun_seraph: 'art/enemy_sun_seraph.webp',
  inquisitor: 'art/enemy_inquisitor.webp',
  light_god: 'art/boss_light_god.webp',
  light_god_form2: 'art/boss_light_god_form2.webp',
  elf_archer: 'art/enemy_elf_archer.webp',
  elf_bladedancer: 'art/enemy_elf_bladedancer.webp',
  elf_druid: 'art/enemy_elf_druid.webp',
  boss_sylvana: 'art/boss_sylvana.webp',
  boss_root_king: 'art/boss_root_king.webp',
  boss_aurelion: 'art/boss_aurelion.webp',
  camp: 'art/tile_camp.webp',
  trap: 'art/tile_trap.webp',
  chest: 'art/tile_chest.webp',
  shop: 'art/tile_shop.webp',
  runestone: 'art/ui_runestone.webp',
  bg_zone1: 'art/bg_zone1_tile.webp',
  bg_zone2: 'art/bg_zone2_tile.webp',
  bg_zone3: ZONE3_ART_READY ? 'art/bg_zone3_tile.webp' : 'art/bg_zone1_tile.webp',
  bg_zone4: 'art/bg_zone4_tile.webp',
  card_bolt: 'art/card_bolt.webp',
  card_fire: 'art/card_fire.webp',
  card_storm: 'art/card_storm.webp',
  card_shield: 'art/card_shield.webp',
  card_cloak: 'art/card_cloak.webp',
  card_mirror: 'art/card_mirror.webp',
  card_potion: 'art/card_potion.webp',
  ui_card_back: 'art/ui_card_back.webp',
  ui_heart: 'art/ui_heart.webp',
  ui_gold: 'art/ui_gold.webp',
  ui_sword: 'art/ui_sword.webp',
  ui_shield: 'art/ui_shield.webp',
  ui_trophy: 'art/ui_trophy.webp',
  ui_lock: 'art/ui_lock.webp',
  ui_cleared: 'art/ui_cleared.webp',
  ui_poison: 'art/ui_poison.webp',
  ui_gear: 'art/ui_gear.webp'
} as const;

export type ArtKey = keyof typeof ART_FILES;

export function cardArtKey(cardOrShopId: string): ArtKey | null {
  switch (cardOrShopId) {
    case 'spark':
    case 'lightning_rune':
    case 'rune_crusher':
    case 'iron_jab':
    case 'one_two_combo':
    case 'brass_knuckle_fury':
    case 'rattle_command':
      return 'card_bolt';
    case 'shadow_bolt':
    case 'forbidden_fire':
    case 'slime_burn':
    case 'demon_flame':
    case 'shop_blade':
    case 'savage_slam':
    case 'beast_claw_rend':
    case 'rot_explosion':
    case 'plague_catapult':
      return 'card_fire';
    case 'rune_storm':
    case 'blood_moon_bolt':
    case 'shadow_apocalypse':
    case 'darkness_doom':
    case 'khorne_cataclysm':
    case 'grave_lord_army':
      return 'card_storm';
    case 'rune_shield':
    case 'crimson_shield':
    case 'iron_skin':
    case 'bone_wall':
      return 'card_shield';
    case 'shadow_cloak':
    case 'shadow_wings':
    case 'raise_plague_skeleton':
    case 'double_grave':
      return 'card_cloak';
    case 'mirror_shield':
    case 'dark_fortress':
    case 'spiked_guard':
    case 'half_beast_counter':
      return 'card_mirror';
    case 'rune_mend':
    case 'super_brew':
    case 'forbidden_elixir':
    case 'void_elixir':
    case 'shop_potion':
    case 'battle_roar':
    case 'plague_mist':
    case 'soul_harvest':
    case 'moss_harvest':
      return 'card_potion';
    case 'shop_amulet':
      return 'runestone';
    case 'shop_forge':
      return 'ui_sword';
    default:
      return null;
  }
}

export const READY_OPTIONAL_ART = {
  bgTile: true,
  envBackdrops: true,
  shopIcon: true,
  runestoneIcon: true
};

export interface ZoneMeta {
  id: ZoneId;
  shortLabel: string;
  name: string;
  fullName: string;
  subtitle: string;
  bgArt: ArtKey;
  bossArt: ArtKey;
  bossName: string;
  bossEnvId: string;
  targetStage: number;
}

export const ZONE_META: Record<ZoneId, ZoneMeta> = {
  1: {
    id: 1,
    shortLabel: 'Zon 1',
    name: 'Utmarken',
    fullName: 'Zon 1: Utmarken',
    subtitle: 'Mörk ekskog, dimmiga broar och okända väktare bakom träden',
    bgArt: 'bg_zone1',
    bossArt: 'giant_boar',
    bossName: 'Giant Boar',
    bossEnvId: 'boar_ravine',
    targetStage: 1
  },
  2: {
    id: 2,
    shortLabel: 'Zon 2',
    name: 'Träsket',
    fullName: 'Zon 2: Träsket',
    subtitle: 'Bubblande myrar, mörka grottor och uråldriga rötter',
    bgArt: 'bg_zone2',
    bossArt: 'giant_slime',
    bossName: 'Giant Slime Blob',
    bossEnvId: 'slime_cavern',
    targetStage: 2
  },
  3: {
    id: 3,
    shortLabel: 'Zon 3',
    name: 'Utposten',
    fullName: 'Zon 3: Utposten',
    subtitle: 'Höga stenmurar, vakttorn och stränga järnportar',
    bgArt: 'bg_zone3',
    bossArt: 'shadow_team',
    bossName: 'Shadow Control Team',
    bossEnvId: 'shadow_gate',
    targetStage: 3
  },
  4: {
    id: 4,
    shortLabel: 'Zon 4',
    name: 'Templet',
    fullName: 'Zon 4: Ljusets Tempel',
    subtitle: 'Gyllene pelarsalar, bländande sken och spelets sista prövning',
    bgArt: 'bg_zone4',
    bossArt: 'light_god',
    bossName: 'Ljusguden',
    bossEnvId: 'light_temple',
    targetStage: 4
  }
};

export function getZoneMeta(zone: ZoneId): ZoneMeta {
  return ZONE_META[zone] ?? ZONE_META[1];
}

export const ZONE1_ENVIRONMENTS: readonly EncounterEnv[] = [
  {
    id: 'oak_forest',
    name: 'Mörk ekskog',
    icon: '🌲',
    artFile: 'art/env_oak_forest.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 20%, rgba(34, 65, 52, 0.55) 0%, rgba(17, 22, 29, 0.94) 78%)'
  },
  {
    id: 'misty_bridge',
    name: 'Dimmig träbro',
    icon: '🌉',
    artFile: 'art/env_misty_bridge.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 25%, rgba(39, 64, 88, 0.55) 0%, rgba(17, 22, 29, 0.94) 78%)'
  },
  {
    id: 'rune_glade',
    name: 'Uråldrig runglänta',
    icon: '🪨',
    artFile: 'art/env_rune_glade.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 22%, rgba(110, 28, 38, 0.45) 0%, rgba(17, 22, 29, 0.94) 78%)'
  },
  {
    id: 'boar_ravine',
    name: 'Vildsvinsravin',
    icon: '⛰️',
    artFile: 'art/env_boar_ravine.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 22%, rgba(88, 52, 34, 0.52) 0%, rgba(17, 22, 29, 0.94) 78%)'
  }
];

export const ZONE2_ENVIRONMENTS: readonly EncounterEnv[] = [
  {
    id: 'toxic_swamp',
    name: 'Giftträsket',
    icon: '🌿',
    artFile: 'art/env_toxic_swamp.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 22%, rgba(28, 92, 62, 0.55) 0%, rgba(17, 22, 29, 0.94) 78%)'
  },
  {
    id: 'slime_cavern',
    name: 'Slemgrottan',
    icon: '🕳️',
    artFile: 'art/env_slime_cavern.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 22%, rgba(36, 110, 56, 0.52) 0%, rgba(17, 22, 29, 0.94) 78%)'
  },
  ZONE1_ENVIRONMENTS[1], // Dimmig träbro
  ZONE1_ENVIRONMENTS[2]  // Uråldrig runglänta
];

export const ZONE3_ENVIRONMENTS: readonly EncounterEnv[] = [
  {
    id: 'outpost_courtyard',
    name: 'Utpostens borggård',
    icon: '🏰',
    artFile: ZONE3_ART_READY ? 'art/env_outpost_courtyard.webp' : 'art/env_rune_glade.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 22%, rgba(140, 102, 42, 0.48) 0%, rgba(20, 17, 15, 0.94) 78%)'
  },
  {
    id: 'shadow_gate',
    name: 'Skuggkontrollens port',
    icon: '🛡️',
    artFile: ZONE3_ART_READY ? 'art/env_shadow_gate.webp' : 'art/env_boar_ravine.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 22%, rgba(145, 38, 42, 0.52) 0%, rgba(20, 17, 15, 0.94) 78%)'
  },
  ZONE1_ENVIRONMENTS[1], // Dimmig träbro
  ZONE1_ENVIRONMENTS[2]  // Uråldrig runglänta
];

export const ZONE4_ENVIRONMENTS: readonly EncounterEnv[] = [
  {
    id: 'light_temple',
    name: 'Ljusets Tempel',
    icon: '🏛️',
    artFile: 'art/env_light_temple.webp',
    fallbackGradient: 'radial-gradient(circle at 50% 20%, rgba(217, 170, 56, 0.52) 0%, rgba(20, 17, 15, 0.94) 78%)'
  },
  ZONE3_ENVIRONMENTS[0], // Utpostens borggård
  ZONE3_ENVIRONMENTS[1], // Skuggkontrollens port
  ZONE1_ENVIRONMENTS[2]  // Uråldrig runglänta
];

const ALL_ENVIRONMENTS: readonly EncounterEnv[] = [
  ...ZONE1_ENVIRONMENTS,
  ZONE2_ENVIRONMENTS[0],
  ZONE2_ENVIRONMENTS[1],
  ZONE3_ENVIRONMENTS[0],
  ZONE3_ENVIRONMENTS[1],
  ZONE4_ENVIRONMENTS[0]
];

export function getZoneEnvironments(zone: ZoneId): readonly EncounterEnv[] {
  if (zone === 4) return ZONE4_ENVIRONMENTS;
  if (zone === 3) return ZONE3_ENVIRONMENTS;
  if (zone === 2) return ZONE2_ENVIRONMENTS;
  return ZONE1_ENVIRONMENTS;
}

export function getEnvById(id?: string): EncounterEnv {
  return ALL_ENVIRONMENTS.find(e => e.id === id) ?? ZONE1_ENVIRONMENTS[0];
}

export function assetUrl(relPath: string): string {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
  return `${base}${relPath}`;
}

export function artUrl(key: ArtKey): string {
  return assetUrl(ART_FILES[key]);
}

export function cardElement(card: Pick<Card, 'id' | 'element'>): 'fire' | 'bolt' | 'shadow' | undefined {
  if (card.element) return card.element;
  if (
    card.id === 'spark' ||
    card.id === 'lightning_rune' ||
    card.id === 'rune_storm' ||
    card.id === 'blood_moon_bolt' ||
    card.id === 'rune_crusher' ||
    card.id === 'darkness_doom' ||
    card.id === 'iron_jab' ||
    card.id === 'brass_knuckle_fury' ||
    card.id === 'khorne_cataclysm'
  ) {
    return 'bolt';
  }
  if (
    card.id === 'shadow_bolt' ||
    card.id === 'forbidden_fire' ||
    card.id === 'slime_burn' ||
    card.id === 'shadow_apocalypse' ||
    card.id === 'demon_flame' ||
    card.id === 'savage_slam' ||
    card.id === 'beast_claw_rend'
  ) {
    return 'fire';
  }
  if (card.id === 'shadow_cloak' || card.id === 'shadow_wings') {
    return 'shadow';
  }
  return undefined;
}

export const STARTER_DECK: readonly Card[] = [
  { id: 'spark', name: 'Röd Gnista', type: 'attack', element: 'bolt', dmg: 4, shield: 0, heal: 0, diff: 'easy', subject: 'matte', desc: '4 skada • Blixt (slår genom sköld)', icon: '⚡' },
  { id: 'shadow_bolt', name: 'Skuggskott', type: 'attack', element: 'fire', dmg: 5, shield: 0, heal: 0, diff: 'normal', subject: 'matte', desc: '5 skada • Eld (extra mot slem & präster)', icon: '🔥' },
  { id: 'forbidden_fire', name: 'Förbjuden Eld', type: 'attack', element: 'fire', dmg: 7, shield: 0, heal: 0, diff: 'hard', subject: 'matte', desc: '7 skada • Stark eldattack', icon: '☄️' },
  { id: 'rune_shield', name: 'Runsköld', type: 'shield', dmg: 0, shield: 5, heal: 0, diff: 'easy', subject: 'matte', desc: '+5 Sköld mot fiendens kort', icon: '🛡️' },
  { id: 'shadow_cloak', name: 'Skuggmantel', type: 'shield', element: 'shadow', dmg: 2, shield: 4, heal: 0, diff: 'normal', subject: 'svenska', desc: '+4 Sköld & 2 skada', icon: '🧥' },
  { id: 'rune_mend', name: 'Lila Brygd', type: 'special', dmg: 2, shield: 0, heal: 5, diff: 'normal', subject: 'svenska', desc: '+5 HP, 2 skada & botar gift', icon: '💜' }
];

export const UPGRADE_CARD: Card = {
  id: 'rune_storm',
  name: 'Röd Runstorm',
  type: 'attack',
  element: 'bolt',
  dmg: 8,
  shield: 2,
  heal: 0,
  diff: 'normal',
  subject: 'matte',
  desc: '8 skada (genom sköld) & +2 Sköld!',
  icon: '🌪️'
};

export const UPGRADE_CARD_STAGE2: Card = {
  id: 'blood_moon_bolt',
  name: 'Blodmåne-blixt',
  type: 'attack',
  element: 'bolt',
  dmg: 10,
  shield: 3,
  heal: 0,
  diff: 'normal',
  subject: 'matte',
  desc: '10 skada (genom sköld) & +3 Sköld!',
  icon: '🩸'
};

export const UPGRADE_CARD_STAGE3: Card = {
  id: 'shadow_apocalypse',
  name: 'Skugg-apokalyps',
  type: 'attack',
  element: 'fire',
  dmg: 12,
  shield: 4,
  heal: 0,
  diff: 'normal',
  subject: 'matte',
  desc: '12 eldskada & +4 Sköld!',
  icon: '☄️'
};

export const UPGRADE_CARD_STAGE4: Card = {
  id: 'darkness_doom',
  name: 'Mörkrets Dom',
  type: 'attack',
  element: 'bolt',
  dmg: 15,
  shield: 5,
  heal: 0,
  diff: 'normal',
  subject: 'matte',
  desc: '15 blixtskada (genom sköld) & +5 Sköld!',
  icon: '☄️'
};

export const BERSERKER_STARTER_DECK: readonly Card[] = [
  { id: 'iron_jab', name: 'Järnslag', type: 'attack', element: 'bolt', dmg: 5, shield: 0, heal: 0, diff: 'easy', subject: 'matte', desc: '5 skada • Krossar fiendens sköld', icon: '👊' },
  { id: 'one_two_combo', name: '1-2-Kombo!', type: 'attack', dmg: 4, shield: 0, heal: 0, hits: 2, diff: 'easy', subject: 'matte', desc: '2 snabba lätta frågor! 4 + 4 skada (Vänster + Höger!)', icon: '💥' },
  { id: 'savage_slam', name: 'Bestkross', type: 'attack', element: 'fire', dmg: 8, shield: 0, heal: 0, diff: 'hard', subject: 'matte', desc: '8 eldig skada • Tung smäll!', icon: '🔥' },
  { id: 'iron_skin', name: 'Järnhud', type: 'shield', dmg: 0, shield: 3, heal: 0, counter: 4, diff: 'easy', subject: 'matte', desc: '+3 Sköld & 4 Mot-smäll när fienden anfaller!', icon: '🛡️' },
  { id: 'spiked_guard', name: 'Tagg-kontring', type: 'shield', dmg: 0, shield: 2, heal: 0, counter: 5, diff: 'normal', subject: 'svenska', desc: '+2 Sköld & 5 Mot-smäll när fienden anfaller!', icon: '⚔️' },
  { id: 'battle_roar', name: 'Stridsvrål', type: 'special', dmg: 3, shield: 0, heal: 4, rageBonus: 1, diff: 'normal', subject: 'svenska', desc: '3 skada, +4 HP, botar gift & +1 extra Vrede!', icon: '💢' }
];

export const BERSERKER_UPGRADE_STAGE1: Card = {
  id: 'brass_knuckle_fury',
  name: 'Mässings-kombo',
  type: 'attack',
  element: 'bolt',
  dmg: 5,
  shield: 0,
  heal: 0,
  hits: 2,
  diff: 'easy',
  subject: 'matte',
  desc: '2 snabba slag! 5 + 5 skada genom sköld!',
  icon: '💥'
};

export const BERSERKER_UPGRADE_STAGE2: Card = {
  id: 'beast_claw_rend',
  name: 'Besthandens Riv',
  type: 'attack',
  element: 'fire',
  dmg: 11,
  shield: 0,
  heal: 3,
  diff: 'normal',
  subject: 'matte',
  desc: '11 eldskada & +3 HP med din muterade besthand!',
  icon: '🔥'
};

export const BERSERKER_UPGRADE_STAGE3: Card = {
  id: 'half_beast_counter',
  name: 'Kaos-kontring',
  type: 'shield',
  dmg: 6,
  shield: 4,
  heal: 0,
  counter: 8,
  diff: 'normal',
  subject: 'svenska',
  desc: '6 skada, +4 Sköld & 8 Mot-smäll när fienden anfaller!',
  icon: '⚔️'
};

export const BERSERKER_UPGRADE_STAGE4: Card = {
  id: 'khorne_cataclysm',
  name: 'Bestfurstens Dom',
  type: 'attack',
  element: 'bolt',
  dmg: 9,
  shield: 0,
  heal: 0,
  hits: 2,
  diff: 'normal',
  subject: 'matte',
  desc: '2 jätteslag! 9 + 9 skada rakt genom sköld!',
  icon: '☄️'
};

export const NECRO_STARTER_DECK: readonly Card[] = [
  { id: 'raise_plague_skeleton', name: 'Res Pestskelett', type: 'special', dmg: 3, shield: 0, heal: 0, summonSkeletons: 1, diff: 'easy', subject: 'matte', desc: 'Kallar fram +1 Pestskelett (max 3) & gör 3 skada!', icon: '🦴' },
  { id: 'plague_mist', name: 'Pestdimma', type: 'attack', dmg: 4, shield: 0, heal: 0, rot: 2, diff: 'easy', subject: 'matte', desc: '4 skada & +2 Röta som fräter på fienden varje tur!', icon: '☣️' },
  { id: 'rot_explosion', name: 'Röt-explosion', type: 'attack', element: 'fire', dmg: 4, shield: 0, heal: 0, rotBurstMult: 2, diff: 'hard', subject: 'matte', desc: '4 skada + DUBBEL extraskada för varje Röta på fienden!', icon: '💥' },
  { id: 'bone_wall', name: 'Benmur', type: 'shield', dmg: 0, shield: 4, heal: 0, summonSkeletons: 1, diff: 'easy', subject: 'matte', desc: '+4 Sköld & +1 Pestskelett (eller +2 extra Sköld om full trupp)', icon: '🛡️' },
  { id: 'rattle_command', name: 'Skrammel-order', type: 'attack', element: 'bolt', dmg: 3, shield: 0, heal: 0, triggerSkeletons: true, diff: 'normal', subject: 'svenska', desc: '3 skada & alla dina Pestskelett slår en extra gång direkt!', icon: '⚔️' },
  { id: 'soul_harvest', name: 'Själ-skörd', type: 'special', dmg: 2, shield: 0, heal: 4, rot: 2, diff: 'normal', subject: 'svenska', desc: '+4 HP, botar gift, 2 skada & +2 Röta på fienden!', icon: '💚' }
];

export const NECRO_UPGRADE_STAGE1: Card = {
  id: 'double_grave',
  name: 'Dubbel-grav',
  type: 'special',
  dmg: 0,
  shield: 3,
  heal: 0,
  summonSkeletons: 2,
  diff: 'easy',
  subject: 'matte',
  desc: 'Kallar fram +2 Pestskelett direkt & +3 Sköld!',
  icon: '🦴'
};

export const NECRO_UPGRADE_STAGE2: Card = {
  id: 'moss_harvest',
  name: 'Moss-skörd',
  type: 'special',
  dmg: 6,
  shield: 0,
  heal: 3,
  rot: 3,
  diff: 'normal',
  subject: 'matte',
  desc: '6 skada, +3 Röta & +3 HP ur förruttnelsen!',
  icon: '💚'
};

export const NECRO_UPGRADE_STAGE3: Card = {
  id: 'plague_catapult',
  name: 'Pest-katapult',
  type: 'attack',
  element: 'fire',
  dmg: 10,
  shield: 0,
  heal: 0,
  rot: 4,
  summonSkeletons: 1,
  diff: 'normal',
  subject: 'matte',
  desc: '10 skada, +4 Röta & kallar fram +1 Pestskelett!',
  icon: '☄️'
};

export const NECRO_UPGRADE_STAGE4: Card = {
  id: 'grave_lord_army',
  name: 'Gravfurstens Armé',
  type: 'special',
  element: 'bolt',
  dmg: 6,
  shield: 0,
  heal: 0,
  summonSkeletons: 3,
  triggerSkeletons: true,
  rot: 5,
  diff: 'normal',
  subject: 'matte',
  desc: 'Fyller till 3 Pestskelett, alla slår direkt & +5 Röta!',
  icon: '👑'
};

export interface HeroDef {
  id: HeroId;
  name: string;
  badge: string;
  shortRole: string;
  tagline: string;
  bullets: string[];
  stageTitles: [string, string, string, string, string];
  zoneStartMaxHp: Record<ZoneId, number>;
  stageHpBonus: Record<1 | 2 | 3 | 4, number>;
  starterDeck: readonly Card[];
  upgradeCards: Record<1 | 2 | 3 | 4, Card>;
  ultimateName: string;
  ultimateBarTitle: string;
  stageUpgradeHighlights: Record<1 | 2 | 3 | 4, string>;
}

export const HERO_DEFS: Record<HeroId, HeroDef> = {
  shadow_mage: {
    id: 'shadow_mage',
    name: 'Skuggmagikern',
    badge: 'Magi & Sköld',
    shortRole: 'Taktisk mörkmagiker',
    tagline: 'Starka sköldar, lila brygder, element-svagheter & Röd Blodstorm.',
    bullets: ['20 start-HP & tunga sköldar', '4 rätt i rad = Blodstorm', 'Förvandlas från människa till bevingad Skuggfurste'],
    stageTitles: ['Vanlig människa', 'Runlärling', 'Skuggmästare', 'Runherre', 'Skuggfurste'],
    zoneStartMaxHp: { 1: 20, 2: 24, 3: 29, 4: 35 },
    stageHpBonus: { 1: 4, 2: 5, 3: 6, 4: 7 },
    starterDeck: STARTER_DECK,
    upgradeCards: {
      1: UPGRADE_CARD,
      2: UPGRADE_CARD_STAGE2,
      3: UPGRADE_CARD_STAGE3,
      4: UPGRADE_CARD_STAGE4
    },
    ultimateName: 'BLODSTORM',
    ultimateBarTitle: 'Röd Supermagi',
    stageUpgradeHighlights: {
      1: 'Mörk mantel & lila brygder',
      2: 'Runrustning & röd kristallstav',
      3: 'Runherre-horn & röd magi',
      4: 'Skuggvingar & 5 svävande runor'
    }
  },
  berserker: {
    id: 'berserker',
    name: 'Bestkämpen',
    badge: 'Kaos-pugilist',
    shortRole: 'Musklig bärsärk & mutant',
    tagline: 'Hög HP, Vrede när du träffar ELLER tar skada, 1-2-Kombo & Mot-smäll!',
    bullets: ['28 start-HP (+8 mer än magikern!)', 'Tar skada av fiende = +1 Vrede (+2 i Stadie 3!)', 'Muterar stegvis: Besthand (Nivå 2) -> Halv-best (Nivå 3) -> Bestfurste'],
    stageTitles: ['Järnnäve', 'Runboksare', 'Besthand', 'Halv-best', 'Bestfurste'],
    zoneStartMaxHp: { 1: 28, 2: 33, 3: 39, 4: 46 },
    stageHpBonus: { 1: 5, 2: 6, 3: 7, 4: 8 },
    starterDeck: BERSERKER_STARTER_DECK,
    upgradeCards: {
      1: BERSERKER_UPGRADE_STAGE1,
      2: BERSERKER_UPGRADE_STAGE2,
      3: BERSERKER_UPGRADE_STAGE3,
      4: BERSERKER_UPGRADE_STAGE4
    },
    ultimateName: 'BESTVRÅL',
    ultimateBarTitle: 'VREDE',
    stageUpgradeHighlights: {
      1: 'Mässingsringar & röda knogrunor',
      2: 'Besthand! (6+ skada läker +2 HP automatiskt!)',
      3: 'Halv-best! (Tar du skada får du +2 Vrede!)',
      4: 'Full Bestfurste! (Bestvrål läker +6 HP!)'
    }
  },
  plague_necro: {
    id: 'plague_necro',
    name: 'Pestnekromantikern',
    badge: 'NY! Pestskelett & Röta',
    shortRole: 'Förruttnelse & odöda',
    tagline: 'Kalla fram upp till 3 egna Pestskelett & stapla Röta som fräter på fienden!',
    bullets: ['Pestskelett i arenan anfaller varje tur & sprider Röta', 'Vid hård smäll offrar sig ett skelett (-50% skada + röt-moln!)', 'Förvandlas: Gravgrävare -> Pestspridare -> Röt-häxmästare -> Pestfurste'],
    stageTitles: ['Gravgrävaren', 'Benkallaren', 'Pestspridaren', 'Röt-häxmästaren', 'Pestfursten'],
    zoneStartMaxHp: { 1: 22, 2: 26, 3: 32, 4: 38 },
    stageHpBonus: { 1: 4, 2: 5, 3: 6, 4: 7 },
    starterDeck: NECRO_STARTER_DECK,
    upgradeCards: {
      1: NECRO_UPGRADE_STAGE1,
      2: NECRO_UPGRADE_STAGE2,
      3: NECRO_UPGRADE_STAGE3,
      4: NECRO_UPGRADE_STAGE4
    },
    ultimateName: 'PESTARMÉ',
    ultimateBarTitle: 'Benkraft',
    stageUpgradeHighlights: {
      1: 'Dödskallestav & lysande svampar',
      2: 'Pestspridare! (Startar varje strid med 1 Pestskelett!)',
      3: 'Stora Pestskelett! (3 skada per skelett + extra Röta!)',
      4: 'Pestfurste! (Röta-skada läker dig +1 HP varje tur!)'
    }
  }
};

export function normalizeHeroId(raw: unknown): HeroId {
  if (raw === 'berserker') return 'berserker';
  if (raw === 'plague_necro') return 'plague_necro';
  return 'shadow_mage';
}

export function getHeroDef(heroId?: HeroId): HeroDef {
  return HERO_DEFS[normalizeHeroId(heroId)];
}

export function getHeroStageTitle(heroId: HeroId | undefined, stage: number): string {
  const def = getHeroDef(heroId);
  const clamped = Math.max(0, Math.min(4, stage));
  return def.stageTitles[clamped];
}

export function getZoneDeckForHero(heroId: HeroId, zone: ZoneId): Card[] {
  const def = getHeroDef(heroId);
  const deck = def.starterDeck.map(c => ({ ...c }));
  if (zone >= 2) deck.push({ ...def.upgradeCards[1] });
  if (zone >= 3) deck.push({ ...def.upgradeCards[2] });
  if (zone >= 4) deck.push({ ...def.upgradeCards[3] });
  return deck;
}

export function getHeroPassiveLabel(heroId: HeroId | undefined, stage: number): string {
  if (heroId === 'plague_necro') {
    if (stage >= 4) {
      return 'Pestfurste: Startar med 1 Stort Pestskelett (3 skada) • Röta-skada läker dig +1 HP varje tur!';
    }
    if (stage >= 3) {
      return 'Röt-häxmästare: Startar med 1 Stort Pestskelett (3 skada + 1 Röta) • Skelett-offer ger +3 Röta!';
    }
    if (stage >= 2) {
      return 'Pestspridare: Startar varje strid med 1 Pestskelett gratis! Skelett anfaller & sprider Röta varje tur.';
    }
    return 'Pestskelett (max 3): Anfaller automatiskt varje tur (2 skada + 1 Röta) och skyddar mot hårda smällar!';
  }
  if (heroId !== 'berserker') {
    return '4 rätt i rad laddar Röd Blodstorm (+3 sköld & jätteskada).';
  }
  if (stage >= 4) {
    return 'Bestfurste: Tar du skada -> +2 Vrede • 6+ skada -> +2 HP • Bestvrål läker +6 HP!';
  }
  if (stage >= 3) {
    return 'Halv-best: Tar du skada -> +2 VREDE direkt! • 6+ skada -> +2 HP!';
  }
  if (stage >= 2) {
    return 'Besthand: 6+ skada läker automatiskt +2 HP! • Tar du skada -> +1 Vrede!';
  }
  return 'Vrede: +1 Vrede vid varje träff OCH +1 Vrede varje gång du tar skada!';
}

export const SHOP_CATALOG: readonly ShopItem[] = [
  {
    id: 'shop_lightning',
    kind: 'card',
    price: 24,
    name: 'Blixtruna (Kort)',
    desc: 'Nytt kort i leken: 8 skada rakt genom sköld!',
    icon: '⚡',
    card: {
      id: 'lightning_rune',
      name: 'Blixtruna',
      type: 'attack',
      element: 'bolt',
      dmg: 8,
      shield: 0,
      heal: 0,
      diff: 'normal',
      subject: 'matte',
      desc: '8 skada • Blixt (slår genom sköld)',
      icon: '⚡'
    }
  },
  {
    id: 'shop_mirror',
    kind: 'card',
    price: 22,
    name: 'Spegelsköld (Kort)',
    desc: 'Nytt kort: +6 Sköld & 4 motattack!',
    icon: '🪞',
    card: {
      id: 'mirror_shield',
      name: 'Spegelsköld',
      type: 'shield',
      dmg: 4,
      shield: 6,
      heal: 0,
      diff: 'normal',
      subject: 'svenska',
      desc: '+6 Sköld & 4 skada',
      icon: '🪞'
    }
  },
  {
    id: 'shop_slime_burn',
    kind: 'card',
    price: 40,
    zones: [2, 3],
    name: 'Slem-brännare (Zon 2+)',
    desc: 'Nytt kort i leken: 10 eldskada (+2 mot eldsvaga)!',
    icon: '🔥',
    card: {
      id: 'slime_burn',
      name: 'Slem-brännare',
      type: 'attack',
      element: 'fire',
      dmg: 10,
      shield: 0,
      heal: 0,
      diff: 'hard',
      subject: 'matte',
      desc: '10 skada • Eld (extra mot slem & präster)',
      icon: '🔥'
    }
  },
  {
    id: 'shop_crimson_shield',
    kind: 'card',
    price: 38,
    zones: [2, 3],
    name: 'Karmosin-sköld (Zon 2+)',
    desc: 'Nytt kort: +8 Sköld & 4 skada!',
    icon: '🛡️',
    card: {
      id: 'crimson_shield',
      name: 'Karmosin-sköld',
      type: 'shield',
      dmg: 4,
      shield: 8,
      heal: 0,
      diff: 'normal',
      subject: 'svenska',
      desc: '+8 Sköld & 4 skada',
      icon: '🛡️'
    }
  },
  {
    id: 'shop_super_brew',
    kind: 'card',
    price: 34,
    zones: [2, 3],
    name: 'Lila Superbrygd (Zon 2+)',
    desc: 'Nytt kort: +8 HP, +3 Sköld & botar gift!',
    icon: '🧪',
    card: {
      id: 'super_brew',
      name: 'Lila Superbrygd',
      type: 'special',
      dmg: 0,
      shield: 3,
      heal: 8,
      diff: 'normal',
      subject: 'svenska',
      desc: '+8 HP, +3 Sköld & botar gift',
      icon: '🧪'
    }
  },
  {
    id: 'shop_rune_crusher',
    kind: 'card',
    price: 56,
    zones: [3, 4],
    name: 'Run-krossare (Zon 3+)',
    desc: 'Nytt kort: 12 blixtskada rakt genom sköldar!',
    icon: '⚡',
    card: {
      id: 'rune_crusher',
      name: 'Run-krossare',
      type: 'attack',
      element: 'bolt',
      dmg: 12,
      shield: 0,
      heal: 0,
      diff: 'hard',
      subject: 'matte',
      desc: '12 skada • Krossar tung rustning!',
      icon: '⚡'
    }
  },
  {
    id: 'shop_dark_fortress',
    kind: 'card',
    price: 52,
    zones: [3, 4],
    name: 'Mörk Fästning (Zon 3+)',
    desc: 'Nytt kort: +10 Sköld & 5 motattack!',
    icon: '🏰',
    card: {
      id: 'dark_fortress',
      name: 'Mörk Fästning',
      type: 'shield',
      dmg: 5,
      shield: 10,
      heal: 0,
      diff: 'normal',
      subject: 'svenska',
      desc: '+10 Sköld & 5 skada',
      icon: '🏰'
    }
  },
  {
    id: 'shop_forbidden_elixir',
    kind: 'card',
    price: 48,
    zones: [3, 4],
    name: 'Lila Mästarbrygd (Zon 3+)',
    desc: 'Nytt kort: +10 HP, +4 Sköld & botar gift!',
    icon: '💜',
    card: {
      id: 'forbidden_elixir',
      name: 'Lila Mästarbrygd',
      type: 'special',
      dmg: 0,
      shield: 4,
      heal: 10,
      diff: 'normal',
      subject: 'svenska',
      desc: '+10 HP, +4 Sköld & botar gift',
      icon: '💜'
    }
  },
  {
    id: 'shop_demon_flame',
    kind: 'card',
    price: 74,
    zones: [4],
    name: 'Demonflamma (Zon 4)',
    desc: 'Nytt kort: 14 eldskada (+2 mot Solänglar) & +2 Sköld!',
    icon: '🔥',
    card: {
      id: 'demon_flame',
      name: 'Demonflamma',
      type: 'attack',
      element: 'fire',
      dmg: 14,
      shield: 2,
      heal: 0,
      diff: 'hard',
      subject: 'matte',
      desc: '14 eldskada & +2 Sköld!',
      icon: '🔥'
    }
  },
  {
    id: 'shop_shadow_wings',
    kind: 'card',
    price: 68,
    zones: [4],
    name: 'Skuggvingar (Zon 4)',
    desc: 'Nytt kort: +12 Sköld & 6 skuggskada!',
    icon: '🦇',
    card: {
      id: 'shadow_wings',
      name: 'Skuggvingar',
      type: 'shield',
      element: 'shadow',
      dmg: 6,
      shield: 12,
      heal: 0,
      diff: 'normal',
      subject: 'svenska',
      desc: '+12 Sköld & 6 skada',
      icon: '🦇'
    }
  },
  {
    id: 'shop_void_elixir',
    kind: 'card',
    price: 64,
    zones: [4],
    name: 'Evighetsbrygd (Zon 4)',
    desc: 'Nytt kort: +12 HP, +5 Sköld & botar gift!',
    icon: '💜',
    card: {
      id: 'void_elixir',
      name: 'Evighetsbrygd',
      type: 'special',
      dmg: 0,
      shield: 5,
      heal: 12,
      diff: 'normal',
      subject: 'svenska',
      desc: '+12 HP, +5 Sköld & botar gift',
      icon: '💜'
    }
  },
  {
    id: 'shop_forge',
    kind: 'forge',
    price: 35,
    prices: [35, 55, 75, 95],
    maxRanks: 4,
    name: 'Runsmide (Uppgradera kort)',
    desc: 'Välj ett kort i din lek och smid in +2 kraft (+2 skada, sköld eller HP)!',
    icon: '⚒️'
  },
  {
    id: 'shop_amulet',
    kind: 'passive_hp',
    price: 26,
    prices: [26, 42, 60, 80],
    maxRanks: 4,
    name: 'Röd Run-amulett',
    desc: '+3 Max-HP permanent (upp till 4 nivåer!)',
    icon: '💎'
  },
  {
    id: 'shop_blade',
    kind: 'passive_dmg',
    price: 30,
    prices: [30, 48, 68, 90],
    maxRanks: 4,
    name: 'Förbjuden Gnista',
    desc: '+1 extra skada på alla attackkort (upp till 4 nivåer!)',
    icon: '🔥'
  },
  {
    id: 'shop_potion',
    kind: 'heal',
    price: 14,
    prices: [14, 18, 22, 26],
    name: 'Lila Hälsodryck',
    desc: 'Återställ full HP direkt!',
    icon: '🧪'
  }
];

export function getShopCatalogForZone(zone: ZoneId): ShopItem[] {
  return SHOP_CATALOG.filter(item => !item.zones || item.zones.includes(zone));
}

export function getShopItemBoughtCount(itemId: string, boughtShopIds: readonly string[]): number {
  let count = 0;
  for (const entry of boughtShopIds) {
    if (entry === itemId || entry.startsWith(`${itemId}#`)) count++;
  }
  return count;
}

export function isShopItemMaxed(item: ShopItem, boughtShopIds: readonly string[]): boolean {
  if (item.kind === 'heal') return false;
  const maxRanks = item.maxRanks ?? 1;
  return getShopItemBoughtCount(item.id, boughtShopIds) >= maxRanks;
}

export function getShopItemPrice(item: ShopItem, zone: ZoneId, boughtShopIds: readonly string[]): number {
  if (item.kind === 'heal' && item.prices?.length) {
    return item.prices[Math.min(zone - 1, item.prices.length - 1)];
  }
  if (item.prices?.length) {
    const rank = getShopItemBoughtCount(item.id, boughtShopIds);
    return item.prices[Math.min(rank, item.prices.length - 1)];
  }
  return item.price;
}

export function getStartGoldForZone(zone: ZoneId): number {
  return zone === 4 ? 26 : zone === 3 ? 22 : zone === 2 ? 18 : 14;
}

export function getTrapGoldReward(zone: ZoneId): number {
  return zone === 4 ? 15 : zone === 3 ? 13 : zone === 2 ? 11 : 9;
}

export function getChestGoldReward(zone: ZoneId): number {
  return zone === 4 ? 28 : zone === 3 ? 24 : zone === 2 ? 20 : 16;
}

export function describeCardForgeBoost(card: Card): string {
  const hits = card.hits ?? 1;
  const dmg = Number(card.dmg ?? 0);
  const shield = Number(card.shield ?? 0);
  const heal = Number(card.heal ?? 0);
  const rot = Number(card.rot ?? 0);
  if (card.type === 'attack') {
    const gain = hits > 1 ? 1 : 2;
    return hits > 1
      ? `${hits}×${dmg} -> ${hits}×${dmg + gain} skada`
      : `${dmg} -> ${dmg + gain} skada`;
  }
  if (card.type === 'shield') {
    const parts = [`Sköld ${shield} -> ${shield + 2}`];
    if (dmg > 0) parts.push(`Skada ${dmg} -> ${dmg + 1}`);
    return parts.join(' & ');
  }
  if (heal > 0) {
    const parts = [`HP +${heal} -> +${heal + 2}`];
    if (shield > 0) parts.push(`Sköld +${shield} -> +${shield + 1}`);
    return parts.join(' & ');
  }
  if (dmg > 0) return `${dmg} -> ${dmg + 2} skada`;
  if (rot > 0) return `Röta +${rot} -> +${rot + 2}`;
  return `Sköld +${shield} -> +${shield + 2}`;
}

export function applyCardForgeUpgrade(card: Card): string {
  const summary = describeCardForgeBoost(card);
  const hits = card.hits ?? 1;
  card.dmg = Number(card.dmg ?? 0);
  card.shield = Number(card.shield ?? 0);
  card.heal = Number(card.heal ?? 0);
  if (card.type === 'attack') {
    card.dmg += hits > 1 ? 1 : 2;
  } else if (card.type === 'shield') {
    card.shield += 2;
    if (card.dmg > 0) card.dmg += 1;
  } else if (card.heal > 0) {
    card.heal += 2;
    if (card.shield > 0) card.shield += 1;
  } else if (card.dmg > 0) {
    card.dmg += 2;
  } else if (card.rot && card.rot > 0) {
    card.rot += 2;
  } else {
    card.shield += 2;
  }

  const plusMatch = card.name.match(/\+(\d+)$/);
  if (plusMatch) {
    card.name = card.name.replace(/\+(\d+)$/, `+${Number(plusMatch[1]) + 1}`);
  } else if (card.name.endsWith(' +')) {
    card.name = `${card.name}2`;
  } else {
    card.name = `${card.name} +`;
  }

  // Keep description accurate after forging
  const statsParts: string[] = [];
  if (card.dmg > 0) statsParts.push(hits > 1 ? `${hits}×${card.dmg} skada` : `${card.dmg} skada`);
  if (card.shield > 0) statsParts.push(`+${card.shield} Sköld`);
  if (card.heal > 0) statsParts.push(`+${card.heal} HP`);
  if (card.rot && card.rot > 0) statsParts.push(`+${card.rot} Röta`);
  if (card.summonSkeletons && card.summonSkeletons > 0) statsParts.push(`+${card.summonSkeletons} Skelett`);
  card.desc = `${statsParts.join(' • ')} (Smidd!)`;
  return summary;
}

export const ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'boar',
    name: 'Vildsvin',
    hp: 13,
    gold: 10,
    isBoss: false,
    weakness: 'fire',
    trait: 'boar_enrage',
    traitLabel: 'Vildsvins-ilska: +2 skada under halva HP!',
    moves: [
      { name: 'Grymt-stångning', type: 'attack', val: 4, icon: '🐗', desc: '4 skada' },
      { name: 'Lerskutt', type: 'shield', val: 3, icon: '🪨', desc: '+3 Sköld' },
      { name: 'Vassa betar', type: 'attack', val: 5, icon: '⚔️', desc: '5 skada' }
    ]
  },
  {
    kind: 'armored_boar',
    name: 'Pansargalt',
    hp: 16,
    gold: 13,
    isBoss: false,
    weakness: 'bolt',
    trait: 'boar_enrage',
    traitLabel: 'Vildsvins-ilska: +2 skada under halva HP!',
    moves: [
      { name: 'Tung tackling', type: 'attack', val: 5, icon: '💥', desc: '5 skada' },
      { name: 'Hård rygg', type: 'shield', val: 4, icon: '🛡️', desc: '+4 Sköld' },
      { name: 'Betesraseri', type: 'attack', val: 6, icon: '⚔️', desc: '6 skada' }
    ]
  },
  {
    kind: 'guard',
    name: 'Ljus-spejare',
    hp: 15,
    gold: 12,
    isBoss: false,
    weakness: 'bolt',
    trait: 'shield_bash',
    traitLabel: 'Sköldstöt: +2 skada om han har Sköld kvar!',
    moves: [
      { name: 'Ljusspjut', type: 'attack', val: 5, icon: '☀️', desc: '5 skada' },
      { name: 'Solsköld', type: 'shield', val: 4, icon: '🛡️', desc: '+4 Sköld' },
      { name: 'Förbjud magi!', type: 'attack', val: 4, icon: '⚡', desc: '4 skada' }
    ]
  },
  {
    kind: 'elf_archer',
    name: 'Alv-bågskytt',
    hp: 14,
    gold: 12,
    isBoss: false,
    weakness: 'fire',
    trait: 'elf_dodge',
    traitLabel: 'Alv-snabbhet: Undviker 1 slag varannan tur!',
    moves: [
      { name: 'Dubbelpil', type: 'attack', val: 3, hits: 2, icon: '🏹', desc: '2x3 snabba pilar!' },
      { name: 'Skuggsteg', type: 'shield', val: 2, grantsDodge: 1, icon: '💨', desc: '+2 Sköld & Undvika!' },
      { name: 'Ljus-pil', type: 'attack', val: 5, icon: '🏹', desc: '5 skada' }
    ]
  }
];

export const ZONE2_ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'slime',
    name: 'Slime Blob',
    hp: 18,
    gold: 13,
    isBoss: false,
    weakness: 'fire',
    trait: 'slime_sticky',
    traitLabel: 'Klibbigt Slem: Oblockad träff ger -1 på nästa sköld!',
    moves: [
      { name: 'Slem-smäll', type: 'attack', val: 5, icon: '🟢', desc: '5 skada' },
      { name: 'Studsgelé', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
      { name: 'Sura stänk', type: 'attack', val: 6, icon: '💧', desc: '6 skada' }
    ]
  },
  {
    kind: 'toxic_slime',
    name: 'Giftig Slime',
    hp: 21,
    gold: 16,
    isBoss: false,
    weakness: 'fire',
    trait: 'slime_sticky',
    traitLabel: 'Klibbigt Slem: Oblockad träff ger -1 på nästa sköld!',
    moves: [
      { name: 'Syrataggar', type: 'attack', val: 6, icon: '☣️', desc: '6 skada & Gift', inflictsPoison: 2 },
      { name: 'Kristallhud', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
      { name: 'Giftexplosion', type: 'attack', val: 7, icon: '💥', desc: '7 skada & Gift', inflictsPoison: 2 }
    ]
  },
  {
    kind: 'guard',
    name: 'Träskvakt',
    hp: 20,
    gold: 15,
    isBoss: false,
    weakness: 'bolt',
    trait: 'shield_bash',
    traitLabel: 'Sköldstöt: +2 skada om han har Sköld kvar!',
    moves: [
      { name: 'Solhugg', type: 'attack', val: 6, icon: '☀️', desc: '6 skada' },
      { name: 'Gyllene sköld', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
      { name: 'Ljusfälla', type: 'attack', val: 6, icon: '⚡', desc: '6 skada' }
    ]
  },
  {
    kind: 'elf_druid',
    name: 'Skogs-druid (Alv)',
    hp: 20,
    gold: 16,
    isBoss: false,
    weakness: 'fire',
    trait: 'thorn_shield',
    traitLabel: 'Taggsköld: Sticks tillbaka 1 skada om du slår på skölden!',
    moves: [
      { name: 'Tagg-rankor', type: 'shield', val: 6, healsSelf: 2, icon: '🌿', desc: '+6 Taggsköld & +2 HP' },
      { name: 'Rot-piska', type: 'attack', val: 6, icon: '🌿', desc: '6 skada' },
      { name: 'Dubbel-tagg', type: 'attack', val: 4, hits: 2, icon: '🌿', desc: '2x4 skada!' }
    ]
  }
];

export const ZONE3_ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'soldier',
    name: 'Ljussoldat',
    hp: 24,
    gold: 16,
    isBoss: false,
    weakness: 'bolt',
    trait: 'shield_bash',
    traitLabel: 'Sköldstöt: +2 skada om han har Sköld kvar!',
    moves: [
      { name: 'Stålsvärd', type: 'attack', val: 7, icon: '⚔️', desc: '7 skada' },
      { name: 'Sköldmur', type: 'shield', val: 6, icon: '🛡️', desc: '+6 Sköld' },
      { name: 'Ljusstöt', type: 'attack', val: 8, icon: '☀️', desc: '8 skada' }
    ]
  },
  {
    kind: 'priest',
    name: 'Ljuspräst',
    hp: 23,
    gold: 18,
    isBoss: false,
    weakness: 'fire',
    trait: 'sun_barrier',
    traitLabel: 'Solbarriär: Halverar första slaget varje tur!',
    moves: [
      { name: 'Helig stråle', type: 'attack', val: 7, icon: '✨', desc: '7 skada' },
      { name: 'Solbön', type: 'shield', val: 5, icon: '☀️', desc: '+5 Sköld & +4 HP', healsSelf: 4 },
      { name: 'Förbjud magi!', type: 'attack', val: 8, icon: '⚡', desc: '8 skada' }
    ]
  },
  {
    kind: 'royal_guard',
    name: 'Royal Guard',
    hp: 27,
    gold: 20,
    isBoss: false,
    weakness: 'bolt',
    trait: 'shield_bash',
    traitLabel: 'Sköldstöt: +2 skada om han har Sköld kvar!',
    moves: [
      { name: 'Gyllene hugg', type: 'attack', val: 8, icon: '👑', desc: '8 skada' },
      { name: 'Kunglig sköld', type: 'shield', val: 8, icon: '🛡️', desc: '+8 Sköld' },
      { name: 'Solspjut', type: 'attack', val: 9, icon: '⚔️', desc: '9 skada' }
    ]
  },
  {
    kind: 'elf_bladedancer',
    name: 'Alv-svärdsdansare',
    hp: 24,
    gold: 19,
    isBoss: false,
    weakness: 'fire',
    trait: 'elf_dodge',
    traitLabel: 'Undvika: Första vanliga slaget swishar förbi (Kombo/Skelett/Röta bryter)!',
    moves: [
      { name: 'Dubbelklinga', type: 'attack', val: 4, hits: 2, icon: '⚔️', desc: '2x4 snabba hugg!' },
      { name: 'Vinddans', type: 'shield', val: 4, grantsDodge: 1, icon: '💨', desc: '+4 Sköld & Undvika!' },
      { name: 'Solsnitt', type: 'attack', val: 9, icon: '⚔️', desc: '9 skada' }
    ]
  }
];

export const ZONE4_ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'templar',
    name: 'Tempelriddare',
    hp: 30,
    gold: 20,
    isBoss: false,
    weakness: 'bolt',
    trait: 'shield_bash',
    traitLabel: 'Sköldstöt: +2 skada om han har Sköld kvar!',
    moves: [
      { name: 'Solsvärd', type: 'attack', val: 9, icon: '⚔️', desc: '9 skada' },
      { name: 'Tempelmur', type: 'shield', val: 9, icon: '🛡️', desc: '+9 Sköld' },
      { name: 'Ljushugg', type: 'attack', val: 10, icon: '☀️', desc: '10 skada' }
    ]
  },
  {
    kind: 'sun_seraph',
    name: 'Solängel',
    hp: 28,
    gold: 22,
    isBoss: false,
    weakness: 'fire',
    trait: 'sun_barrier',
    traitLabel: 'Solbarriär: Halverar första träffen (Kombo/Skelett bryter)!',
    moves: [
      { name: 'Sollans', type: 'attack', val: 9, icon: '✨', desc: '9 skada' },
      { name: 'Himmelsk bön', type: 'shield', val: 6, icon: '☀️', desc: '+6 Sköld & +6 HP', healsSelf: 6 },
      { name: 'Bländande sken', type: 'attack', val: 10, icon: '⚡', desc: '10 skada' }
    ]
  },
  {
    kind: 'inquisitor',
    name: 'Ärkeinkvisitor',
    hp: 32,
    gold: 24,
    isBoss: false,
    weakness: 'bolt',
    trait: 'inquisitor_ban',
    traitLabel: 'Magiförbud: Låser 1 av dina 3 kort i 1 tur!',
    moves: [
      { name: 'Domarens eld', type: 'attack', val: 10, icon: '🔥', desc: '10 skada' },
      { name: 'Antimagi-lås!', type: 'shield', val: 8, locksCard: true, icon: '🔒', desc: '+8 Sköld & låser 1 kort!' },
      { name: 'Förbjud all magi!', type: 'attack', val: 10, locksCard: true, icon: '⚡', desc: '10 skada & låser 1 kort!' }
    ]
  },
  {
    kind: 'elf_bladedancer',
    name: 'Solalv-klingmästare',
    hp: 29,
    gold: 23,
    isBoss: false,
    weakness: 'fire',
    trait: 'elf_dodge',
    traitLabel: 'Elit-Undvika: Swishar förbi första slaget & slår 2x!',
    moves: [
      { name: 'Stjärnklingor', type: 'attack', val: 5, hits: 2, icon: '⚔️', desc: '2x5 snabba hugg!' },
      { name: 'Sol-dans', type: 'shield', val: 6, grantsDodge: 1, icon: '💨', desc: '+6 Sköld & Undvika!' },
      { name: 'Ljusvirvel', type: 'attack', val: 6, hits: 2, icon: '✨', desc: '2x6 hugg!' }
    ]
  }
];

export const GIANT_BOAR_BOSS: EnemyTemplate = {
  kind: 'giant_boar',
  name: 'GIANT BOAR',
  hp: 28,
  gold: 28,
  isBoss: true,
  weakness: 'bolt',
  trait: 'boar_enrage',
  traitLabel: 'Vildsvins-ilska: Under halva HP får han +2 skada på allt!',
  moves: [
    { name: 'Skogs-kross', type: 'attack', val: 6, icon: '🐗', desc: '6 skada' },
    { name: 'JÄTTERUSNING!', type: 'charge', val: 10, icon: '🚨', desc: 'Laddar 10 skada! Bryt med 2 snabba svar!' },
    { name: 'Stålborst', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
    { name: 'Betesstorm', type: 'attack', val: 7, icon: '💥', desc: '7 skada' }
  ]
};

export const SYLVANA_BOSS: EnemyTemplate = {
  kind: 'boss_sylvana',
  name: 'SYLVANA (ALVDROTTNING)',
  hp: 26,
  gold: 30,
  isBoss: true,
  weakness: 'fire',
  trait: 'elf_dodge',
  traitLabel: 'Skogsalv-snabbhet: Undviker första vanliga slaget efter Vindsteg!',
  moves: [
    { name: 'Tvillingpilar', type: 'attack', val: 3, hits: 2, icon: '🏹', desc: '2x3 snabba pilar!' },
    { name: 'PILREGN!', type: 'charge', val: 10, icon: '🚨', desc: 'Laddar 10 skada! Bryt med 2 snabba svar!' },
    { name: 'Vindsteg', type: 'shield', val: 4, grantsDodge: 1, icon: '💨', desc: '+4 Sköld & Undvika!' },
    { name: 'Gyllene pil', type: 'attack', val: 7, icon: '🏹', desc: '7 skada' }
  ]
};

export const GIANT_SLIME_BOSS: EnemyTemplate = {
  kind: 'giant_slime',
  name: 'GIANT SLIME BLOB',
  hp: 38,
  gold: 38,
  isBoss: true,
  weakness: 'fire',
  trait: 'slime_split',
  traitLabel: 'Slem-klyvning: Vid halva HP skapar han +6 slemsköld (Eld smälter den)!',
  moves: [
    { name: 'Jätteplask', type: 'attack', val: 7, icon: '🟢', desc: '7 skada' },
    { name: 'SYRA-TSUNAMI!', type: 'charge', val: 12, icon: '🚨', desc: 'Laddar 12 skada! Bryt med 2 snabba svar!' },
    { name: 'Slemborg', type: 'shield', val: 7, icon: '🛡️', desc: '+7 Sköld' },
    { name: 'Frätande våg', type: 'attack', val: 8, icon: '☣️', desc: '8 skada & Gift', inflictsPoison: 2 }
  ]
};

export const ROOT_KING_BOSS: EnemyTemplate = {
  kind: 'boss_root_king',
  name: 'ROTKUNGEN (TRÄSK-ENT)',
  hp: 40,
  gold: 40,
  isBoss: true,
  weakness: 'fire',
  trait: 'thorn_shield',
  traitLabel: 'Taggsköld: Slag mot skölden sticks 1 skada (Eld & Blixt bränner rakt igenom)!',
  moves: [
    { name: 'Barksvep', type: 'attack', val: 7, icon: '🌳', desc: '7 skada' },
    { name: 'ROT-KROSS!', type: 'charge', val: 12, icon: '🚨', desc: 'Laddar 12 skada! Bryt med 2 snabba svar!' },
    { name: 'Taggborg', type: 'shield', val: 8, healsSelf: 3, icon: '🌿', desc: '+8 Taggsköld & +3 HP' },
    { name: 'Snärjande rötter', type: 'attack', val: 4, hits: 2, icon: '🌿', desc: '2x4 rotslag!' }
  ]
};

export const SHADOW_TEAM_BOSS: EnemyTemplate = {
  kind: 'shadow_team',
  name: 'SHADOW CONTROL TEAM',
  hp: 48,
  gold: 50,
  isBoss: true,
  weakness: 'bolt',
  trait: 'shield_bash',
  traitLabel: 'Sköldformation: +2 skada om de har Sköld kvar på sin tur!',
  moves: [
    { name: 'Järnhammare', type: 'attack', val: 9, icon: '🔨', desc: '9 skada' },
    { name: 'SKUGGFÄNGELSE!', type: 'charge', val: 14, icon: '🚨', desc: 'Laddar 14 skada! Bryt med 2 snabba svar!' },
    { name: 'Sköldformation', type: 'shield', val: 9, icon: '🛡️', desc: '+9 Sköld & +3 HP', healsSelf: 3 },
    { name: 'Truppslag', type: 'attack', val: 10, icon: '⚔️', desc: '10 skada' }
  ]
};

export const AURELION_BOSS: EnemyTemplate = {
  kind: 'boss_aurelion',
  name: 'AURELION (SOLALV-FURSTE)',
  hp: 45,
  gold: 52,
  isBoss: true,
  weakness: 'fire',
  trait: 'elf_dodge',
  traitLabel: 'Stjärndans: Undviker första vanliga slaget efter Solsteg & slår 2x!',
  moves: [
    { name: 'Tvillingklingor', type: 'attack', val: 5, hits: 2, icon: '⚔️', desc: '2x5 snabba hugg!' },
    { name: 'STJÄRNFALL!', type: 'charge', val: 14, icon: '🚨', desc: 'Laddar 14 skada! Bryt med 2 snabba svar!' },
    { name: 'Solsteg', type: 'shield', val: 7, grantsDodge: 1, icon: '💨', desc: '+7 Sköld & Undvika!' },
    { name: 'Gyllene storm', type: 'attack', val: 6, hits: 2, icon: '✨', desc: '2x6 ljushugg!' }
  ]
};

export const LIGHT_GOD_BOSS: EnemyTemplate = {
  kind: 'light_god',
  name: 'LJUSGUDEN',
  hp: 56,
  gold: 75,
  isBoss: true,
  weakness: 'bolt',
  trait: 'light_god_phases',
  traitLabel: 'Två former: Vid 0 HP vaknar hans sanna Supernova-form med en ny HP-mätare!',
  moves: [
    { name: 'Solstråle', type: 'attack', val: 10, icon: '☀️', desc: '10 skada' },
    { name: 'LJUSDOMEN!', type: 'charge', val: 16, icon: '🚨', desc: 'Laddar 16 skada! Bryt med 2 snabba svar!' },
    { name: 'Solmantel', type: 'shield', val: 10, icon: '🛡️', desc: '+10 Sköld & +5 HP', healsSelf: 5 },
    { name: 'Himmelsk dom', type: 'attack', val: 12, icon: '⚡', desc: '12 skada' }
  ]
};

export const LIGHT_GOD_PHASE2 = {
  name: 'LJUSGUDEN: SUPERNOVA',
  hp: 72,
  startShield: 10,
  heroHealBonus: 10,
  speech: "THIS ISN'T EVEN MY FINAL FORM!",
  traitLabel: 'FORM 2: SUPERNOVA! Bländande dubbelstrålar, kortlås och 20-skada SUPERNOVA!',
  moves: [
    { name: 'Tvilling-solstrålar', type: 'attack', val: 7, hits: 2, icon: '☀️', desc: '2x7 brännande solstrålar!' },
    { name: 'SUPERNOVA!', type: 'charge', val: 20, icon: '🚨', desc: 'Laddar 20 skada! Bryt med 2 snabba svar!' },
    { name: 'Bländande Lås', type: 'attack', val: 11, locksCard: true, icon: '🔒', desc: '11 skada & låser 1 kort nästa tur!' },
    { name: 'Evigt Ljus', type: 'shield', val: 12, healsSelf: 6, icon: '✨', desc: '+12 Sköld & +6 HP!' }
  ] as EnemyMove[]
};

export function getEnemyTemplates(zone: ZoneId): readonly EnemyTemplate[] {
  if (zone === 4) return ZONE4_ENEMY_TEMPLATES;
  if (zone === 3) return ZONE3_ENEMY_TEMPLATES;
  if (zone === 2) return ZONE2_ENEMY_TEMPLATES;
  return ENEMY_TEMPLATES;
}

export function getBossTemplates(zone: ZoneId): readonly EnemyTemplate[] {
  if (zone === 4) return [LIGHT_GOD_BOSS];
  if (zone === 3) return [SHADOW_TEAM_BOSS, AURELION_BOSS];
  if (zone === 2) return [GIANT_SLIME_BOSS, ROOT_KING_BOSS];
  return [GIANT_BOAR_BOSS, SYLVANA_BOSS];
}

export function getBossTemplate(zone: ZoneId, bossIdx = 0): EnemyTemplate {
  const list = getBossTemplates(zone);
  return list[Math.abs(bossIdx) % list.length];
}

export const CHOICE_SCENARIOS: readonly ChoiceScenario[] = [
  {
    id: 'z1_blood_altar',
    zone: 1,
    title: 'Blodrunans altare',
    story: 'En uråldrig röd runsten pulserar på en mossig sten. Du känner hur den förbjudna magin viskar efter mod.',
    art: 'runestone',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Offra 10 guld och väck runan',
        desc: 'Klurigare matte • Vinst: +1 extra skada på alla attackkort!',
        goldCost: 10,
        subject: 'matte',
        diff: 'hard',
        reward: { bonusDmg: 1 },
        failDamage: 3
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Hämta kraft lugnt från runan',
        desc: 'Lätt svenska • Vinst: +6 HP & +10 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { heal: 6, gold: 10 },
        failGold: 4
      }
    ]
  },
  {
    id: 'z1_wanderer',
    zone: 1,
    title: 'Den gamle vandraren',
    story: 'Vid stigen sitter en ärrad magiker i trasig mantel. Han håller fram en förseglad rulle med lila vax.',
    art: 'shop',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Köp hemliga rullen (12 guld)',
        desc: 'Mellanuppgift i svenska • Vinst: +3 Max-HP & full HP!',
        goldCost: 12,
        subject: 'svenska',
        diff: 'normal',
        reward: { maxHp: 3, fullHeal: true },
        failDamage: 2
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Hjälp honom räkna sina mynt',
        desc: 'Lätt matte • Vinst: +12 guld i tackgåva.',
        goldCost: 0,
        subject: 'matte',
        diff: 'easy',
        reward: { gold: 12 },
        failGold: 4
      }
    ]
  },
  {
    id: 'z1_guard_wagon',
    zone: 1,
    title: 'Ljusvaktens övergivna vagn',
    story: 'En vält vagn från Ljusgudens vakter ligger i diket. En låst vapenlåda och en hel lila brygd glimmar där inne.',
    art: 'chest',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Bryt upp skattlådan',
        desc: 'Klurigare matte • Vinst: +18 guld!',
        goldCost: 0,
        subject: 'matte',
        diff: 'hard',
        reward: { gold: 18 },
        failDamage: 3
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Ta lila brygden och smyg vidare',
        desc: 'Lätt svenska • Vinst: full HP & +6 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { fullHeal: true, gold: 6 },
        failHeal: 4
      }
    ]
  },
  {
    id: 'z2_brew_cauldron',
    zone: 2,
    title: 'Det bubblande brygdkaret',
    story: 'Mellan krokiga träskträd står en rykande kittel full med stark lila brygd och blanka guldmynt på botten.',
    art: 'shop',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Drick av den starka lila brygden',
        desc: 'Klurigare matte • Vinst: +4 Max-HP & full HP!',
        goldCost: 0,
        subject: 'matte',
        diff: 'hard',
        reward: { maxHp: 4, fullHeal: true },
        failDamage: 4
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Fiska upp mynten ur gyttjan',
        desc: 'Mellanuppgift i svenska • Vinst: +16 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'normal',
        reward: { gold: 16 },
        failGold: 5
      }
    ]
  },
  {
    id: 'z2_cavern_rift',
    zone: 2,
    title: 'Slemgrottans glödande spricka',
    story: 'En röd magispricka lyser rakt genom grottväggen. Luften sprakar av uråldrig förbjuden kraft.',
    art: 'runestone',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Satsa 12 guld i run-sprickan',
        desc: 'Klurigare matte • Vinst: +1 extra skada & +8 guld!',
        goldCost: 12,
        subject: 'matte',
        diff: 'hard',
        reward: { bonusDmg: 1, gold: 8 },
        failDamage: 4
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Läs runorna på grottväggen',
        desc: 'Lätt svenska • Vinst: +12 guld & +5 HP.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 12, heal: 5 },
        failGold: 4
      }
    ]
  },
  {
    id: 'z2_mist_smuggler',
    zone: 2,
    title: 'Smugglaren i träskdimman',
    story: 'En vilsekommen smugglare vinkar med sin gröna lykta och erbjuder ett hemligt vad i dimman.',
    art: 'chest',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Satsa 10 guld på smugglarens skatt',
        desc: 'Blandad mellanuppgift • Vinst: +24 guld & +5 HP!',
        goldCost: 10,
        subject: 'mix',
        diff: 'normal',
        reward: { gold: 24, heal: 5 },
        failDamage: 3
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Visa honom vägen ut ur träsket',
        desc: 'Lätt svenska • Vinst: +14 guld i belöning.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 14 },
        failGold: 5
      }
    ]
  },
  // Zon 3: Utposten
  {
    id: 'z3_armory',
    zone: 3,
    title: 'Vaktbarackens vapenförråd',
    story: 'Bakom en öppen port till Utpostens borggård glimmar ett bord med beslagtagna röda runor och soldaternas skattkista.',
    art: 'runestone',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Smyg in och ta den röda runkärnan',
        desc: 'Klurigare matte • Vinst: +1 extra skada & +10 guld!',
        goldCost: 0,
        subject: 'matte',
        diff: 'hard',
        reward: { bonusDmg: 1, gold: 10 },
        failDamage: 5
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Töm myntpåsen vid dörren',
        desc: 'Lätt svenska • Vinst: +16 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 16 },
        failGold: 5
      }
    ]
  },
  {
    id: 'z3_prisoner',
    zone: 3,
    title: 'Den fångne runsmugglaren',
    story: 'En smugglare sitter inlåst i en gallerbur vid muren. "Befria mig från Shadow Control Team så får du min bästa brygd!"',
    art: 'shop',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Knäck det tunga järnlåset',
        desc: 'Klurigare svenska • Vinst: +5 Max-HP & full HP!',
        goldCost: 0,
        subject: 'svenska',
        diff: 'hard',
        reward: { maxHp: 5, fullHeal: true },
        failDamage: 4
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Ge honom nyckeln du hittade',
        desc: 'Lätt matte • Vinst: +14 guld & +6 HP.',
        goldCost: 0,
        subject: 'matte',
        diff: 'easy',
        reward: { gold: 14, heal: 6 },
        failGold: 5
      }
    ]
  },
  {
    id: 'z3_priest_tome',
    zone: 3,
    title: 'Ljusprästens förbjudna bok',
    story: 'På en stenbänk ligger en inlåst bok full av hemligheter om Shadow Control Teams rustningar och svagheter.',
    art: 'chest',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Satsa 14 guld på guldlåset',
        desc: 'Blandad mellanuppgift • Vinst: +30 guld & full HP!',
        goldCost: 14,
        subject: 'mix',
        diff: 'normal',
        reward: { gold: 30, fullHeal: true },
        failDamage: 4
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Läs anteckningarna på pärmen',
        desc: 'Lätt svenska • Vinst: +15 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 15 },
        failGold: 5
      }
    ]
  },
  // Zon 4: Ljusets Tempel
  {
    id: 'z4_sun_altar',
    zone: 4,
    title: 'Gyllene solaltaret',
    story: 'Mitt i Ljusets Tempel glöder ett solaltare där beslagtagna röda runstenar hålls fångna bakom en gyllene stråle.',
    art: 'runestone',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Bryt strålen och sug in runkraften',
        desc: 'Klurigare matte • Vinst: +2 extra skada på alla attackkort!',
        goldCost: 0,
        subject: 'matte',
        diff: 'hard',
        reward: { bonusDmg: 2 },
        failDamage: 6
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Samla guldmynt runt altarets fot',
        desc: 'Lätt svenska • Vinst: +18 guld & +6 HP.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 18, heal: 6 },
        failGold: 6
      }
    ]
  },
  {
    id: 'z4_vault',
    zone: 4,
    title: 'Templets skattkammare',
    story: 'En halvöppen gulddörr visar travar med guldmynt och en uråldrig lila Evighetsbrygd på en sammetskudde.',
    art: 'chest',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Satsa 16 guld på templets stora valv',
        desc: 'Blandad mellanuppgift • Vinst: +36 guld & full HP!',
        goldCost: 16,
        subject: 'mix',
        diff: 'normal',
        reward: { gold: 36, fullHeal: true },
        failDamage: 5
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Drick Evighetsbrygden vid dörren',
        desc: 'Lätt matte • Vinst: +5 Max-HP & full HP.',
        goldCost: 0,
        subject: 'matte',
        diff: 'easy',
        reward: { maxHp: 5, fullHeal: true },
        failHeal: 6
      }
    ]
  },
  {
    id: 'z4_forbidden_library',
    zone: 4,
    title: 'Det förbjudna biblioteket',
    story: 'Ljusguden har låst in alla magiböcker i en hög kammare. En bok med röda runor vibrerar när du närmar dig.',
    art: 'shop',
    options: [
      {
        id: 'brave',
        badge: '🔥 Modigt val',
        title: 'Läs Skuggfurstens hemliga kapitel',
        desc: 'Klurigare svenska • Vinst: +6 Max-HP & +1 extra skada!',
        goldCost: 0,
        subject: 'svenska',
        diff: 'hard',
        reward: { maxHp: 6, bonusDmg: 1, fullHeal: true },
        failDamage: 5
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Ta en lila brygd och guldkedjan',
        desc: 'Lätt svenska • Vinst: +20 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 20 },
        failGold: 6
      }
    ]
  }
];

export function getChoiceScenarios(zone: ZoneId): ChoiceScenario[] {
  return CHOICE_SCENARIOS.filter(s => s.zone === zone);
}
