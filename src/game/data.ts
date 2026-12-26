import type { Card, ChoiceScenario, EncounterEnv, EnemyTemplate, ShopItem, ZoneId } from '../types';

export const ART_FILES = {
  hero0: 'art/hero_stage0.webp',
  hero1: 'art/hero_stage1.webp',
  hero2: 'art/hero_stage2.webp',
  boar: 'art/enemy_boar.webp',
  armored_boar: 'art/enemy_armored_boar.webp',
  guard: 'art/enemy_light_guard.webp',
  giant_boar: 'art/boss_giant_boar.webp',
  slime: 'art/enemy_slime.webp',
  toxic_slime: 'art/enemy_toxic_slime.webp',
  giant_slime: 'art/boss_giant_slime.webp',
  camp: 'art/tile_camp.webp',
  trap: 'art/tile_trap.webp',
  chest: 'art/tile_chest.webp',
  shop: 'art/tile_shop.webp',
  runestone: 'art/ui_runestone.webp',
  bg_zone1: 'art/bg_zone1_tile.webp',
  bg_zone2: 'art/bg_zone2_tile.webp'
} as const;

export type ArtKey = keyof typeof ART_FILES;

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
    subtitle: 'Vildsvin, Ljus-spejare & minibossen Giant Boar',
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
    subtitle: 'Slime Blobs, Giftträsk & minibossen Giant Slime Blob',
    bgArt: 'bg_zone2',
    bossArt: 'giant_slime',
    bossName: 'Giant Slime Blob',
    bossEnvId: 'slime_cavern',
    targetStage: 2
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

const ALL_ENVIRONMENTS: readonly EncounterEnv[] = [
  ...ZONE1_ENVIRONMENTS,
  ZONE2_ENVIRONMENTS[0],
  ZONE2_ENVIRONMENTS[1]
];

export function getZoneEnvironments(zone: ZoneId): readonly EncounterEnv[] {
  return zone === 2 ? ZONE2_ENVIRONMENTS : ZONE1_ENVIRONMENTS;
}

export function getEnvById(id?: string): EncounterEnv {
  return ALL_ENVIRONMENTS.find(e => e.id === id) ?? ZONE1_ENVIRONMENTS[0];
}

export function assetUrl(relPath: string): string {
  return `${import.meta.env.BASE_URL}${relPath}`;
}

export function artUrl(key: ArtKey): string {
  return assetUrl(ART_FILES[key]);
}

export function cardElement(card: Pick<Card, 'id' | 'element'>): 'fire' | 'bolt' | 'shadow' | undefined {
  if (card.element) return card.element;
  if (card.id === 'spark' || card.id === 'lightning_rune' || card.id === 'rune_storm' || card.id === 'blood_moon_bolt') {
    return 'bolt';
  }
  if (card.id === 'shadow_bolt' || card.id === 'forbidden_fire' || card.id === 'slime_burn') {
    return 'fire';
  }
  return undefined;
}

export const STARTER_DECK: readonly Card[] = [
  { id: 'spark', name: 'Röd Gnista', type: 'attack', element: 'bolt', dmg: 4, shield: 0, heal: 0, diff: 'easy', subject: 'matte', desc: '4 skada • Blixt (slår genom sköld)', icon: '⚡' },
  { id: 'shadow_bolt', name: 'Skuggskott', type: 'attack', element: 'fire', dmg: 5, shield: 0, heal: 0, diff: 'normal', subject: 'matte', desc: '5 skada • Eld (extra mot slem)', icon: '🔥' },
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
    price: 30,
    zones: [2],
    name: 'Slem-brännare (Zon 2)',
    desc: 'Nytt kort i leken: 10 eldskada (+2 mot slem)!',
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
      desc: '10 skada • Eld (bränner slem!)',
      icon: '🔥'
    }
  },
  {
    id: 'shop_crimson_shield',
    kind: 'card',
    price: 28,
    zones: [2],
    name: 'Karmosin-sköld (Zon 2)',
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
    price: 26,
    zones: [2],
    name: 'Lila Superbrygd (Zon 2)',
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
  { id: 'shop_potion', kind: 'heal', price: 14, name: 'Lila Hälsodryck', desc: 'Återställ full HP direkt!', icon: '🧪' },
  { id: 'shop_amulet', kind: 'passive_hp', price: 26, name: 'Röd Run-amulett', desc: '+4 Max-HP för hela äventyret', icon: '💎' },
  { id: 'shop_blade', kind: 'passive_dmg', price: 30, name: 'Förbjuden Gnista', desc: '+1 extra skada på alla attackkort', icon: '🔥' }
];

export function getShopCatalogForZone(zone: ZoneId): ShopItem[] {
  return SHOP_CATALOG.filter(item => !item.zones || item.zones.includes(zone));
}

