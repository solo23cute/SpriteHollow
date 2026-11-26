/* Sprite Muffles: the second native species of the Hollow.

   Where a Puffle is a round ember of one element, a Muffle is a spirit-creature
   that wears a whole clan's culture: nine clans, each with its own palette,
   markings, homes, traditions, signature ability and a three-rung skill ladder.
   Three breeds per clan (27 in all) give every clan a common face, an adept and
   a keeper, so a clan reads as a culture rather than a single recoloured mascot.

   Rows use the same shape as SPRITE_PUFFLE_FAMILY on purpose: one registration
   pass gives them species entries, egg prices, gene powers, Titan names, scene
   rosters and family sheets, so Muffles are hatchable, placeable and visible
   without a second creature system. Colours come from RARITY_SPEC at the bottom
   of this file, never from a literal in a row. */

const MUFFLE_CLANS = [
  {
    id: 'starfall',
    name: 'Starfall',
    icon: '🌠',
    colors: ['cosmic blue', 'violet', 'silver', 'white'],
    palette: { primary: '#5B6BFF', secondary: '#B7A6FF', belly: '#EEF3FF', ear: '#8F9BFF', iris: '#8EEBFF', eyeShadow: '#2A1E5C', leaf: '#9A8CFF', leafGlow: '#DCD6FF', pads: '#C9D4FF' },
    world: 'Starfall Basin',
    habitats: ['skyisles', 'night'],
    markings: 'Tiny constellation freckles and a sparkle of loose stardust in the fur.',
    traits: [
      { name: 'Sparkling star fur', icon: '✨' },
      { name: 'Constellation markings', icon: '🌌' },
      { name: 'Stardust trail', icon: '💫' },
      { name: 'Curious explorer', icon: '🔭' },
    ],
    culture: 'Starfall clans keep wish-maps. Every kit is given a blank card at birth and a single star to copy onto it, and by the time it is grown the card is a private sky of everything it has seen from above.',
    ability: 'star_dash',
    skill: 'constellation_map',
    skills: [
      { name: 'Sky Chart', icon: '🗺️', level: 1, blurb: 'Reads the night sky for direction, so it never loses the way home.' },
      { name: 'Wishfall', icon: '🌠', level: 15, blurb: 'Catches a falling star and spends it on extra XP for the next lesson.' },
      { name: 'Constellation Crown', icon: '👑', level: 35, blurb: 'Draws its whole clan’s star map at once, buffing the party’s luck.' },
    ],
  },
  {
    id: 'emberheart',
    name: 'Emberheart',
    icon: '🔥',
    colors: ['crimson', 'orange', 'gold'],
    palette: { primary: '#FF5A3C', secondary: '#FFB05C', belly: '#FFE6C7', ear: '#FF8A5C', iris: '#FFE07A', eyeShadow: '#5C1408', leaf: '#FF9E3D', leafGlow: '#FFD79A', pads: '#FFC0A0' },
    world: 'Emberfall Ridge',
    habitats: ['ember', 'emberfall'],
    markings: 'Glowing ember fluff along the spine and firefly sparks that hang in the air behind it.',
    traits: [
      { name: 'Glowing ember fluff', icon: '🪔' },
      { name: 'Firefly sparks', icon: '✨' },
      { name: 'Brave to a fault', icon: '🛡️' },
      { name: 'Warm sleeper', icon: '🔥' },
    ],
    culture: 'Emberheart clans bank their clan-fire in a shared hearth and never let it go out. A Muffle leaving home carries one coal in a clay shell, and returning that coal to the hearth is the closest thing the clan has to a wedding.',
    ability: 'flame_burst',
    skill: 'ember_lantern',
    skills: [
      { name: 'Coal Carry', icon: '🪨', level: 1, blurb: 'Keeps a coal warm all day, so hunger fades slower on long walks.' },
      { name: 'Forge Song', icon: '🎶', level: 15, blurb: 'Hums the forge rhythm and hardens its own resolve before a duel.' },
      { name: 'Hearth Eternal', icon: '🏮', level: 35, blurb: 'The clan-fire answers: night outings pay extra coins.' },
    ],
  },
  {
    id: 'bloomtail',
    name: 'Bloomtail',
    icon: '🌸',
    colors: ['pink', 'mint', 'lavender', 'peach'],
    palette: { primary: '#FF9CC8', secondary: '#A8F0C6', belly: '#FFF4FA', ear: '#FFC2DD', iris: '#7BE3A8', eyeShadow: '#7A2B4E', leaf: '#B8F0B0', leafGlow: '#E8FFE0', pads: '#FFD9E8' },
    world: 'Petal Grove',
    habitats: ['grove', 'sakura'],
    markings: 'Floral ears and a tail that opens into five soft petals when it is pleased.',
    traits: [
      { name: 'Floral ears', icon: '🌷' },
      { name: 'Petal-shaped tail', icon: '🌺' },
      { name: 'Peaceful', icon: '🕊️' },
      { name: 'Deeply social', icon: '🤝' },
    ],
    culture: 'Bloomtail clans garden in circles. Each ring is planted by a different family and no one waters another family’s ring without asking, which is the whole of their law and most of their gossip.',
    ability: 'healing_bloom',
    skill: 'petal_ward',
    skills: [
      { name: 'Root Share', icon: '🌱', level: 1, blurb: 'Shares a root with a friend, so both recover faster.' },
      { name: 'Petal Compress', icon: '🩹', level: 15, blurb: 'A petal poultice that eases exhaustion after a long day.' },
      { name: 'Circle in Bloom', icon: '🌼', level: 35, blurb: 'Every ring opens at once, healing the whole party between duels.' },
    ],
  },
  {
    id: 'crystalcrest',
    name: 'Crystalcrest',
    icon: '💎',
    colors: ['aqua', 'cyan', 'sapphire', 'diamond white'],
    palette: { primary: '#5FE3F0', secondary: '#BFEFFF', belly: '#F2FEFF', ear: '#9AEDF7', iris: '#4FD2FF', eyeShadow: '#0E3A55', leaf: '#8FF0F5', leafGlow: '#DFFFFF', pads: '#C8F5FF' },
    world: 'Prism Caverns',
    habitats: ['crystal', 'prismcaverns'],
    markings: 'Gemstone fur accents and two reflective horns that throw colour across a room.',
    traits: [
      { name: 'Gemstone accents', icon: '🔷' },
      { name: 'Reflective crystal horns', icon: '🦄' },
      { name: 'Collects shiny things', icon: '🪙' },
      { name: 'Proud of its hoard', icon: '🏆' },
    ],
    culture: 'Crystalcrest clans sort their treasure by the sound it makes when tapped, not by value. A cracked bead that rings true outranks a whole sapphire that thuds, and arguing about this is the clan’s favourite sport.',
    ability: 'prism_shield',
    skill: 'gem_ledger',
    skills: [
      { name: 'Gem Ledger', icon: '📒', level: 1, blurb: 'Keeps the hoard’s books, so every game pays a little more.' },
      { name: 'Facet Cut', icon: '🔪', level: 15, blurb: 'Cuts a facet fine enough to sharpen its own focus.' },
      { name: 'Cavern Choir', icon: '🎼', level: 35, blurb: 'The whole cave rings in tune and shields the party.' },
    ],
  },
  {
    id: 'hollowshade',
    name: 'Hollowshade',
    icon: '🌑',
    colors: ['indigo', 'black', 'violet'],
    palette: { primary: '#3A2F6E', secondary: '#7A5CC4', belly: '#C9BEF0', ear: '#54418F', iris: '#C9A6FF', eyeShadow: '#140E28', leaf: '#6A54A8', leafGlow: '#B9A0E8', pads: '#8A76C9' },
    world: 'The Shadow Veil',
    habitats: ['shadowveil', 'night'],
    markings: 'A shadowy glow at the edges of the coat and two wisps that orbit without ever landing.',
    traits: [
      { name: 'Shadowy glow', icon: '🕯️' },
      { name: 'Floating wisps', icon: '🌫️' },
      { name: 'Mysterious', icon: '🔮' },
      { name: 'Quietly wise', icon: '📚' },
    ],
    culture: 'Hollowshade clans speak in half-sentences and consider a finished sentence slightly rude. Their histories are sung as gaps — what was left out matters as much as what was said — and a Muffle who explains itself fully is assumed to be lying.',
    ability: 'shadow_slip',
    skill: 'wisp_whisper',
    skills: [
      { name: 'Wisp Whisper', icon: '🫧', level: 1, blurb: 'The wisps carry small worries away, so joy fades slower.' },
      { name: 'Gap Reading', icon: '📖', level: 15, blurb: 'Reads what is missing from a room and learns from it.' },
      { name: 'Veil Chorus', icon: '🌌', level: 35, blurb: 'The whole veil sings the clan’s history, steadying the party.' },
    ],
  },
  {
    id: 'slimesplash',
    name: 'Slimesplash',
    icon: '💧',
    colors: ['neon green', 'teal', 'blue'],
    palette: { primary: '#5CF07A', secondary: '#3FD8C8', belly: '#E9FFEF', ear: '#8CF5A0', iris: '#2FE0D0', eyeShadow: '#0C4038', leaf: '#4FE08C', leafGlow: '#CFFFE0', pads: '#B6F5C8' },
    world: 'Marsh of Small Springs',
    habitats: ['tide', 'bloomroot'],
    markings: 'A bouncy jelly-fluff coat and a ring of water droplets that floats around it in slow orbit.',
    traits: [
      { name: 'Jelly-fluff coat', icon: '🫧' },
      { name: 'Floating droplets', icon: '💧' },
      { name: 'Fun-loving', icon: '🎉' },
      { name: 'Endlessly energetic', icon: '⚡' },
    ],
    culture: 'Slimesplash clans hold splash contests that have no judges and no end. The only recorded rule is that a Muffle who lands a perfect circle gets to name the next spring, and the names are almost always terrible.',
    ability: 'splash_bounce',
    skill: 'spring_tide',
    skills: [
      { name: 'Spring Step', icon: '🌊', level: 1, blurb: 'Bounces off springwater and burns less energy doing it.' },
      { name: 'Droplet Choir', icon: '🎵', level: 15, blurb: 'The orbiting droplets ring in rhythm and lift the mood.' },
      { name: 'Perfect Circle', icon: '⭕', level: 35, blurb: 'Lands the perfect splash and names a spring: big coin bonus.' },
    ],
  },
  {
    id: 'thunderpaw',
    name: 'Thunderpaw',
    icon: '⚡',
    colors: ['electric yellow', 'blue', 'white'],
    palette: { primary: '#FFE14D', secondary: '#7FD0FF', belly: '#FFFBE0', ear: '#FFEE9A', iris: '#4CC8FF', eyeShadow: '#3A2E00', leaf: '#FFE86A', leafGlow: '#FFFBCC', pads: '#FFF0A8' },
    world: 'Storm Peaks',
    habitats: ['thundercloud', 'aurora'],
    markings: 'Lightning-shaped fur patterns along the flanks and a soft crackle that follows every hop.',
    traits: [
      { name: 'Lightning fur patterns', icon: '⚡' },
      { name: 'Crackling aura', icon: '🌩️' },
      { name: 'Competitive', icon: '🏁' },
      { name: 'Very fast', icon: '💨' },
    ],
    culture: 'Thunderpaw clans race the storm and lose on purpose. A clan that outruns the thunder is thought to be showing off, so the winner always slows at the last ridge and lets the weather take it — then brags about almost winning for a year.',
    ability: 'bolt_rush',
    skill: 'storm_chase',
    skills: [
      { name: 'Storm Chase', icon: '🌪️', level: 1, blurb: 'Runs the front edge of a storm and comes back sharper.' },
      { name: 'First Strike', icon: '🥇', level: 15, blurb: 'Always acts first in a duel, and lands more criticals.' },
      { name: 'Last Ridge', icon: '⛰️', level: 35, blurb: 'Slows at the ridge and lets the storm pass: huge XP payout.' },
    ],
  },
  {
    id: 'aurora',
    name: 'Aurora',
    icon: '🌈',
    colors: ['rainbow gradient', 'cyan', 'pink', 'violet'],
    palette: { primary: '#8CF0FF', secondary: '#FF9CD8', belly: '#F2FFFD', ear: '#B8F5FF', iris: '#C9A6FF', eyeShadow: '#22305C', leaf: '#A0E8FF', leafGlow: '#E0FFFF', pads: '#D8F5FF' },
    world: 'Aurora Vale',
    habitats: ['aurora', 'auroraglacier'],
    markings: 'Colour-shifting fur that turns from cyan to violet as it moves, trailing ribbons of light.',
    traits: [
      { name: 'Colour-shifting fur', icon: '🎨' },
      { name: 'Aurora ribbons', icon: '🌌' },
      { name: 'Rarely seen', icon: '👀' },
      { name: 'Deeply magical', icon: '✨' },
    ],
    culture: 'Aurora clans appear only when the sky is already lit. They keep no houses and no records, and a sighting is considered a message rather than an encounter — which is why every keeper who has met one tells the story slightly differently.',
    ability: 'aurora_blessing',
    skill: 'prism_veil',
    skills: [
      { name: 'Sky Loom', icon: '🧵', level: 1, blurb: 'Weaves a ribbon of light that keeps the party’s spirits up.' },
      { name: 'Colour Turn', icon: '🎨', level: 15, blurb: 'Shifts its coat to match the moment and gains extra XP.' },
      { name: 'Vale Chorus', icon: '🌈', level: 35, blurb: 'Calls the whole vale’s light down at once: a party-wide blessing.' },
    ],
  },
  {
    id: 'lanternmere',
    name: 'Lanternmere',
    icon: '🏮',
    colors: ['amber', 'teal', 'cream'],
    palette: { primary: '#F5A742', secondary: '#7FD8C8', belly: '#FFF6E4', ear: '#FFC46A', iris: '#8FE9D8', eyeShadow: '#4A2A08', leaf: '#FFB24D', leafGlow: '#FFE6B8', pads: '#E08B2A', gold: '#FFD37A' },
    world: 'Lanternmere',
    habitats: ['grove', 'night'],
    markings: 'A lantern-shaped blaze on the brow and a fringe of tiny candle flames along the tail.',
    traits: [
      { name: 'Lantern blaze', icon: '🏮' },
      { name: 'Candle tail', icon: '🕯️' },
      { name: 'Night keeper', icon: '🌙' },
      { name: 'Hospitable', icon: '🫖' },
    ],
    culture: 'Lanternmere is the one kingdom the three native lineages share. Its clan keeps the hearth that the Lanternmoth puffles sleep beside, that the Wickbearers carry between villages and that the Lanternmere ruffles hold court around. A Muffle born here is taught to trim a wick before it is taught to speak its own name.',
    ability: 'lantern_gleam',
    skill: 'hearthlight',
    skills: [
      { name: 'Wick Trim', icon: '✂️', level: 1, blurb: 'Keeps every wick in the hall the right length, so the light never spits.' },
      { name: 'Hearth Watch', icon: '🔥', level: 15, blurb: 'Banks the fire for a whole night and wakes with it still breathing.' },
      { name: 'Lantern Court', icon: '🏮', level: 35, blurb: 'Opens the kingdom’s doors at dusk: a party-wide light for the road.' },
    ],
  },
];

