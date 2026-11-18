/* Exact Sprite Puffle palettes, from assets/lumi/art/puffle-palettes.md.
   These hexes are the source of truth: the iris and every accent use them
   directly, and the body — which is baked art — is matched to the primary with
   a hue/saturation/brightness filter derived from these same colours.

   The Puffle Collection sheet sorts every puffle into a rarity tier, so each
   style carries its tier here and `LUMI_PUFFLE_TIERS` holds the tier names,
   colours and mottos printed above the sheet's columns. */

window.LUMI_PUFFLE_TIERS = {
  common:    { name: 'Common',    color: '#8FA8B8', motto: 'Every journey has a beginning' },
  uncommon:  { name: 'Uncommon',  color: '#4FD07A', motto: 'Nature grows brighter together' },
  rare:      { name: 'Rare',      color: '#4FB8FF', motto: 'Beyond the ordinary' },
  epic:      { name: 'Epic',      color: '#A66BFF', motto: 'Magic takes new forms' },
  legendary: { name: 'Legendary', color: '#FFC529', motto: 'Lights the way' },
  mythic:    { name: 'Mythic',    color: '#FF6FA8', motto: 'Born from legends' },
  secret:    { name: 'Secret',    color: '#8CE8FF', motto: 'A once in a lifetime miracle' },
  /* Filled by lumi-elements.js: one style per elemental type. */
  elemental: { name: 'Elemental', color: '#7AF0D0', motto: 'One form for every element' },
};

window.LUMI_PUFFLE_TIER_KEYS = Object.keys(window.LUMI_PUFFLE_TIERS);

