import type { Card, EncounterEnv, EnemyTemplate, ShopItem } from '../types';

export const ART_FILES = {
  hero0: 'art/hero_stage0.webp',
  hero1: 'art/hero_stage1.webp',
  boar: 'art/enemy_boar.webp',
  armored_boar: 'art/enemy_armored_boar.webp',
  guard: 'art/enemy_light_guard.webp',
  giant_boar: 'art/boss_giant_boar.webp',
  camp: 'art/tile_camp.webp',
  trap: 'art/tile_trap.webp',
  chest: 'art/tile_chest.webp',
  shop: 'art/tile_shop.webp',
  runestone: 'art/ui_runestone.webp',
  bg_zone1: 'art/bg_zone1_tile.webp'
} as const;

export type ArtKey = keyof typeof ART_FILES;

// Toggles switched to true as soon as the scheduled Nano Banana batch generates the files
export const READY_OPTIONAL_ART = {
  bgTile: false,
  envBackdrops: false,
  shopIcon: false,
  runestoneIcon: false
};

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

export function getEnvById(id?: string): EncounterEnv {
  return ZONE1_ENVIRONMENTS.find(e => e.id === id) ?? ZONE1_ENVIRONMENTS[0];
}

export function assetUrl(relPath: string): string {
  return `${import.meta.env.BASE_URL}${relPath}`;
}

export function artUrl(key: ArtKey): string {
  return assetUrl(ART_FILES[key]);
}

export const STARTER_DECK: readonly Card[] = [
  { id: 'spark', name: 'Röd Gnista', type: 'attack', dmg: 4, shield: 0, heal: 0, diff: 'easy', subject: 'matte', desc: '4 skada • Lätt uppgift', icon: '⚡' },
  { id: 'shadow_bolt', name: 'Skuggskott', type: 'attack', dmg: 5, shield: 0, heal: 0, diff: 'normal', subject: 'matte', desc: '5 skada • Mellanuppgift', icon: '🔥' },
  { id: 'forbidden_fire', name: 'Förbjuden Eld', type: 'attack', dmg: 7, shield: 0, heal: 0, diff: 'hard', subject: 'matte', desc: '7 skada • Klurigare uppgift', icon: '☄️' },
  { id: 'rune_shield', name: 'Runsköld', type: 'shield', dmg: 0, shield: 5, heal: 0, diff: 'easy', subject: 'matte', desc: '+5 Sköld mot fiendens kort', icon: '🛡️' },
  { id: 'shadow_cloak', name: 'Skuggmantel', type: 'shield', dmg: 2, shield: 4, heal: 0, diff: 'normal', subject: 'svenska', desc: '+4 Sköld & 2 skada', icon: '🧥' },
  { id: 'rune_mend', name: 'Lila Brygd', type: 'special', dmg: 2, shield: 0, heal: 5, diff: 'normal', subject: 'svenska', desc: '+5 HP & 2 skada', icon: '💜' }
];

export const UPGRADE_CARD: Card = {
  id: 'rune_storm',
  name: 'Röd Runstorm',
  type: 'attack',
  dmg: 8,
  shield: 2,
  heal: 0,
  diff: 'normal',
  subject: 'matte',
  desc: '8 skada & +2 Sköld!',
  icon: '🌪️'
};

export const SHOP_CATALOG: readonly ShopItem[] = [
  {
    id: 'shop_lightning',
    kind: 'card',
    price: 24,
    name: 'Blixtruna (Kort)',
    desc: 'Nytt kort i leken: 8 skada!',
    icon: '⚡',
    card: {
      id: 'lightning_rune',
      name: 'Blixtruna',
      type: 'attack',
      dmg: 8,
      shield: 0,
      heal: 0,
      diff: 'normal',
      subject: 'matte',
      desc: '8 skada • Kraftfull röd runa',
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
  { id: 'shop_potion', kind: 'heal', price: 14, name: 'Lila Hälsodryck', desc: 'Återställ full HP direkt!', icon: '🧪' },
  { id: 'shop_amulet', kind: 'passive_hp', price: 26, name: 'Röd Run-amulett', desc: '+4 Max-HP för hela äventyret', icon: '💎' },
  { id: 'shop_blade', kind: 'passive_dmg', price: 30, name: 'Förbjuden Gnista', desc: '+1 extra skada på alla attackkort', icon: '🔥' }
];

export const ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'boar',
    name: 'Vildsvin',
    hp: 13,
    gold: 14,
    isBoss: false,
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
    gold: 18,
    isBoss: false,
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
    gold: 17,
    isBoss: false,
    moves: [
      { name: 'Ljusspjut', type: 'attack', val: 5, icon: '☀️', desc: '5 skada' },
      { name: 'Solsköld', type: 'shield', val: 4, icon: '🛡️', desc: '+4 Sköld' },
      { name: 'Förbjud magi!', type: 'attack', val: 4, icon: '⚡', desc: '4 skada' }
    ]
  }
];

export const GIANT_BOAR_BOSS: EnemyTemplate = {
  kind: 'giant_boar',
  name: 'GIANT BOAR',
  hp: 28,
  gold: 45,
  isBoss: true,
  moves: [
    { name: 'Skogs-kross', type: 'attack', val: 6, icon: '🐗', desc: '6 skada' },
    { name: 'JÄTTERUSNING!', type: 'charge', val: 10, icon: '🚨', desc: 'Laddar 10 skada! Bryt med 2 snabba svar!' },
    { name: 'Stålborst', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
    { name: 'Betesstorm', type: 'attack', val: 7, icon: '💥', desc: '7 skada' }
  ]
};