export const ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'boar',
    name: 'Vildsvin',
    hp: 13,
    gold: 14,
    isBoss: false,
    weakness: 'fire',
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
    weakness: 'bolt',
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
    weakness: 'bolt',
    moves: [
      { name: 'Ljusspjut', type: 'attack', val: 5, icon: '☀️', desc: '5 skada' },
      { name: 'Solsköld', type: 'shield', val: 4, icon: '🛡️', desc: '+4 Sköld' },
      { name: 'Förbjud magi!', type: 'attack', val: 4, icon: '⚡', desc: '4 skada' }
    ]
  }
];

export const ZONE2_ENEMY_TEMPLATES: readonly EnemyTemplate[] = [
  {
    kind: 'slime',
    name: 'Slime Blob',
    hp: 18,
    gold: 18,
    isBoss: false,
    weakness: 'fire',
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
    gold: 22,
    isBoss: false,
    weakness: 'fire',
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
    gold: 21,
    isBoss: false,
    weakness: 'bolt',
    moves: [
      { name: 'Solhugg', type: 'attack', val: 6, icon: '☀️', desc: '6 skada' },
      { name: 'Gyllene sköld', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
      { name: 'Ljusfälla', type: 'attack', val: 6, icon: '⚡', desc: '6 skada' }
    ]
  }
];

export const GIANT_BOAR_BOSS: EnemyTemplate = {
  kind: 'giant_boar',
  name: 'GIANT BOAR',
  hp: 28,
  gold: 45,
  isBoss: true,
  weakness: 'bolt',
  moves: [
    { name: 'Skogs-kross', type: 'attack', val: 6, icon: '🐗', desc: '6 skada' },
    { name: 'JÄTTERUSNING!', type: 'charge', val: 10, icon: '🚨', desc: 'Laddar 10 skada! Bryt med 2 snabba svar!' },
    { name: 'Stålborst', type: 'shield', val: 5, icon: '🛡️', desc: '+5 Sköld' },
    { name: 'Betesstorm', type: 'attack', val: 7, icon: '💥', desc: '7 skada' }
  ]
};

export const GIANT_SLIME_BOSS: EnemyTemplate = {
  kind: 'giant_slime',
  name: 'GIANT SLIME BLOB',
  hp: 38,
  gold: 65,
  isBoss: true,
  weakness: 'fire',
  moves: [
    { name: 'Jätteplask', type: 'attack', val: 7, icon: '🟢', desc: '7 skada' },
    { name: 'SYRA-TSUNAMI!', type: 'charge', val: 12, icon: '🚨', desc: 'Laddar 12 skada! Bryt med 2 snabba svar!' },
    { name: 'Slemborg', type: 'shield', val: 7, icon: '🛡️', desc: '+7 Sköld' },
    { name: 'Frätande våg', type: 'attack', val: 8, icon: '☣️', desc: '8 skada & Gift', inflictsPoison: 2 }
  ]
};

export function getEnemyTemplates(zone: ZoneId): readonly EnemyTemplate[] {
  return zone === 2 ? ZONE2_ENEMY_TEMPLATES : ENEMY_TEMPLATES;
}

export function getBossTemplate(zone: ZoneId): EnemyTemplate {
  return zone === 2 ? GIANT_SLIME_BOSS : GIANT_BOAR_BOSS;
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
        desc: 'Lätt matte • Vinst: +16 guld i tackgåva.',
        goldCost: 0,
        subject: 'matte',
        diff: 'easy',
        reward: { gold: 16 },
        failGold: 5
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
        desc: 'Klurigare matte • Vinst: +26 guld!',
        goldCost: 0,
        subject: 'matte',
        diff: 'hard',
        reward: { gold: 26 },
        failDamage: 3
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Ta lila brygden och smyg vidare',
        desc: 'Lätt svenska • Vinst: full HP & +8 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { fullHeal: true, gold: 8 },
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
        desc: 'Mellanuppgift i svenska • Vinst: +22 guld.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'normal',
        reward: { gold: 22 },
        failGold: 6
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
        desc: 'Klurigare matte • Vinst: +1 extra skada & +10 guld!',
        goldCost: 12,
        subject: 'matte',
        diff: 'hard',
        reward: { bonusDmg: 1, gold: 10 },
        failDamage: 4
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Läs runorna på grottväggen',
        desc: 'Lätt svenska • Vinst: +16 guld & +5 HP.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 16, heal: 5 },
        failGold: 5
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
        desc: 'Blandad mellanuppgift • Vinst: +34 guld & +5 HP!',
        goldCost: 10,
        subject: 'mix',
        diff: 'normal',
        reward: { gold: 34, heal: 5 },
        failDamage: 3
      },
      {
        id: 'safe',
        badge: '🛡️ Tryggt val',
        title: 'Visa honom vägen ut ur träsket',
        desc: 'Lätt svenska • Vinst: +18 guld i belöning.',
        goldCost: 0,
        subject: 'svenska',
        diff: 'easy',
        reward: { gold: 18 },
        failGold: 6
      }
    ]
  }
];

export function getChoiceScenarios(zone: ZoneId): ChoiceScenario[] {
  return CHOICE_SCENARIOS.filter(s => s.zone === zone);
}