const SPRITE_MUFFLE_CLAN_BY_ID = MUFFLE_CLANS.reduce((map, clan) => {
  map[clan.id] = clan;
  return map;
}, {});

const MUFFLE_ROW = (clanId, key, name, short, icon, rarity, rarityLabel, stars, style, habitatLabel, likes, price, titan, personality, lore, gene, traits, locked, favoriteToy) => ({
  key, element: key, name, short, icon,
  tier: rarity, rarity, rarityLabel, stars, color: null,
  puffleElement: SPRITE_MUFFLE_CLAN_BY_ID[clanId].name,
  clan: clanId, speciesName: 'Sprite Muffle', speciesLabel: 'SPRITE MUFFLE CLAN',
  habitatLabel, habitats: SPRITE_MUFFLE_CLAN_BY_ID[clanId].habitats.slice(),
  likes, price, titan,
  style, personality, lore,
  stats: {
    fluffiness: Math.min(100, 62 + stars * 6),
    cuddliness: Math.min(100, 60 + stars * 6),
    magic: Math.min(100, 55 + stars * 8),
    joy: Math.min(100, 64 + stars * 5),
    luck: Math.min(100, 50 + stars * 7),
  },
  gene,
  traits,
  locked,
  favoriteToy,
  abilities: [SPRITE_MUFFLE_CLAN_BY_ID[clanId].ability, null],
});