window.LUMI_PUFFLE_VARIANTS = {
  common: {
    tier: 'common',
    name: 'Common Puffle', theme: 'Young forest spirit, bright spring colors, cheerful beginner companion.',
    primary: '#7FD36C', secondary: '#A6E887', belly: '#D8F7B5', ear: '#B9F19F',
    iris: '#39B54A', eyeShadow: '#1F6E2B', leaf: '#4CAF50', leafGlow: '#5FE36A', pads: '#EAAE8A',
  },
  forest_sprout: {
    tier: 'common',
    name: 'Forest Sprout Puffle', theme: 'Painted by the collection sheet: leafy green fur with a blossom in the crest.',
    primary: '#5FC24B', secondary: '#9BE07A', belly: '#DFF8BE', ear: '#B4EA8F',
    iris: '#2F8F3C', eyeShadow: '#17501F', leaf: '#3E9B33', leafGlow: '#7FE05A', pads: '#E9A57F',
  },
  cloud_puff: {
    tier: 'common',
    name: 'Cloud Puff Puffle', theme: 'Painted by the collection sheet: soft cloud-white fur with a sunlit blue eye.',
    primary: '#EAF3FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#D7E9FF',
    iris: '#6FA8E8', eyeShadow: '#2E5B8C', leaf: '#BBD8F5', leafGlow: '#EAF6FF', pads: '#F2D7DE',
  },
  blossom: {
    tier: 'uncommon',
    name: 'Blossom Puffle', theme: 'Painted by the collection sheet: cherry-blossom pink fur crowned in petals.',
    primary: '#FF9ECB', secondary: '#FFC9E3', belly: '#FFF0F7', ear: '#FFD6EA',
    iris: '#E75FA5', eyeShadow: '#8C2B5F', leaf: '#F47BB8', leafGlow: '#FFC2E2', pads: '#FFD9E6',
  },
  frost: {
    tier: 'uncommon',
    name: 'Frost Puffle', theme: 'Frozen spirit of the winter woods, rime on every leaf.', derived: true,
    primary: '#A9E4FF', secondary: '#DDF4FF', belly: '#F2FBFF', ear: '#C8EEFF',
    iris: '#5FD8FF', eyeShadow: '#1F6E9B', leaf: '#8BD9F2', leafGlow: '#D6F6FF', pads: '#FFDDEB',
  },
  crystal: {
    tier: 'rare',
    name: 'Crystal Puffle', theme: 'Painted by the collection sheet: pale crystal fur with a shard crest of ice.',
    primary: '#8FE9FF', secondary: '#E6FFFF', belly: '#F7FFFF', ear: '#CFF6FF',
    iris: '#7FB8FF', eyeGlow: '#C9F4FF', leaf: '#A9E3F7', leafGlow: '#E8FFFF', pads: '#FFD9EF',
  },
  moonlight: {
    tier: 'rare',
    name: 'Moonlight Puffle', theme: 'Painted by the collection sheet: silver-lilac fur under a crescent moon.',
    primary: '#BFC9F5', secondary: '#E8EDFF', belly: '#F7F9FF', ear: '#D6DDFF',
    iris: '#8FA8FF', eyeGlow: '#C9D6FF', leaf: '#A9B6F0', leafGlow: '#E4EAFF', pads: '#FFDDE8',
  },
  rare: {
    tier: 'rare',
    name: 'Rare Puffle', theme: 'Mystic woodland sprite, magical turquoise energy.',
    primary: '#46D8AB', secondary: '#8BF2D4', belly: '#CFFFF3', ear: '#AAFCEC',
    iris: '#00FFD5', eyeShadow: '#007D70', leaf: '#00D7A4', leafGlow: '#00F7C4', pads: '#FFC7B3',
  },
  epic: {
    tier: 'epic',
    name: 'Epic Puffle', theme: 'Arcane forest familiar with glowing magical aura.',
    primary: '#7D6CFF', secondary: '#B897FF', belly: '#D9CCFF', ear: '#EEE5FF',
    iris: '#C294FF', eyeShadow: '#4B2497', leaf: '#9B6DFF', leafGlow: '#D9B6FF', pads: '#FFBEDD',
  },
  galaxy: {
    tier: 'epic',
    name: 'Galaxy Puffle', theme: 'Painted by the collection sheet: violet nebula fur scattered with stars.',
    primary: '#6B4BD6', secondary: '#C77BFF', belly: '#E2C6FF', ear: '#9F7BFF',
    iris: '#FF7BE5', eyeGlow: '#FFB8F2', leaf: '#8A5BFF', leafGlow: '#E3B8FF', pads: '#FFC2E8',
  },
  spirit_guardian: {
    tier: 'epic',
    name: 'Spirit Guardian Puffle', theme: 'Painted by the collection sheet: lavender-white fur beneath a golden halo.',
    primary: '#E9E4FF', secondary: '#FFFFFF', belly: '#F7F4FF', ear: '#D9D1FF',
    iris: '#9B7BFF', eyeGlow: '#EDE6FF', leaf: '#C9B8FF', leafGlow: '#F2ECFF', pads: '#FFE0F2',
    gold: '#F7D774',
  },
  legendary: {
    tier: 'legendary',
    name: 'Legendary Puffle', theme: 'Royal guardian of Sprite Hollow forests.',
    primary: '#FFD74F', secondary: '#FFF0AA', belly: '#FFF7D6', ear: '#FFF5C8',
    iris: '#FFB800', eyeShadow: '#9D6800', leaf: '#F2C230', leafGlow: '#FFF5B8', pads: '#FFD1A8',
    crown: '#FFE57A', gold: '#FFC107',
  },
  golden_guardian: {
    tier: 'legendary',
    name: 'Golden Guardian Puffle', theme: 'Painted by the collection sheet: radiant gold fur and a ring of holy light.',
    primary: '#FFCE5C', secondary: '#FFF2B8', belly: '#FFF9DF', ear: '#FFE9A3',
    iris: '#FFB020', eyeGlow: '#FFF0B0', leaf: '#F3C23A', leafGlow: '#FFF6C2', pads: '#FFD9A8',
    gold: '#FFC107',
  },
  aurora: {
    tier: 'legendary',
    name: 'Aurora Puffle', theme: 'Painted by the collection sheet: shifting mint and violet fur like a night sky ribbon.',
    primary: '#7BF3D0', secondary: '#B8A8FF', belly: '#E6FFF7', ear: '#A8F2E4',
    iris: '#59E0FF', eyeGlow: '#B8FFF0', leaf: '#6FE8C2', leafGlow: '#CFFFE8', pads: '#FFD9F0',
  },
  mythic: {
    tier: 'mythic',
    name: 'Mythic Puffle', theme: 'Ancient celestial deity of nature and spirit magic.',
    primary: '#00FFF7', secondary: '#A8FFFF', belly: '#EFFFFF', ear: '#D9FFFF',
    iris: '#FFFFFF', innerGlow: '#84FFFF', outerGlow: '#00FFF7',
    leaf: '#4FFFFF', leafGlow: '#A9FFFF', pads: '#FFE6FF',
  },
  celestial_hollow: {
    tier: 'mythic',
    name: 'Celestial Hollow Puffle', theme: 'Painted by the collection sheet: white star-fur held in a ring of starlight.',
    primary: '#CFE8FF', secondary: '#FFFFFF', belly: '#F2FAFF', ear: '#BFE0FF',
    iris: '#79D6FF', eyeGlow: '#E8FBFF', leaf: '#A8D8FF', leafGlow: '#E8F7FF', pads: '#FFE4FF',
    gold: '#FFE28A',
  },
  eclipse: {
    tier: 'mythic',
    name: 'Eclipse Puffle', theme: 'Painted by the collection sheet: split day-and-night fur with a sun corona.',
    primary: '#4A3A78', secondary: '#C7A9FF', belly: '#DCCBFF', ear: '#7B65B8',
    iris: '#FFC24B', eyeGlow: '#FFE8A8', leaf: '#8C6BFF', leafGlow: '#D8B8FF', pads: '#E8B8FF',
    gold: '#FFCF6A',
  },
  shadow: {
    tier: 'secret',
    name: 'Shadow Puffle', theme: 'Corrupted shadow spirit from the Hollow Void.', secret: true,
    primary: '#1F1F2E', secondary: '#363650', belly: '#4B4B75', ear: '#5A5A8C',
    iris: '#FF006A', eyeGlow: '#FF59A8', leaf: '#8F00FF', leafGlow: '#E53CFF', pads: '#A882FF',
  },
  celestial: {
    tier: 'secret',
    name: 'Celestial Puffle', theme: 'Cosmic guardian spirit born from the World Tree.', secret: true,
    primary: '#FFFFFF', secondary: '#F4F7FF', belly: '#EAF8FF', ear: '#DDF7FF',
    iris: '#6EF5FF', eyeGlow: '#FFFFFF', leaf: '#A9FFFF', leafGlow: '#E8FFFF', pads: '#FFDFFF',
  },
  prime: {
    tier: 'secret',
    name: 'Sprite Hollow Prime', theme: 'Painted by the collection sheet: the once-in-a-lifetime prismatic guardian.', secret: true, rainbow: true,
    primary: '#B18CFF', secondary: '#FFD1F0', belly: '#FFFFFF', ear: '#C9E8FF',
    iris: '#8CFFF2', eyeGlow: '#FFFFFF', leaf: '#FFB3E6', leafGlow: '#FFFFFF', pads: '#FFE0FF',
    gold: '#FFF2B8',
  },
};

