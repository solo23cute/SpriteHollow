/* Rainbow Egg Conservatory: live coverage, not a second catalog.

   Every value here comes from the tables that already own the game: the Prism
   families are looked up by key, the shelves are the real EGG_TIERS rows, and
   the ladder is built from the live rarity bands and tier egg pools. There are
   no generated names, dragons or egg cross-products to keep in sync. */

const RAINBOW_SHELF_KEYS = ['rainbowladder', 'elementladder', 'dragonladder'];

function rainbowTitle(value) {
  return String(value || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function rainbowName(key) {
  return (typeof ELEMENTS !== 'undefined' && ELEMENTS[key] && ELEMENTS[key].name) || key;
}

/* The six Conservatory additions are the live Prism rows themselves. This
   returns the existing rows, not a second catalog keyed by display name. */
function rainbowNewFamilies() {
  return PRISM_FAMILY_ROWS.slice();
}

function rainbowFamilyBandName(family) {
  const band = family.eggRarity || family.rarity;
  const meta = typeof TIER_EGG_META !== 'undefined' && TIER_EGG_META ? TIER_EGG_META[band] : null;
  return (meta && meta.name) || rainbowTitle(band);
}

function rainbowFamilyPrice(family) {
  return (typeof TYPE_EGG_PRICE !== 'undefined' && TYPE_EGG_PRICE[family.key]) || family.price;
}

function rainbowShelves() {
  return RAINBOW_SHELF_KEYS.map((key) => {
    const shell = typeof EGG_TIERS !== 'undefined' && EGG_TIERS ? EGG_TIERS[key] : null;
    if (!shell) return null;
    const draw = typeof eggDrawFor === 'function' ? eggDrawFor(key) : null;
    const members = ((draw && draw.table) || []).map((memberKey) => ({
      key: memberKey,
      name: rainbowName(memberKey),
      band: typeof typeEggRarity === 'function' ? typeEggRarity(memberKey) : '',
    }));
    return {
      key,
      name: shell.name,
      icon: shell.emoji || '🥚',
      price: shell.price,
      desc: shell.desc,
      members,
    };
  }).filter(Boolean);
}

let RAINBOW_TIER_CACHE = null;

function rainbowTierRows() {
  if (RAINBOW_TIER_CACHE) return RAINBOW_TIER_CACHE;
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER)
    ? RARITY_TIER_ORDER : [];
  RAINBOW_TIER_CACHE = order.map((key) => {
    const spec = typeof RARITY_SPEC !== 'undefined' && RARITY_SPEC ? RARITY_SPEC[key] || {} : {};
    const meta = typeof TIER_EGG_META !== 'undefined' && TIER_EGG_META ? TIER_EGG_META[key] || null : null;
    const species = typeof tierEggBandPool === 'function' ? tierEggBandPool(key) : [];
    const shells = typeof tierEggShells === 'function' ? tierEggShells(key) : [];
    return {
      key,
      name: spec.name || rainbowTitle(key),
      icon: spec.icon || '🥚',
      color: spec.color || '#B69CFF',
      price: Number(meta && meta.price) || 0,
      desc: (meta && meta.desc) || '',
      shells,
      species,
    };
  });
  return RAINBOW_TIER_CACHE;
}

function rainbowTierFor(key) {
  const tiers = rainbowTierRows();
  return tiers.find((tier) => tier.key === key) || tiers[0] || null;
}

function rainbowCoverage() {
  const tiers = rainbowTierRows();
  const families = typeof spriteFamilyRows === 'function' ? spriteFamilyRows() : [];
  const allSpecies = new Set(tiers.flatMap((tier) => tier.species));
  return {
    tiers: tiers.length,
    populatedTiers: tiers.filter((tier) => tier.species.length > 0).length,
    species: allSpecies.size,
    liveFamilies: families.length,
    shells: typeof EGG_TIERS !== 'undefined' && EGG_TIERS ? Object.keys(EGG_TIERS).length : 0,
    prism: rainbowNewFamilies().length,
    shelves: rainbowShelves().length,
  };
}

const RAINBOW_GUIDE = {
  id: 'rainbow',
  icon: '🌈',
  title: 'Rainbow Egg Conservatory',
  summary: 'Live coverage of every rarity band, the six playable Prism families, and the three Rainbow, Element and Dragon shelves.',
};