const SPRITE_MUFFLE_FAMILY = [
  /* ---- Starfall: cosmic blue, violet, silver ---- */
  MUFFLE_ROW('starfall', 'sm_starfall', 'Starfall Muffle', 'Starfall', '🌠', 'rare', 'Rare', 3,
    { primary: '#5B6BFF', secondary: '#B7A6FF', belly: '#EEF3FF', ear: '#8F9BFF', iris: '#8EEBFF', eyeShadow: '#2A1E5C', leaf: '#9A8CFF', leafGlow: '#DCD6FF', pads: '#C9D4FF' },
    'Starfall Basin', 'Comet Crumb', 120, 'Starfall Piercer',
    ['🌠 Curious', '🌌 Dreamy', '🔭 Watchful', '✨ Patient'],
    'A Starfall Muffle carries a sky it has never seen in its freckles. It hatches already looking up, and the first thing it does on solid ground is check whether the stars followed it.',
    { name: 'Stardust Trail', icon: '💫', desc: 'Leaves stardust that pays 5 extra game coins and 10% more XP.', effect: { gameCoins: 5, xpMod: 1.1 } },
    [{ name: 'Wish Fret', icon: '⭐', level: 1, bond: 0 }, { name: 'Sky Chart', icon: '🗺️', level: 5, bond: 10 }, { name: 'Comet Nap', icon: '☄️', level: 12, bond: 30 }, { name: 'Stardust Coat', icon: '✨', level: 20, bond: 60 }],
    [{ name: 'Wishfall', icon: '🌠', level: 30, bond: 0 }, { name: 'Constellation Crown', icon: '👑', level: 45, bond: 90 }],
    'Plush Star'),
  MUFFLE_ROW('starfall', 'sm_starfall_comet', 'Comet Tuft Muffle', 'Comet Tuft', '☄️', 'epic', 'Epic', 4,
    { primary: '#6C5BFF', secondary: '#C9B6FF', belly: '#F4F1FF', ear: '#9E8CFF', iris: '#A8F0FF', eyeShadow: '#241A52', leaf: '#B0A0FF', leafGlow: '#E8E0FF', pads: '#D8CCFF' },
    'Comet Ridge', 'Stardrop Tart', 150, 'Comet Tuft Titan',
    ['☄️ Bold', '🌠 Restless', '💫 Showy', '🔭 Yearning'],
    'The Comet Tuft breed chases falling things. It will sprint at a meteor shower, leap at a tossed coin, and sit very still for an hour afterwards pretending it meant to do that.',
    { name: 'Comet Chase', icon: '☄️', desc: 'Catches falling things: night games pay 6 coins and crits land 6% more.', effect: { nightCoins: 6, xpMod: 1.08 } },
    [{ name: 'Tail Fizz', icon: '💫', level: 1, bond: 0 }, { name: 'Meteor Hop', icon: '☄️', level: 5, bond: 10 }, { name: 'Sky Chart', icon: '🗺️', level: 12, bond: 30 }, { name: 'Comet Wake', icon: '🌠', level: 20, bond: 60 }],
    [{ name: 'Wishfall', icon: '🌠', level: 30, bond: 0 }, { name: 'Constellation Crown', icon: '👑', level: 45, bond: 90 }],
    'Plush Star'),
  MUFFLE_ROW('starfall', 'sm_starfall_crown', 'Constellation Crown Muffle', 'Constellation Crown', '🌌', 'legendary', 'Legendary', 5,
    { primary: '#3E4BFF', secondary: '#E4D8FF', belly: '#FFFFFF', ear: '#7F8CFF', iris: '#C8F4FF', eyeShadow: '#1B1244', leaf: '#8C7CFF', leafGlow: '#F0EAFF', pads: '#DCD4FF' },
    'Starfall Basin', 'Wishfruit', 185, 'Constellation Crown Titan',
    ['🌌 Vast', '👑 Serene', '✨ Ancient', '🔭 Knowing'],
    'Only a few Starfall Muffles ever grow a full constellation across their brow, and the clan treats it as a living star chart rather than a rank. Keepers have been known to write to these Muffles for advice about the weather.',
    { name: 'Sky Atlas', icon: '🌌', desc: 'Holds a whole sky: XP 14%, bond 10% and 8 bonus night coins.', effect: { xpMod: 1.14, bondMod: 1.1, nightCoins: 8 } },
    [{ name: 'Star Fret', icon: '⭐', level: 1, bond: 0 }, { name: 'Sky Chart', icon: '🗺️', level: 5, bond: 10 }, { name: 'Orbit Step', icon: '🪐', level: 12, bond: 30 }, { name: 'Atlas Mind', icon: '📖', level: 20, bond: 60 }],
    [{ name: 'Wishfall', icon: '🌠', level: 30, bond: 0 }, { name: 'Constellation Crown', icon: '👑', level: 45, bond: 90 }],
    'Plush Star'),

  /* ---- Emberheart: crimson, orange, gold ---- */
  MUFFLE_ROW('emberheart', 'sm_emberheart', 'Emberheart Muffle', 'Emberheart', '🔥', 'uncommon', 'Uncommon', 2,
    { primary: '#FF5A3C', secondary: '#FFB05C', belly: '#FFE6C7', ear: '#FF8A5C', iris: '#FFE07A', eyeShadow: '#5C1408', leaf: '#FF9E3D', leafGlow: '#FFD79A', pads: '#FFC0A0' },
    'Emberfall Ridge', 'Hearth Bun', 100, 'Emberheart Sentinel',
    ['🔥 Brave', '🪔 Loyal', '✨ Sparky', '🍞 Warm'],
    'An Emberheart Muffle runs warmer than the room it is in. It will sit on a cold friend without asking, which the clan considers both first aid and good manners.',
    { name: 'Banked Coal', icon: '🪨', desc: 'Hunger fades 10% slower and every pet bonds 12% faster.', effect: { hungerMod: 0.9, petBond: 1.12 } },
    [{ name: 'Coal Carry', icon: '🪨', level: 1, bond: 0 }, { name: 'Warm Nap', icon: '🔥', level: 5, bond: 10 }, { name: 'Ash Coat', icon: '🌫️', level: 12, bond: 30 }, { name: 'Hearth Bond', icon: '💗', level: 20, bond: 60 }],
    [{ name: 'Forge Song', icon: '🎶', level: 30, bond: 0 }, { name: 'Hearth Eternal', icon: '🏮', level: 45, bond: 90 }],
    'Warm Biscuit'),
  MUFFLE_ROW('emberheart', 'sm_emberheart_cinder', 'Cinderheart Muffle', 'Cinderheart', '🪔', 'rare', 'Rare', 3,
    { primary: '#FF7A3C', secondary: '#FFC46A', belly: '#FFEED2', ear: '#FF9E6C', iris: '#FFE88A', eyeShadow: '#6A1A08', leaf: '#FFB04D', leafGlow: '#FFE0AE', pads: '#FFD0B0' },
    'Cinder Walk', 'Ash Cake', 120, 'Cinderheart Titan',
    ['🪔 Steady', '🔥 Fierce', '✨ Glowing', '🛡️ Protective'],
    'Cinderhearts are the clan’s couriers. They walk the ash paths between hearths at night, carrying coals in their cheeks, and arrive with their fur singed into little stars.',
    { name: 'Ash Messenger', icon: '🪔', desc: 'Tasks pay 5 extra coins and gifts arrive 15% sooner.', effect: { taskCoins: 5, giftSpeed: 1.15 } },
    [{ name: 'Coal Carry', icon: '🪨', level: 1, bond: 0 }, { name: 'Cinder Step', icon: '🔥', level: 5, bond: 10 }, { name: 'Ash Path', icon: '🛤️', level: 12, bond: 30 }, { name: 'Forge Heart', icon: '🛠️', level: 20, bond: 60 }],
    [{ name: 'Forge Song', icon: '🎶', level: 30, bond: 0 }, { name: 'Hearth Eternal', icon: '🏮', level: 45, bond: 90 }],
    'Warm Biscuit'),
  MUFFLE_ROW('emberheart', 'sm_emberheart_pyre', 'Pyreheart Muffle', 'Pyreheart', '🏮', 'epic', 'Epic', 4,
    { primary: '#D9442E', secondary: '#FFD27A', belly: '#FFF0D4', ear: '#FF7A4C', iris: '#FFF0A0', eyeShadow: '#4A0F05', leaf: '#E8702E', leafGlow: '#FFE4B8', pads: '#FFC8A8' },
    'Pyre Circle', 'Ember Jam', 150, 'Pyreheart Sovereign',
    ['🏮 Ceremonial', '🔥 Intense', '👑 Proud', '✨ Radiant'],
    'A Pyreheart carries the clan-fire in its chest instead of a clay shell. When it is angry the fur goes white at the tips; when it is happy the whole coat rings like a struck bell.',
    { name: 'Clan Flame', icon: '🏮', desc: 'Joy fades 14% slower and night outings pay 7 coins.', effect: { joyMod: 0.86, nightCoins: 7 } },
    [{ name: 'Coal Carry', icon: '🪨', level: 1, bond: 0 }, { name: 'Pyre Nap', icon: '🔥', level: 5, bond: 10 }, { name: 'Bell Coat', icon: '🔔', level: 12, bond: 30 }, { name: 'Clan Flame', icon: '🏮', level: 20, bond: 60 }],
    [{ name: 'Forge Song', icon: '🎶', level: 30, bond: 0 }, { name: 'Hearth Eternal', icon: '🏮', level: 45, bond: 90 }],
    'Warm Biscuit'),

  /* ---- Bloomtail: pink, mint, lavender, peach ---- */
  MUFFLE_ROW('bloomtail', 'sm_bloomtail', 'Bloomtail Muffle', 'Bloomtail', '🌸', 'common', 'Common', 1,
    { primary: '#FF9CC8', secondary: '#A8F0C6', belly: '#FFF4FA', ear: '#FFC2DD', iris: '#7BE3A8', eyeShadow: '#7A2B4E', leaf: '#B8F0B0', leafGlow: '#E8FFE0', pads: '#FFD9E8' },
    'Petal Grove', 'Petal Tart', 75, 'Bloomtail Gardener',
    ['🌸 Gentle', '🌿 Social', '🐝 Busy', '🕊️ Peaceful'],
    'A Bloomtail keeps a garden in its own tail. The petals open when it is pleased and close when it is worried, which makes it the worst liar in the Hollow and the best friend to have at a party.',
    { name: 'Petal Pocket', icon: '🌸', desc: 'Pets build 14% more bond and joy fades 10% slower.', effect: { petBond: 1.14, joyMod: 0.9 } },
    [{ name: 'Petal Tail', icon: '🌺', level: 1, bond: 0 }, { name: 'Root Share', icon: '🌱', level: 5, bond: 10 }, { name: 'Meadow Nap', icon: '🌼', level: 12, bond: 30 }, { name: 'Garden Heart', icon: '💗', level: 20, bond: 60 }],
    [{ name: 'Petal Compress', icon: '🩹', level: 30, bond: 0 }, { name: 'Circle in Bloom', icon: '🌼', level: 45, bond: 90 }],
    'Honey Flower'),
  MUFFLE_ROW('bloomtail', 'sm_bloomtail_petalwisp', 'Petalwisp Muffle', 'Petalwisp', '🌷', 'uncommon', 'Uncommon', 2,
    { primary: '#F5A8D8', secondary: '#C0F0D0', belly: '#FFF8FC', ear: '#FFD0E4', iris: '#90EBB8', eyeShadow: '#6E2A4C', leaf: '#C8F0C0', leafGlow: '#F0FFF0', pads: '#FFE2EE' },
    'Lavender Ring', 'Mint Drop', 100, 'Petalwisp Titan',
    ['🌷 Shy', '🌿 Thoughtful', '✨ Airy', '🕊️ Calm'],
    'Petalwisps drift a hand’s width above the grass so as not to bruise it. They plant nothing themselves and instead follow the clan’s gardeners, dropping seeds where no one is looking.',
    { name: 'Drift Sowing', icon: '🌷', desc: 'Leaves seeds behind: tasks pay 4 coins and hunger fades 8% slower.', effect: { taskCoins: 4, hungerMod: 0.92 } },
    [{ name: 'Petal Tail', icon: '🌺', level: 1, bond: 0 }, { name: 'Seed Drift', icon: '🌱', level: 5, bond: 10 }, { name: 'Soft Step', icon: '🍃', level: 12, bond: 30 }, { name: 'Wisp Garden', icon: '🌿', level: 20, bond: 60 }],
    [{ name: 'Petal Compress', icon: '🩹', level: 30, bond: 0 }, { name: 'Circle in Bloom', icon: '🌼', level: 45, bond: 90 }],
    'Honey Flower'),
  MUFFLE_ROW('bloomtail', 'sm_bloomtail_gardenheart', 'Gardenheart Muffle', 'Gardenheart', '🌼', 'rare', 'Rare', 3,
    { primary: '#E88CC0', secondary: '#8CE8B0', belly: '#FFFCFE', ear: '#FFB8D8', iris: '#6FD8A0', eyeShadow: '#5E2140', leaf: '#A0E8A0', leafGlow: '#DCFFDC', pads: '#FFD0E4' },
    'The Five Rings', 'Rose Apple', 120, 'Gardenheart Keeper',
    ['🌼 Nurturing', '👑 Respected', '🌿 Rooted', '🤝 Welcoming'],
    'A Gardenheart tends the oldest ring in the grove, the one nobody remembers planting. It remembers every keeper who ever watered it and greets them by the flower they once carried.',
    { name: 'Oldest Ring', icon: '🌼', desc: 'A garden remembers: bond 12%, gifts 20% sooner and 4 coins per pet.', effect: { bondMod: 1.12, giftSpeed: 1.2, petCoins: 4 } },
    [{ name: 'Petal Tail', icon: '🌺', level: 1, bond: 0 }, { name: 'Root Share', icon: '🌱', level: 5, bond: 10 }, { name: 'Ring Memory', icon: '📖', level: 12, bond: 30 }, { name: 'Garden Sovereign', icon: '👑', level: 20, bond: 60 }],
    [{ name: 'Petal Compress', icon: '🩹', level: 30, bond: 0 }, { name: 'Circle in Bloom', icon: '🌼', level: 45, bond: 90 }],
    'Honey Flower'),

  /* ---- Crystalcrest: aqua, cyan, sapphire, diamond white ---- */
  MUFFLE_ROW('crystalcrest', 'sm_crystalcrest', 'Crystalcrest Muffle', 'Crystalcrest', '💎', 'uncommon', 'Uncommon', 2,
    { primary: '#5FE3F0', secondary: '#BFEFFF', belly: '#F2FEFF', ear: '#9AEDF7', iris: '#4FD2FF', eyeShadow: '#0E3A55', leaf: '#8FF0F5', leafGlow: '#DFFFFF', pads: '#C8F5FF' },
    'Prism Caverns', 'Sugar Glass', 100, 'Crystalcrest Warden',
    ['💎 Proud', '🔷 Tidy', '🪙 Greedy', '✨ Gleaming'],
    'A Crystalcrest Muffle keeps a hoard of exactly nine things. Ask it about the tenth and it will pretend not to hear, because a hoard of ten is a collection and a collection attracts cousins.',
    { name: 'Nine Things', icon: '💎', desc: 'Its tidy hoard pays 5 game coins and keeps the coat 12% cleaner.', effect: { gameCoins: 5, cleanMod: 0.88 } },
    [{ name: 'Shiny Sniff', icon: '💎', level: 1, bond: 0 }, { name: 'Gem Ledger', icon: '📒', level: 5, bond: 10 }, { name: 'Facet Nap', icon: '🔷', level: 12, bond: 30 }, { name: 'Hoard Sense', icon: '🪙', level: 20, bond: 60 }],
    [{ name: 'Facet Cut', icon: '🔪', level: 30, bond: 0 }, { name: 'Cavern Choir', icon: '🎼', level: 45, bond: 90 }],
    'Glass Bead'),
  MUFFLE_ROW('crystalcrest', 'sm_crystalcrest_facet', 'Facetguard Muffle', 'Facetguard', '🔷', 'rare', 'Rare', 3,
    { primary: '#4FD8F0', secondary: '#D0F6FF', belly: '#FFFFFF', ear: '#84E8F7', iris: '#38C8FF', eyeShadow: '#0A3248', leaf: '#78E8F2', leafGlow: '#E8FFFF', pads: '#BCF0FF' },
    'The Sounding Hall', 'Ring Candy', 120, 'Facetguard Titan',
    ['🔷 Precise', '🎼 Musical', '🛡️ Guarded', '💎 Sharp'],
    'Facetguards tap every stone in the cavern on their way through, listening for a false note. They have found four cracked beads this century and will tell you about all four at length.',
    { name: 'True Note', icon: '🎼', desc: 'A stone that rings true: crits +6% and tasks pay 5 coins.', effect: { taskCoins: 5, xpMod: 1.06 } },
    [{ name: 'Shiny Sniff', icon: '💎', level: 1, bond: 0 }, { name: 'Tone Tap', icon: '🎵', level: 5, bond: 10 }, { name: 'Facet Guard', icon: '🛡️', level: 12, bond: 30 }, { name: 'True Note', icon: '🎼', level: 20, bond: 60 }],
    [{ name: 'Facet Cut', icon: '🔪', level: 30, bond: 0 }, { name: 'Cavern Choir', icon: '🎼', level: 45, bond: 90 }],
    'Glass Bead'),
  MUFFLE_ROW('crystalcrest', 'sm_crystalcrest_prism', 'Prismcrown Muffle', 'Prismcrown', '🦄', 'epic', 'Epic', 4,
    { primary: '#38D0E8', secondary: '#E8FBFF', belly: '#FFFFFF', ear: '#6FE0F5', iris: '#20B8FF', eyeShadow: '#062A40', leaf: '#5FE0EE', leafGlow: '#F4FFFF', pads: '#A8ECFF' },
    'Prism Crown Vault', 'Diamond Drop', 150, 'Prismcrown Sovereign',
    ['🦄 Regal', '💎 Radiant', '📚 Scholarly', '✨ Exacting'],
    'A Prismcrown’s horns throw a full spectrum across the cavern when it turns, so the clan holds its councils facing away from the walls. It is the only Muffle that has ever been asked, politely, to sit still during a meeting.',
    { name: 'Full Spectrum', icon: '🌈', desc: 'Splits light into 14 extra coins per game and 12% more XP.', effect: { gameCoins: 14, xpMod: 1.12 } },
    [{ name: 'Shiny Sniff', icon: '💎', level: 1, bond: 0 }, { name: 'Gem Ledger', icon: '📒', level: 5, bond: 10 }, { name: 'Spectrum Step', icon: '🌈', level: 12, bond: 30 }, { name: 'Crown Council', icon: '👑', level: 20, bond: 60 }],
    [{ name: 'Facet Cut', icon: '🔪', level: 30, bond: 0 }, { name: 'Cavern Choir', icon: '🎼', level: 45, bond: 90 }],
    'Glass Bead'),

  /* ---- Hollowshade: indigo, black, violet ---- */
  MUFFLE_ROW('hollowshade', 'sm_hollowshade', 'Hollowshade Muffle', 'Hollowshade', '🌑', 'rare', 'Rare', 3,
    { primary: '#3A2F6E', secondary: '#7A5CC4', belly: '#C9BEF0', ear: '#54418F', iris: '#C9A6FF', eyeShadow: '#140E28', leaf: '#6A54A8', leafGlow: '#B9A0E8', pads: '#8A76C9' },
    'The Shadow Veil', 'Moonberry Tart', 120, 'Hollowshade Watcher',
    ['🌑 Mysterious', '🔮 Wise', '🌫️ Quiet', '🕯️ Patient'],
    'A Hollowshade Muffle arrives without sound and leaves a room feeling read. The clan says a Shade has never once been surprised, only polite about pretending to be.',
    { name: 'Half Sentence', icon: '🌑', desc: 'Night games pay 6 coins and its thoughts keep it 12% calmer.', effect: { nightCoins: 6, joyMod: 0.88 } },
    [{ name: 'Wisp Fret', icon: '🌫️', level: 1, bond: 0 }, { name: 'Shadow Nap', icon: '🌑', level: 5, bond: 10 }, { name: 'Gap Reading', icon: '📖', level: 12, bond: 30 }, { name: 'Veil Walk', icon: '🕯️', level: 20, bond: 60 }],
    [{ name: 'Wisp Whisper', icon: '🫧', level: 30, bond: 0 }, { name: 'Veil Chorus', icon: '🌌', level: 45, bond: 90 }],
    'Moonberry'),
  MUFFLE_ROW('hollowshade', 'sm_hollowshade_wisp', 'Wisplight Muffle', 'Wisplight', '🌫️', 'epic', 'Epic', 4,
    { primary: '#4A3A8C', secondary: '#9A7CE8', belly: '#DCD4FF', ear: '#6A54A8', iris: '#DCC2FF', eyeShadow: '#181030', leaf: '#8470CC', leafGlow: '#D0C0FF', pads: '#A894E8' },
    'Wisp Stair', 'Veil Dew', 150, 'Wisplight Titan',
    ['🌫️ Airy', '🕯️ Gentle', '📚 Knowing', '✨ Faint'],
    'Wisplights keep two wisps each and teach them games. The wisps are not pets and not tools; the clan insists they are colleagues, and the Wisplights are the only ones who get to decide when a game ends.',
    { name: 'Two Colleagues', icon: '🌫️', desc: 'Wisps help out: tasks pay 6 coins and XP gains 10%.', effect: { taskCoins: 6, xpMod: 1.1 } },
    [{ name: 'Wisp Fret', icon: '🌫️', level: 1, bond: 0 }, { name: 'Lantern Step', icon: '🕯️', level: 5, bond: 10 }, { name: 'Wisp Game', icon: '🎲', level: 12, bond: 30 }, { name: 'Two Lights', icon: '✨', level: 20, bond: 60 }],
    [{ name: 'Wisp Whisper', icon: '🫧', level: 30, bond: 0 }, { name: 'Veil Chorus', icon: '🌌', level: 45, bond: 90 }],
    'Moonberry'),
  MUFFLE_ROW('hollowshade', 'sm_hollowshade_umbra', 'Umbraveil Muffle', 'Umbraveil', '🌌', 'mythic', 'Mythic', 6,
    { primary: '#241A4A', secondary: '#8B6CE0', belly: '#B8A8E8', ear: '#3A2A6E', iris: '#E0CCFF', eyeShadow: '#0C0818', leaf: '#5A4494', leafGlow: '#C4B0F0', pads: '#9A86D8' },
    'The Deep Veil', 'Black Honey', 225, 'Umbraveil Sovereign',
    ['🌌 Ancient', '👑 Silent', '🔮 Vast', '🕯️ Unhurried'],
    'Umbraveils remember the Hollow before its rooms had names. They speak in the gaps between words so precisely that keepers have learned to answer in nods, and a nod from an Umbraveil is worth a season of advice.',
    { name: 'Deep Memory', icon: '🌌', desc: 'Holds the old Hollow: XP 14%, bond 12% and 8 night coins.', effect: { xpMod: 1.14, bondMod: 1.12, nightCoins: 8 } },
    [{ name: 'Wisp Fret', icon: '🌫️', level: 1, bond: 0 }, { name: 'Deep Nap', icon: '🌑', level: 5, bond: 10 }, { name: 'Old Room', icon: '🏚️', level: 12, bond: 30 }, { name: 'Gap Speech', icon: '🤫', level: 20, bond: 60 }],
    [{ name: 'Wisp Whisper', icon: '🫧', level: 30, bond: 0 }, { name: 'Veil Chorus', icon: '🌌', level: 45, bond: 90 }],
    'Moonberry'),

  /* ---- Slimesplash: neon green, teal, blue ---- */
  MUFFLE_ROW('slimesplash', 'sm_slimesplash', 'Slimesplash Muffle', 'Slimesplash', '💧', 'common', 'Common', 1,
    { primary: '#5CF07A', secondary: '#3FD8C8', belly: '#E9FFEF', ear: '#8CF5A0', iris: '#2FE0D0', eyeShadow: '#0C4038', leaf: '#4FE08C', leafGlow: '#CFFFE0', pads: '#B6F5C8' },
    'Marsh of Small Springs', 'Spring Fizz', 75, 'Slimesplash Bouncer',
    ['💧 Bouncy', '🎉 Fun', '⚡ Energetic', '🫧 Soggy'],
    'A Slimesplash cannot sit still for a full minute and has never once been asked to. Its jelly-fluff coat wobbles a half-beat behind it, which is why the clan’s games all involve waiting for a bounce to settle.',
    { name: 'Wobble Coat', icon: '🫧', desc: 'Bounces off everything: energy fades 12% slower and pets pay 3 coins.', effect: { energyMod: 0.88, petCoins: 3 } },
    [{ name: 'Droplet Orbit', icon: '💧', level: 1, bond: 0 }, { name: 'Spring Step', icon: '🌊', level: 5, bond: 10 }, { name: 'Jelly Nap', icon: '🫠', level: 12, bond: 30 }, { name: 'Splash Bond', icon: '💗', level: 20, bond: 60 }],
    [{ name: 'Droplet Choir', icon: '🎵', level: 30, bond: 0 }, { name: 'Perfect Circle', icon: '⭕', level: 45, bond: 90 }],
    'Splash Mint'),
  MUFFLE_ROW('slimesplash', 'sm_slimesplash_bubble', 'Bubblespring Muffle', 'Bubblespring', '🫧', 'uncommon', 'Uncommon', 2,
    { primary: '#48E8A0', secondary: '#4FE8E0', belly: '#F0FFF8', ear: '#7CF5B8', iris: '#3FF0E0', eyeShadow: '#08382C', leaf: '#3FE0A8', leafGlow: '#DFFFF0', pads: '#A8F5D8' },
    'Bubble Fen', 'Marsh Jelly', 100, 'Bubblespring Titan',
    ['🫧 Frothy', '💧 Playful', '🎵 Chatty', '⚡ Restless'],
    'Bubblesprings blow bubbles while they think and think mostly about bubbles. Their clan keeps a fen of floating evidence, and the older a Muffle the more of it is airborne at once.',
    { name: 'Thinking Bubbles', icon: '🫧', desc: 'Solves by blowing bubbles: joy fades 10% slower and 4 coins per pet.', effect: { joyMod: 0.9, petCoins: 4 } },
    [{ name: 'Droplet Orbit', icon: '💧', level: 1, bond: 0 }, { name: 'Bubble Nap', icon: '🫧', level: 5, bond: 10 }, { name: 'Fen Float', icon: '🌊', level: 12, bond: 30 }, { name: 'Bubble Choir', icon: '🎵', level: 20, bond: 60 }],
    [{ name: 'Droplet Choir', icon: '🎵', level: 30, bond: 0 }, { name: 'Perfect Circle', icon: '⭕', level: 45, bond: 90 }],
    'Splash Mint'),
  MUFFLE_ROW('slimesplash', 'sm_slimesplash_marshglow', 'Marshglow Muffle', 'Marshglow', '🌿', 'epic', 'Epic', 4,
    { primary: '#3FE0B8', secondary: '#6FE8FF', belly: '#F4FFFB', ear: '#66F0C8', iris: '#3FE8FF', eyeShadow: '#063028', leaf: '#30D8B0', leafGlow: '#E0FFF8', pads: '#98F0DC' },
    'Glowfen', 'Firefly Fizz', 150, 'Marshglow Keeper',
    ['🌿 Glowing', '💧 Joyful', '✨ Luminous', '🎉 Celebrated'],
    'Marshglows hatch in springwater that has gone bright with fireflies. They glow in time with the fen, and the whole marsh dims when one of them is unhappy, which the clan uses as a weather report.',
    { name: 'Fen Light', icon: '🌿', desc: 'Lights the marsh: night games pay 7 coins and XP gains 10%.', effect: { nightCoins: 7, xpMod: 1.1 } },
    [{ name: 'Droplet Orbit', icon: '💧', level: 1, bond: 0 }, { name: 'Glow Float', icon: '🌿', level: 5, bond: 10 }, { name: 'Firefly Count', icon: '✨', level: 12, bond: 30 }, { name: 'Spring Keeper', icon: '💧', level: 20, bond: 60 }],
    [{ name: 'Droplet Choir', icon: '🎵', level: 30, bond: 0 }, { name: 'Perfect Circle', icon: '⭕', level: 45, bond: 90 }],
    'Splash Mint'),

  /* ---- Thunderpaw: electric yellow, blue, white ---- */
  MUFFLE_ROW('thunderpaw', 'sm_thunderpaw', 'Thunderpaw Muffle', 'Thunderpaw', '⚡', 'uncommon', 'Uncommon', 2,
    { primary: '#FFE14D', secondary: '#7FD0FF', belly: '#FFFBE0', ear: '#FFEE9A', iris: '#4CC8FF', eyeShadow: '#3A2E00', leaf: '#FFE86A', leafGlow: '#FFFBCC', pads: '#FFF0A8' },
    'Storm Peaks', 'Thunder Bun', 100, 'Thunderpaw Runner',
    ['⚡ Fast', '🏁 Competitive', '💨 Restless', '🌩️ Loud'],
    'A Thunderpaw races anything that moves, including weather. It has never won against a storm and has never once admitted losing, which is why its clan’s victory songs include a verse about the ridge.',
    { name: 'Race Anything', icon: '🏁', desc: 'Racing pays off: 6 game coins and energy fades 10% slower.', effect: { gameCoins: 6, energyMod: 0.9 } },
    [{ name: 'Crackle Fret', icon: '⚡', level: 1, bond: 0 }, { name: 'Dash Nap', icon: '💨', level: 5, bond: 10 }, { name: 'Storm Chase', icon: '🌪️', level: 12, bond: 30 }, { name: 'Ridge Song', icon: '🎶', level: 20, bond: 60 }],
    [{ name: 'First Strike', icon: '🥇', level: 30, bond: 0 }, { name: 'Last Ridge', icon: '⛰️', level: 45, bond: 90 }],
    'Static Chew'),
  MUFFLE_ROW('thunderpaw', 'sm_thunderpaw_crackle', 'Cracklepaw Muffle', 'Cracklepaw', '🌩️', 'rare', 'Rare', 3,
    { primary: '#FFD63D', secondary: '#9AD8FF', belly: '#FFFDF0', ear: '#FFE888', iris: '#66D0FF', eyeShadow: '#3A2A00', leaf: '#FFE070', leafGlow: '#FFFFE0', pads: '#FFF4C0' },
    'Crackle Ridge', 'Static Chew', 120, 'Cracklepaw Titan',
    ['🌩️ Snappy', '⚡ Bright', '🏁 Proud', '💨 Quick'],
    'Cracklepaws spark when they are pleased and spark harder when they are embarrassed, which makes them very easy to read and very hard to hug. The clan has a special word for a Muffle who is both at once.',
    { name: 'Happy Spark', icon: '🌩️', desc: 'Sparks with joy: crits +7% and bond builds 10% faster.', effect: { bondMod: 1.1, xpMod: 1.06 } },
    [{ name: 'Crackle Fret', icon: '⚡', level: 1, bond: 0 }, { name: 'Spark Nap', icon: '🌩️', level: 5, bond: 10 }, { name: 'Quickstep', icon: '💨', level: 12, bond: 30 }, { name: 'Snap Song', icon: '🎶', level: 20, bond: 60 }],
    [{ name: 'First Strike', icon: '🥇', level: 30, bond: 0 }, { name: 'Last Ridge', icon: '⛰️', level: 45, bond: 90 }],
    'Static Chew'),
  MUFFLE_ROW('thunderpaw', 'sm_thunderpaw_stormclaw', 'Stormclaw Muffle', 'Stormclaw', '🌪️', 'legendary', 'Legendary', 5,
    { primary: '#FFC81F', secondary: '#BFE8FF', belly: '#FFFFFF', ear: '#FFDF70', iris: '#8ADCFF', eyeShadow: '#332600', leaf: '#FFD23D', leafGlow: '#FFF8CC', pads: '#FFF0B0' },
    'The Last Ridge', 'Storm Sugar', 185, 'Stormclaw Sovereign',
    ['🌪️ Majestic', '👑 Proud', '⚡ Crackling', '🏁 Undefeated'],
    'A Stormclaw has actually outrun thunder once, and the clan has been arguing about whether it was let win ever since. The Muffle itself refuses to comment, which everyone agrees is the most Stormclaw thing possible.',
    { name: 'Outrun Thunder', icon: '🌪️', desc: 'Beats the weather: XP 12%, crits +7% and 8 game coins.', effect: { xpMod: 1.12, bondMod: 1.06, gameCoins: 8 } },
    [{ name: 'Crackle Fret', icon: '⚡', level: 1, bond: 0 }, { name: 'Claw Dash', icon: '💨', level: 5, bond: 10 }, { name: 'Thunder Step', icon: '🌩️', level: 12, bond: 30 }, { name: 'Ridge Crown', icon: '👑', level: 20, bond: 60 }],
    [{ name: 'First Strike', icon: '🥇', level: 30, bond: 0 }, { name: 'Last Ridge', icon: '⛰️', level: 45, bond: 90 }],
    'Static Chew'),

  /* ---- Aurora: rainbow gradient, cyan, pink, violet ---- */
  MUFFLE_ROW('aurora', 'sm_aurora', 'Aurora Muffle', 'Aurora', '🌈', 'epic', 'Epic', 4,
    { primary: '#8CF0FF', secondary: '#FF9CD8', belly: '#F2FFFD', ear: '#B8F5FF', iris: '#C9A6FF', eyeShadow: '#22305C', leaf: '#A0E8FF', leafGlow: '#E0FFFF', pads: '#D8F5FF' },
    'Aurora Vale', 'Sky Ribbon', 150, 'Aurora Weaver',
    ['🌈 Shifting', '✨ Magical', '👀 Elusive', '🌌 Calm'],
    'An Aurora Muffle’s coat turns cyan to violet as it walks, and no two keepers agree on which colour it was when they met. The clan insists both are true and that the disagreement is the point.',
    { name: 'Colour Turn', icon: '🌈', desc: 'Shifts with the light: XP 12% and joy fades 12% slower.', effect: { xpMod: 1.12, joyMod: 0.88 } },
    [{ name: 'Ribbon Fret', icon: '🌈', level: 1, bond: 0 }, { name: 'Sky Loom', icon: '🧵', level: 5, bond: 10 }, { name: 'Vale Nap', icon: '🌌', level: 12, bond: 30 }, { name: 'Light Bond', icon: '💗', level: 20, bond: 60 }],
    [{ name: 'Colour Turn', icon: '🎨', level: 30, bond: 0 }, { name: 'Vale Chorus', icon: '🌈', level: 45, bond: 90 }],
    'Sky Sugar'),
  MUFFLE_ROW('aurora', 'sm_aurora_skyloom', 'Skyloom Muffle', 'Skyloom', '🧵', 'legendary', 'Legendary', 5,
    { primary: '#7CE8FF', secondary: '#FFB0E8', belly: '#FFFFFF', ear: '#A8F0FF', iris: '#DCB8FF', eyeShadow: '#1C2A54', leaf: '#8CE0FF', leafGlow: '#F0FFFF', pads: '#CCF0FF' },
    'Loom of the Vale', 'Ribbon Candy', 185, 'Skyloom Titan',
    ['🧵 Patient', '🌈 Vivid', '🌌 Dreaming', '✨ Exact'],
    'Skylooms weave the vale’s light into ribbons and hang them where the wind can find them. A ribbon that survives a full season is considered a prophecy, and the clan reads them the way other clans read ledgers.',
    { name: 'Woven Prophecy', icon: '🧵', desc: 'Weaves a season of luck: 10 game coins and gifts 18% sooner.', effect: { gameCoins: 10, giftSpeed: 1.18 } },
    [{ name: 'Ribbon Fret', icon: '🌈', level: 1, bond: 0 }, { name: 'Loom Step', icon: '🧵', level: 5, bond: 10 }, { name: 'Season Read', icon: '📖', level: 12, bond: 30 }, { name: 'Ribbon Crown', icon: '👑', level: 20, bond: 60 }],
    [{ name: 'Colour Turn', icon: '🎨', level: 30, bond: 0 }, { name: 'Vale Chorus', icon: '🌈', level: 45, bond: 90 }],
    'Sky Sugar'),
  MUFFLE_ROW('aurora', 'sm_aurora_veilweaver', 'Veilweaver Muffle', 'Veilweaver', '🌠', 'mythic', 'Mythic', 6,
    { primary: '#B08CFF', secondary: '#A8F0FF', belly: '#FFFFFF', ear: '#D0B8FF', iris: '#8CE0FF', eyeShadow: '#1A1440', leaf: '#C0A0FF', leafGlow: '#F0FCFF', pads: '#E0D0FF' },
    'The Hanging Vale', 'Aurora Honey', 225, 'Veilweaver Sovereign',
    ['🌠 Legendary', '👑 Sovereign', '🌌 Timeless', '✨ Radiant'],
    'A Veilweaver appears only when the sky is already lit, and leaves when the last ribbon fades. Keepers who have met one disagree about its colour, its voice and its size, and agree completely that it looked directly at them.',
    { name: 'Last Ribbon', icon: '🌠', desc: 'Speaks once, and the vale answers: XP 15%, bond 12%, 10 night coins.', effect: { xpMod: 1.15, bondMod: 1.12, nightCoins: 10 } },
    [{ name: 'Ribbon Fret', icon: '🌈', level: 1, bond: 0 }, { name: 'Vale Walk', icon: '🌌', level: 5, bond: 10 }, { name: 'Sky Memory', icon: '📖', level: 12, bond: 30 }, { name: 'Veil Crown', icon: '👑', level: 20, bond: 60 }],
    [{ name: 'Colour Turn', icon: '🎨', level: 30, bond: 0 }, { name: 'Vale Chorus', icon: '🌈', level: 45, bond: 90 }],
    'Sky Sugar'),

  /* ---- One Kingdom · Lanternmere: the clan that keeps the shared hearth ---- */
  MUFFLE_ROW('lanternmere', 'sm_lanternmere', 'Lanternmere Muffle', 'Lanternmere', '🏮', 'common', 'Common', 1,
    { primary: '#F5A742', secondary: '#7FD8C8', belly: '#FFF6E4', ear: '#FFC46A', iris: '#8FE9D8', eyeShadow: '#4A2A08', leaf: '#FFB24D', leafGlow: '#FFE6B8', pads: '#E08B2A' },
    'Lanternmere', 'Moon Dew', 85, 'Lanternmere Keeper',
    ['🏮 Warm', '🌙 Night-hearted', '🫖 Hospitable', '🕯️ Careful'],
    'A Lanternmere Muffle hatches in the hearth hall and is handed a wick before it is handed a name. It keeps the light steady for anyone sitting down, including strangers, which is the whole of the clan’s law.',
    { name: 'Lantern Sigil', icon: '🏮', desc: 'Joy fades 8% slower and night games pay 3 coins.', effect: { joyMod: 0.92, nightCoins: 3 } },
    [{ name: 'Wick Trim', icon: '✂️', level: 1, bond: 0 }, { name: 'Hearth Nap', icon: '🔥', level: 5, bond: 10 }, { name: 'Lantern Walk', icon: '🏮', level: 12, bond: 30 }, { name: 'Door Greeting', icon: '🫖', level: 20, bond: 60 }],
    [{ name: 'Hearth Watch', icon: '🔥', level: 30, bond: 0 }, { name: 'Lantern Court', icon: '🏮', level: 45, bond: 90 }],
    'Plush Star'),
  MUFFLE_ROW('lanternmere', 'sm_lanternmere_wick', 'Wickbearer Muffle', 'Wickbearer', '🕯️', 'uncommon', 'Uncommon', 2,
    { primary: '#F2B85C', secondary: '#9FE4D8', belly: '#FFFAF0', ear: '#FFD28A', iris: '#A8F0E2', eyeShadow: '#54300C', leaf: '#FFC46A', leafGlow: '#FFF0CE', pads: '#DC9A3C' },
    'Wick Hollow', 'Warm Biscuit', 100, 'Wickbearer Flame',
    ['🕯️ Steady', '🚶 Restless', '🔥 Brave', '🤝 Dependable'],
    'Wickbearers are the clan’s couriers. They walk the dark lanes between villages with a flame cupped in both paws, and arrive with singed whiskers and an unshakeable opinion about which road is shortest.',
    { name: 'Wicklight Sigil', icon: '🕯️', desc: 'Night games pay 4 coins and XP gains 6%.', effect: { nightCoins: 4, xpMod: 1.06 } },
    [{ name: 'Flame Carry', icon: '🕯️', level: 1, bond: 0 }, { name: 'Lane Step', icon: '🚶', level: 5, bond: 10 }, { name: 'Cupped Paw', icon: '🤲', level: 12, bond: 30 }, { name: 'Night Errand', icon: '🌙', level: 20, bond: 60 }],
    [{ name: 'Hearth Watch', icon: '🔥', level: 30, bond: 0 }, { name: 'Lantern Court', icon: '🏮', level: 45, bond: 90 }],
    'Warm Biscuit'),
  MUFFLE_ROW('lanternmere', 'sm_lanternmere_beacon', 'Beaconheart Muffle', 'Beaconheart', '🌟', 'rare', 'Rare', 3,
    { primary: '#E89A3C', secondary: '#CFF3EA', belly: '#FFFBF2', ear: '#F7C27A', iris: '#C8F8EC', eyeShadow: '#3E2406', leaf: '#F0AC52', leafGlow: '#FFECC4', pads: '#C97F26' },
    'Beacon Rise', 'Amber Tart', 120, 'Beaconheart Sovereign',
    ['🌟 Radiant', '👑 Ceremonial', '🕯️ Watchful', '🔥 Generous'],
    'A Beaconheart carries the kingdom’s signal light in its chest. When a storm is coming the fur along its spine lifts and glows, and the clan reads the pattern the way other clans read a weather vane.',
    { name: 'Hearthblaze Sigil', icon: '🌟', desc: 'Bond builds 10% faster and tasks pay 4 extra coins.', effect: { bondMod: 1.1, taskCoins: 4 } },
    [{ name: 'Signal Lift', icon: '🌟', level: 1, bond: 0 }, { name: 'Storm Read', icon: '🌩️', level: 5, bond: 10 }, { name: 'Beacon Pulse', icon: '💡', level: 12, bond: 30 }, { name: 'Clan Signal', icon: '🏮', level: 20, bond: 60 }],
    [{ name: 'Hearth Watch', icon: '🔥', level: 30, bond: 0 }, { name: 'Lantern Court', icon: '🏮', level: 45, bond: 90 }],
    'Sky Sugar'),
];

