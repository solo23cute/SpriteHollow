/* Duel houses: six deck families, four public and two secret. A deck is a
   house worn at a rarity tier, so every house can be duelled at every rank.
   The daily check-in hands out one random unowned house, and the tier picker
   restyles the hand without changing what a house can do. */

const DUEL_HOUSES = [
  {
    id: 'gilded', name: 'Gilded Choir', icon: '🔔', element: 'ember', secret: false,
    lore: 'Bell-keepers who tune a bout like an anthem and bow after every round.',
    colors: ['#FFD166', '#8B5CF6'],
  },
  {
    id: 'ember', name: 'Ember Forge', icon: '🔥', element: 'ember', secret: false,
    lore: 'Forge-hands who mark each card with a coal from the first fire.',
    colors: ['#FF8A5C', '#C2410C'],
  },
  {
    id: 'frost', name: 'Frost Lattice', icon: '❄️', element: 'frost', secret: false,
    lore: 'Courtiers of the quiet cold, dealing cards that click like ice.',
    colors: ['#8BE9FF', '#2563EB'],
  },
  {
    id: 'tide', name: 'Tide Choir', icon: '💧', element: 'tide', secret: false,
    lore: 'Dock-singers who shuffle to the rhythm of the evening tide.',
    colors: ['#5EE0A0', '#0F766E'],
  },
  {
    id: 'lantern', name: 'Hollow Lanterns', icon: '🏮', element: 'tide', secret: true,
    lore: 'Secret keepers of the unlit path; their decks glow only at their own table.',
    colors: ['#FFD166', '#1F2937'],
  },
  {
    id: 'clockwork', name: 'Clockwork Choir', icon: '⏳', element: 'frost', secret: true,
    lore: 'A secret house that plays the same hand a hundred years apart.',
    colors: ['#F4C97A', '#7C3AED'],
  },
];

/* The hall's own palette. A theme only paints the table; it never changes a
   card's element or the duel's rules. */
const DUEL_THEMES = {
  gold: { name: 'Gilded', a: '#FFD166', b: '#B8860B' },
  ember: { name: 'Ember', a: '#FF8A5C', b: '#C2410C' },
  frost: { name: 'Frost', a: '#8BE9FF', b: '#2563EB' },
  tide: { name: 'Tide', a: '#5EE0A0', b: '#0F766E' },
  void: { name: 'Void', a: '#C4B5FD', b: '#312E81' },
};

const DUEL_ELEMENT_NAMES = { ember: 'Ember', frost: 'Frost', tide: 'Tide' };

function duelHouse(id) {
  return DUEL_HOUSES.find((house) => house.id === id) || null;
}

function duelTierOptions() {
  return typeof RARITY_TIER_ORDER !== 'undefined' && RARITY_TIER_ORDER.length
    ? RARITY_TIER_ORDER
    : (typeof RARITY_SPEC !== 'undefined' ? Object.keys(RARITY_SPEC) : ['common']);
}

function duelDeckFor(houseId, tierKey) {
  const house = duelHouse(houseId);
  const tier = typeof RARITY_SPEC !== 'undefined' ? RARITY_SPEC[tierKey] : null;
  if (!house || !tier) return null;
  return {
    id: house.id,
    house,
    tier: tierKey,
    tierName: tier.name,
    name: `${tier.name} ${house.name}`,
    lore: `${house.lore} Bound to ${tier.name} rank.`,
    colors: [house.colors[0], house.colors[1], tier.color || '#FFD166'],
    element: house.element,
  };
}

/* One random house per calendar day, seeded so every device sees the same
   deck and a reload cannot reroll it. */
function duelDailyHouse(date = new Date()) {
  const random = seedRandom(`duel-deck-${dayKey(date)}`);
  return DUEL_HOUSES[Math.floor(random() * DUEL_HOUSES.length)].id;
}