/* Tier order first, then sheet order inside each tier, so every picker reads
   the collection top to bottom. Run again whenever a later file adds styles. */
window.lumiPuffleSortKeys = function lumiPuffleSortKeys() {
  const rank = (key) => {
    const tier = window.LUMI_PUFFLE_VARIANTS[key].tier || 'common';
    const index = window.LUMI_PUFFLE_TIER_KEYS.indexOf(tier);
    return index < 0 ? 0 : index;
  };
  /* Hidden styles belong to a species and never appear as pickable options. */
  return Object.keys(window.LUMI_PUFFLE_VARIANTS)
    .filter((key) => !window.LUMI_PUFFLE_VARIANTS[key].hidden)
    .sort((a, b) => rank(a) - rank(b));
};
window.LUMI_PUFFLE_VARIANT_KEYS = window.lumiPuffleSortKeys();

window.lumiPufflePalette = function lumiPufflePalette(key) {
  return window.LUMI_PUFFLE_VARIANTS[key] || window.LUMI_PUFFLE_VARIANTS.common;
};

/* The tier a style belongs to, with its name, colour and motto. */
window.lumiPuffleTierOf = function lumiPuffleTierOf(key) {
  const style = window.LUMI_PUFFLE_VARIANTS[key];
  const tierKey = (style && style.tier) || 'common';
  const tier = window.LUMI_PUFFLE_TIERS[tierKey];
  return tier ? { key: tierKey, ...tier } : { key: 'common', ...window.LUMI_PUFFLE_TIERS.common };
};

/* Styles grouped by tier, in the sheet's column order. */
window.lumiPuffleTierGroups = function lumiPuffleTierGroups() {
  return window.LUMI_PUFFLE_TIER_KEYS
    .map((key) => ({
      tier: { key, ...window.LUMI_PUFFLE_TIERS[key] },
      keys: window.LUMI_PUFFLE_VARIANT_KEYS.filter((styleKey) => window.lumiPuffleTierOf(styleKey).key === key),
    }))
    .filter((group) => group.keys.length);
};

/* Hue, saturation and luminance of a hex colour. */
window.lumiHslOfHex = function lumiHslOfHex(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length < 6) return { h: 0, s: 0, l: 0.5 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
};

/* The sheets are drawn in the common green, so a variant is a rotation away
   from that reference: the body filter is derived, never hard-coded. */
window.lumiPuffleTint = function lumiPuffleTint(key) {
  const base = window.lumiHslOfHex(window.LUMI_PUFFLE_VARIANTS.common.primary);
  const target = window.lumiHslOfHex(window.lumiPufflePalette(key).primary);
  const hue = ((target.h - base.h + 540) % 360) - 180;
  const sat = Math.max(0.35, Math.min(1.7, target.s / Math.max(0.05, base.s)));
  const bright = Math.max(0.55, Math.min(1.4, (0.5 + target.l) / (0.5 + base.l)));
  return { hue: Math.round(hue), sat, bright };
};