/* Skill ladders are clan-wide, so a breed reads its second ability from its
   clan rather than repeating the id on the row. */
SPRITE_MUFFLE_FAMILY.forEach((row) => {
  const clan = SPRITE_MUFFLE_CLAN_BY_ID[row.clan];
  /* A clan's signature plus its first skill; the later rungs are listed on the
     clan and unlock through levels rather than a second ability slot. */
  if (clan) row.abilities = [clan.ability, clan.skill];
  const spec = typeof RARITY_SPEC !== 'undefined' ? RARITY_SPEC[row.rarity] : null;
  if (spec) row.color = spec.color;
});

const SPRITE_MUFFLE_FAMILY_BY_ELEMENT = SPRITE_MUFFLE_FAMILY.reduce((map, row) => {
  map[row.element] = row;
  return map;
}, {});

function spriteMuffleFamilyFor(sprite) {
  if (!sprite || !sprite.element) return null;
  const direct = SPRITE_MUFFLE_FAMILY_BY_ELEMENT[sprite.element];
  if (direct) return direct;
  const variantOf = typeof ELEMENTS !== 'undefined' && ELEMENTS[sprite.element] ? ELEMENTS[sprite.element].variantOf : null;
  return variantOf ? SPRITE_MUFFLE_FAMILY_BY_ELEMENT[variantOf] || null : null;
}

function spriteMuffleClanFor(value) {
  const row = value && value.clan ? value : spriteMuffleFamilyFor(value);
  if (!row) return null;
  return SPRITE_MUFFLE_CLAN_BY_ID[row.clan] || null;
}

function muffleClanBreeds(clanId) {
  return SPRITE_MUFFLE_FAMILY.filter((row) => row.clan === clanId);
}

/* Headpiece motifs, one per clan, all already drawn by the chart art. */
const CLAN_MOTIFS = {
  starfall: 'star',
  emberheart: 'flame',
  bloomtail: 'petal',
  crystalcrest: 'crystal',
  hollowshade: 'moon',
  slimesplash: 'drop',
  thunderpaw: 'bolt',
  aurora: 'rainbow',
};

(function registerSpriteMuffleFamily() {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS) return;
  const table = typeof window !== 'undefined' ? window.LUMI_PUFFLE_VARIANTS : null;
  SPRITE_MUFFLE_FAMILY.forEach((row) => {
    const clan = SPRITE_MUFFLE_CLAN_BY_ID[row.clan];
    if (!ELEMENTS[row.key]) {
      ELEMENTS[row.key] = {
        name: row.name,
        primary: row.style.primary,
        light: row.style.secondary,
        deep: row.style.eyeShadow,
        accent: row.style.iris,
        trait: `${row.icon} ${row.name} — ${row.personality.join(' · ')}`,
        blurb: row.lore,
        greeting: 'The sky followed me here. I think it likes you.',
        likes: row.likes,
        puffleStyle: row.key,
        puffleElement: row.puffleElement,
        collectionTier: row.tier,
        collectionTierName: row.rarityLabel,
        spriteMuffleFamily: row.key,
        muffleClan: row.clan,
        rarity: row.rarity,
        eggRarity: row.rarity,
      };
    }
    if (table && !table[row.key]) {
      table[row.key] = {
        hidden: true,
        tier: row.tier,
        name: row.name,
        theme: `${row.rarityLabel} ${row.name} — ${row.icon} ${row.personality.join(' ')}`,
        primary: row.style.primary,
        secondary: row.style.secondary,
        belly: row.style.belly,
        ear: row.style.ear,
        iris: row.style.iris,
        eyeShadow: row.style.eyeShadow,
        leaf: row.style.leaf,
        leafGlow: row.style.leafGlow,
        pads: row.style.pads,
        motif: clan ? CLAN_MOTIFS[clan.id] : 'star',
      };
    }
    if (typeof GENE_POWERS !== 'undefined') GENE_POWERS[row.key] = row.gene;
    if (typeof TITAN_NAMES !== 'undefined') TITAN_NAMES[row.key] = row.titan;
    if (typeof TYPE_EGG_BASE_PRICE !== 'undefined') TYPE_EGG_BASE_PRICE[row.key] = row.price;
    if (typeof TYPE_EGG_PRICE !== 'undefined' && typeof discountedEggPrice === 'function') TYPE_EGG_PRICE[row.key] = discountedEggPrice(row.price);
    if (typeof NAME_START !== 'undefined') NAME_START[row.key] = [row.short.split(' ')[0], 'Muffle', 'Tuft', 'Wisp'];
    if (typeof ELEMENT_KEYS !== 'undefined' && !ELEMENT_KEYS.includes(row.key)) ELEMENT_KEYS.push(row.key);
    if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(row.key)) TYPE_EGG_SPECIES.push(row.key);
    if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(row.key)) WILD_SPECIES.push(row.key);
    row.habitats.forEach((scene) => {
      if (typeof SCENES !== 'undefined' && SCENES[scene] && !SCENES[scene].species.includes(row.key)) SCENES[scene].species.push(row.key);
    });
  });
  if (table && typeof window.lumiPuffleSortKeys === 'function') window.LUMI_PUFFLE_VARIANT_KEYS = window.lumiPuffleSortKeys();
})();

const MUFFLE_SKILL_STEPS = MUFFLE_CLANS.map((clan) => ({
  clan: clan.id,
  name: clan.name,
  icon: clan.icon,
  ability: clan.ability,
  skills: clan.skills,
}));


/* One clan sheet, opened from the Codex: palette, homes, markings, traits,
   culture, the signature ability, the three skill rungs and the three breeds
   that carry the clan's face. Every value is read from the tables above, so a
   new breed or clan appears without editing this renderer. */
function muffleClanSheetHTML() {
  const esc = typeof window !== 'undefined' && typeof window.esc === 'function'
    ? window.esc : ((value) => String(value == null ? '' : value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const swatch = (clan) => `<span class="muffle-swatches">${[clan.palette.primary, clan.palette.secondary, clan.palette.iris].map((color) => `<i style="background:${color}"></i>`).join('')}</span>`;
  return `<div class="muffle-clans" data-muffle-clans>${MUFFLE_CLANS.map((clan) => {
    const ability = typeof abilityInfo === 'function' ? abilityInfo(clan.ability) : null;
    const breeds = muffleClanBreeds(clan.id);
    return `<div class="card muffle-clan" data-muffle-clan="${clan.id}" style="padding:11px;margin-top:9px;border-left:3px solid ${clan.palette.primary}">
      <div class="between" style="gap:8px;align-items:flex-start">
        <div><b style="font-size:13px">${clan.icon} ${esc(clan.name)} clan</b>
          <div class="tiny muted" style="margin-top:2px">${esc(clan.world)} · ${esc(clan.colors.join(', '))}</div></div>
        ${swatch(clan)}
      </div>
      <p class="tiny" style="margin:7px 0 0;line-height:1.5">${esc(clan.culture)}</p>
      <div class="tiny muted" style="margin-top:6px;line-height:1.5">${esc(clan.markings)}</div>
      <div class="wiki-hybrid-list" style="margin-top:6px">${clan.traits.map((trait) => `<span class="chip">${trait.icon} ${esc(trait.name)}</span>`).join('')}</div>
      <div class="tiny" style="margin-top:7px;line-height:1.5">${ability ? `<b>${ability.icon} ${esc(ability.name)}</b> — ${esc(ability.blurb)}` : ''}</div>
      <div class="tiny muted" style="margin-top:5px;line-height:1.6">${clan.skills.map((skill) => `<b>Lv ${skill.level}</b> ${skill.icon} ${esc(skill.name)} — ${esc(skill.blurb)}`).join('<br>')}</div>
      <div class="wiki-habitat-list" style="margin-top:7px">${breeds.map((row) => `<div class="wiki-habitat-row" data-muffle-breed="${esc(row.key)}">
        <span class="wh-emoji">${row.icon}</span>
        <span class="wh-copy"><b>${esc(row.name)}</b><span>${'★'.repeat(Math.min(8, row.stars))} · ${esc(row.rarityLabel)} · 🪙 ${Number(row.price).toLocaleString()} · ${esc(row.likes)}</span></span>
      </div>`).join('')}</div>
    </div>`;
  }).join('')}</div>`;
}

function openMuffleClans() {
  if (typeof openSheet !== 'function') return;
  const breeds = SPRITE_MUFFLE_FAMILY.length;
  openSheet({
    title: '🐾 Sprite Muffle clans',
    sub: `${MUFFLE_CLANS.length} clans · ${breeds} breeds · ${MUFFLE_CLANS.length} signature abilities`,
    body: `<p class="tiny muted" style="line-height:1.5">Sprite Muffles are spirit-creatures native to the Hollow. Each clan is a culture with its own palette, homes, markings and ability ladder, and its three breeds are the clan's common face, its adept and its keeper.</p>${muffleClanSheetHTML()}`,
  });
}

window.MUFFLE_CLANS = MUFFLE_CLANS;
window.MUFFLE_CLAN_BY_ID = SPRITE_MUFFLE_CLAN_BY_ID;
window.SPRITE_MUFFLE_FAMILY = SPRITE_MUFFLE_FAMILY;
window.SPRITE_MUFFLE_FAMILY_BY_ELEMENT = SPRITE_MUFFLE_FAMILY_BY_ELEMENT;
window.MUFFLE_SKILL_STEPS = MUFFLE_SKILL_STEPS;
window.CLAN_MOTIFS = CLAN_MOTIFS;
window.spriteMuffleFamilyFor = spriteMuffleFamilyFor;
window.spriteMuffleClanFor = spriteMuffleClanFor;
window.muffleClanBreeds = muffleClanBreeds;
window.muffleClanSheetHTML = muffleClanSheetHTML;
window.openMuffleClans = openMuffleClans;
