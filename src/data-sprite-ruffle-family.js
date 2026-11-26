/* Ruffles: the third native species of the Hollow, and the one that thinks in
   kingdoms.

   A Ruffle is a round spirit-creature, close enough to a Puffle to share a den
   and close enough to a Muffle to share a clan, but organised: forty-one
   families spread across nine ranks, from the six common families a new keeper
   meets to the three Primordials the Hollow was built out of. Every family
   carries its own palette, homes, markings, four traits, a three-rung skill
   ladder, a favourite dish, a disliked one, a favourite toy and a favourite
   game, so two Ruffles of the same rank still read as different little people.

   Rows are generated from the family table by RUFFLE_ROW. That is deliberate:
   the fields that must be identical across a family (palette, homes, ladder,
   tastes) live once on the family, and the fields that differ per breed (name,
   rarity, lore, stats) are derived, so a family cannot ship with half its
   breeds pointing at a scene it no longer uses. */

const RUFFLE_TIERS = [
  { id: 't1', name: 'Tier 1 · Common', icon: '🌱', rungs: ['common', 'uncommon'], price: 70, label: 'Common' },
  { id: 't2', name: 'Tier 2 · Uncommon', icon: '🌿', rungs: ['uncommon', 'rare'], price: 95, label: 'Uncommon' },
  { id: 't3', name: 'Tier 3 · Rare', icon: '💠', rungs: ['rare', 'epic'], price: 115, label: 'Rare' },
  { id: 't4', name: 'Tier 4 · Epic', icon: '🔮', rungs: ['epic', 'legendary'], price: 145, label: 'Epic' },
  { id: 't5', name: 'Tier 5 · Legendary', icon: '👑', rungs: ['legendary', 'mythic'], price: 180, label: 'Legendary' },
  { id: 'mythic', name: 'Mythic · Astral Sovereigns', icon: '🌠', rungs: ['mythic'], price: 220, label: 'Mythic' },
  { id: 'primordial', name: 'Primordial · First Ruffles', icon: '🌍', rungs: ['secret'], price: 300, label: 'Primordial' },
  { id: 'corrupted', name: 'Corrupted · Unstable Energy', icon: '🟥', rungs: ['epic', 'mythic'], price: 150, label: 'Corrupted' },
  { id: 'occupation', name: 'Occupation · Kingdom Roles', icon: '🛠️', rungs: ['uncommon', 'rare'], price: 100, label: 'Occupation' },
];

const RUFFLE_STARS = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5, mythic: 6, secret: 7, ultra_secret: 8 };

/* The long road every Ruffle walks, and the shorter, stranger one a rare
   individual finds instead. */
const RUFFLE_EVOLUTION = ['Baby Ruffle', 'Young Ruffle', 'Guardian Ruffle', 'Clan Elder', 'Ascended Ruffle', 'Legendary Form'];
const RUFFLE_RARE_EVOLUTION = ['Legendary Form', 'Mythic Form', 'Primordial Form', 'Realm Guardian'];

const ruffleHex = (hex, amount) => {
  const value = String(hex || '#B69CFF').replace('#', '');
  const num = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  const mix = amount >= 0 ? 255 : 0;
  const ratio = Math.abs(amount);
  const channel = (shift) => {
    const part = (num >> shift) & 255;
    return Math.round(part + (mix - part) * ratio).toString(16).padStart(2, '0');
  };
  return `#${channel(16)}${channel(8)}${channel(0)}`.toUpperCase();
};

/* Nine style keys from two colours: enough for the body, the belly, the ears,
   the iris, the shadow, the headpiece and the paw pads, all in the family's own
   hue rather than a second palette to keep in sync. */
const rufflePalette = (primary, secondary) => ({
  primary,
  secondary,
  belly: ruffleHex(primary, 0.74),
  ear: ruffleHex(primary, 0.42),
  iris: ruffleHex(secondary, 0.28),
  eyeShadow: ruffleHex(primary, -0.58),
  leaf: secondary,
  leafGlow: ruffleHex(secondary, 0.55),
  pads: ruffleHex(primary, 0.55),
});

const ruffleTier = (id) => RUFFLE_TIERS.find((tier) => tier.id === id) || RUFFLE_TIERS[0];

/* One family per line: id, name, icon, rank, two colours, home, scenes, the
   motif the chart art already draws, a signature ability, a three-rung ladder,
   four traits, and the tastes that make it a character rather than a stat line. */
const RUFFLE_FAMILIES = [
  /* ---- Tier 1 ---- */
  { id: 'bloomtail', name: 'Bloomtail', icon: '🌸', tier: 't1', colors: ['#FF9CC8', '#A8F0C6'], home: 'Petal Grove', scenes: ['grove', 'sakura'], motif: 'petal', ability: 'ruffle_tiny_heal',
    skills: [['Tiny Heal', '🩹', 'Mends a scrape with a petal and a hum.'], ['Speed Hop', '🐇', 'Hops twice as far as it looks like it should.'], ['Berry Gather', '🫐', 'Finds a berry for every keeper it likes.']],
    traits: [['Floral ears', '🌷'], ['Petal tail', '🌺'], ['Peaceful', '🕊️'], ['Social', '🤝']],
    likes: 'Honey Flower', dislikes: 'burnt toast', toy: 'Petal Kite', game: 'nectar',
    lore: 'Bloomtail Ruffles keep a garden no one planted and weed it every morning. They hand out berries to anyone who looks tired, which is how the grove ends up full of visitors.' },
  { id: 'pebblepaw', name: 'Pebblepaw', icon: '🪨', tier: 't1', colors: ['#A8A29A', '#D8D2C4'], home: 'Stone Hollow', scenes: ['grove', 'crystal'], motif: 'pebble', ability: 'ruffle_pebble_hop',
    skills: [['Speed Hop', '🐇', 'Crosses a scree slope in three bounds.'], ['Stone Sense', '🧭', 'Feels which rocks are about to shift.'], ['Tiny Heal', '🩹', 'Packs a bruise with cool clay.']],
    traits: [['Stone paws', '🪨'], ['Sure-footed', '⛰️'], ['Stubborn', '🦴'], ['Loyal', '💛']],
    likes: 'Rock Candy', dislikes: 'muddy boots', toy: 'Pebble Puzzle', game: 'dig',
    lore: 'Pebblepaw Ruffles count the stones of a path on the way up and again on the way down. If the numbers differ, they will not use that path again for a season.' },
  { id: 'dewdrop', name: 'Dewdrop', icon: '💧', tier: 't1', colors: ['#7FE3FF', '#CFF6FF'], home: 'Morning Fen', scenes: ['tide', 'bloomroot'], motif: 'drop', ability: 'ruffle_dew_step',
    skills: [['Dew Step', '💧', 'Walks on dew without breaking it.'], ['Splash Guard', '🛡️', 'Catches a fall in a cupped leaf.'], ['Berry Gather', '🫐', 'Knows which fen berries are safe.']],
    traits: [['Dew coat', '💧'], ['Quiet step', '🍃'], ['Tidy', '🧼'], ['Shy', '🙈']],
    likes: 'Moon Dew', dislikes: 'loud thunder', toy: 'Dew Marble', game: 'catch',
    lore: 'Dewdrop Ruffles are the Hollow’s earliest risers. They drink the first drop of the morning and refuse to explain why it tastes better than the second.' },
  { id: 'sunfur', name: 'Sunfur', icon: '☀️', tier: 't1', colors: ['#FFC94D', '#FFE9A8'], home: 'Sunward Rise', scenes: ['savanna', 'night'], motif: 'sun', ability: 'ruffle_sun_warmth',
    skills: [['Warm Nap', '☀️', 'Banks sunlight for a cold night.'], ['Speed Hop', '🐇', 'Runs the ridge line before noon.'], ['Tiny Heal', '🩹', 'Warms a cramped paw.']],
    traits: [['Sunlit fur', '☀️'], ['Warm sleeper', '🛏️'], ['Cheerful', '😊'], ['Proud', '🦚']],
    likes: 'Sun Nectar', dislikes: 'shadows', toy: 'Sun Ball', game: 'pulse',
    lore: 'Sunfur Ruffles nap face-up and wake exactly once, at noon, to check that the sun has not wandered. They consider this a responsible job.' },
  { id: 'mosswhisk', name: 'Mosswhisk', icon: '🌿', tier: 't1', colors: ['#7FC98F', '#C8F0C0'], home: 'Mosslight Hollow', scenes: ['grove', 'mycelium'], motif: 'leaf', ability: 'ruffle_seed_toss',
    skills: [['Seed Toss', '🌱', 'Plants a seed where it lands, politely.'], ['Root Whisper', '🌿', 'Hears a garden’s opinion.'], ['Berry Gather', '🫐', 'Finds the ripe bush first.']],
    traits: [['Mossy fur', '🌿'], ['Green thumb', '🌱'], ['Patient', '🧘'], ['Forgetful', '💭']],
    likes: 'Moss Tea', dislikes: 'paved roads', toy: 'Twig Boomerang', game: 'match',
    lore: 'Mosswhisk Ruffles remember every seed they have ever planted and none of the names of the keepers who watched them do it. They are very sorry about this.' },
  { id: 'cottoncloud', name: 'Cottoncloud', icon: '☁️', tier: 't1', colors: ['#E9F1FF', '#BFD8FF'], home: 'Cloud Shelf', scenes: ['skyisles', 'dream'], motif: 'cloud', ability: 'ruffle_friendly_aura',
    skills: [['Friendly Aura', '💛', 'Nobody feels alone within a hop of it.'], ['Soft Landing', '☁️', 'Falls like a dropped pillow.'], ['Cloud Nap', '💤', 'Sleeps anywhere, wakes rested.']],
    traits: [['Cloud fluff', '☁️'], ['Weightless', '🪶'], ['Gentle', '🤍'], ['Dreamy', '💭']],
    likes: 'Cloud Feast', dislikes: 'rough handling', toy: 'Squish Cube', game: 'copycat',
    lore: 'Cottoncloud Ruffles drift a thumb above the floor and apologise when they land on someone. They are the only Ruffle that has ever been asked to leave a library, twice.' },

  /* ---- One Kingdom · Lanternmere ---- */
  { id: 'lanternmere', name: 'Lanternmere', icon: '🏮', tier: 't1', colors: ['#F5A742', '#7FD8C8'], home: 'Lanternmere', scenes: ['grove', 'night'], motif: 'lantern', ability: 'lantern_court',
    skills: [['Wick Trim', '✂️', 'Trims a wick to the length the hall prefers.'], ['Hearth Watch', '🔥', 'Sits the night fire and never lets it gutter.'], ['Lantern Court', '🏮', 'Calls the three households to one table at dusk.']],
    traits: [['Lantern blaze', '🏮'], ['Candle tail', '🕯️'], ['Night keeper', '🌙'], ['Hospitable', '🫖']],
    likes: 'Moon Dew', dislikes: 'burnt toast', toy: 'Squish Cube', game: 'match',
    lore: 'Lanternmere Ruffles hold court in the one kingdom the three native lineages share, and they take the job literally: every door stays open, every wick stays trimmed, and every visitor is fed before being asked their business.' },

  /* ---- Tier 2 ---- */
  { id: 'crystalcrest', name: 'Crystalcrest', icon: '💎', tier: 't2', colors: ['#5FE3F0', '#BFEFFF'], home: 'Prism Caverns', scenes: ['crystal', 'prismcaverns'], motif: 'crystal', ability: 'ruffle_crystal_ward',
    skills: [['Crystal Shield', '🛡️', 'Facets a blow into harmless light.'], ['Facet Cut', '🔪', 'Sharpens a gem, and an argument.'], ['Gem Ledger', '📒', 'Keeps the hoard’s books.']],
    traits: [['Gem horns', '🦄'], ['Facet fur', '🔷'], ['Collector', '🪙'], ['Proud', '🏆']],
    likes: 'Ring Candy', dislikes: 'dust', toy: 'Glass Bead', game: 'match',
    lore: 'Crystalcrest Ruffles sort treasure by the note it makes when tapped. A cracked bead that rings true outranks a sapphire that thuds, and they will argue this for hours.' },
  { id: 'thunderpaw', name: 'Thunderpaw', icon: '⚡', tier: 't2', colors: ['#FFE14D', '#7FD0FF'], home: 'Storm Peaks', scenes: ['thundercloud', 'aurora'], motif: 'bolt', ability: 'ruffle_lightning_sprint',
    skills: [['Lightning Sprint', '⚡', 'Outruns its own echo.'], ['Static Guard', '🛡️', 'Grounds a shock through its paws.'], ['Storm Call', '🌩️', 'Asks the weather for a small favour.']],
    traits: [['Bolt fur', '⚡'], ['Crackling aura', '🌩️'], ['Competitive', '🏁'], ['Restless', '💨']],
    likes: 'Thunder Bun', dislikes: 'quiet rooms', toy: 'Spark Wand', game: 'starlane',
    lore: 'Thunderpaw Ruffles race the storm and lose on purpose, because a clan that outruns the thunder is showing off. The winner slows at the last ridge and brags about almost winning for a year.' },
  { id: 'emberheart', name: 'Emberheart', icon: '🔥', tier: 't2', colors: ['#FF5A3C', '#FFB05C'], home: 'Emberfall Ridge', scenes: ['ember', 'emberfall'], motif: 'flame', ability: 'ruffle_flame_puff',
    skills: [['Flame Puff', '🔥', 'A warm breath that lights a hearth.'], ['Coal Carry', '🪨', 'Carries a coal without dropping it.'], ['Forge Song', '🎶', 'Hums metal into shape.']],
    traits: [['Ember fluff', '🪔'], ['Firefly sparks', '✨'], ['Brave', '🛡️'], ['Warm', '🔥']],
    likes: 'Hearth Bun', dislikes: 'cold floors', toy: 'Spark Wand', game: 'pulse',
    lore: 'Emberheart Ruffles bank their clan-fire in a shared hearth and never let it go out. Leaving home means carrying one coal in a clay shell, and bringing it back is the closest thing they have to a wedding.' },
  { id: 'frostsnout', name: 'Frostsnout', icon: '❄️', tier: 't2', colors: ['#BFE8FF', '#EAF8FF'], home: 'Frostmere', scenes: ['biome-ice', 'aurora'], motif: 'ice', ability: 'ruffle_ice_wall',
    skills: [['Ice Wall', '🧱', 'Raises a wall of clear ice.'], ['Snow Step', '👣', 'Walks on snow without sinking.'], ['Cold Nap', '❄️', 'Sleeps warm in a snowdrift.']],
    traits: [['Frost fur', '❄️'], ['Ice snout', '🐽'], ['Steady', '🧊'], ['Quiet', '🤫']],
    likes: 'Ice Cube Tumbler', dislikes: 'hot soup', toy: 'Ice Cube Tumbler', game: 'catch',
    lore: 'Frostsnout Ruffles sneeze snow and apologise for it. Their clan keeps a drift of every apology, which is now the size of a hill.' },
  { id: 'tidalfin', name: 'Tidalfin', icon: '🌊', tier: 't2', colors: ['#4FC3F7', '#9BE7FF'], home: 'Tideglass Shore', scenes: ['tide', 'reef'], motif: 'drop', ability: 'ruffle_wave_crash',
    skills: [['Wave Crash', '🌊', 'Rides a wave into a tackle.'], ['Tide Read', '🧭', 'Knows the water before it turns.'], ['Pearl Dive', '🫧', 'Finds what the sea dropped.']],
    traits: [['Fin ears', '🐟'], ['Salt coat', '🧂'], ['Playful', '🎉'], ['Brave', '🛡️']],
    likes: 'Pearl Pop', dislikes: 'still water', toy: 'Pond Frisbee', game: 'catch',
    lore: 'Tidalfin Ruffles surf the same wave every evening and argue about who caught it first. Nobody has ever settled it, and the argument is the point.' },
  { id: 'thornhide', name: 'Thornhide', icon: '🌵', tier: 't2', colors: ['#8FC98F', '#D8C88F'], home: 'Thornsea', scenes: ['savanna', 'mycelium'], motif: 'leaf', ability: 'ruffle_thorn_trap',
    skills: [['Thorn Trap', '🌵', 'Grows a ring of thorns in a heartbeat.'], ['Cactus Nap', '🌵', 'Stores a week of water.'], ['Spine Guard', '🛡️', 'Bristles when a friend is threatened.']],
    traits: [['Thorn tufts', '🌵'], ['Water pouch', '💧'], ['Grumpy', '😾'], ['Protective', '🛡️']],
    likes: 'Cactus Jam', dislikes: 'being hugged', toy: 'Squish Ball', game: 'dig',
    lore: 'Thornhide Ruffles pretend to dislike company and then follow you home. The spines are soft when they are asleep, which is the only time anyone can check.' },

  /* ---- Tier 3 ---- */
  { id: 'starfall', name: 'Starfall', icon: '✨', tier: 't3', colors: ['#5B6BFF', '#B7A6FF'], home: 'Starfall Basin', scenes: ['skyisles', 'night'], motif: 'star', ability: 'ruffle_teleport_hop',
    skills: [['Teleport Hop', '✨', 'Skips the space between two heartbeats.'], ['Star Barrage', '🌠', 'Throws a fistful of small stars.'], ['Sky Chart', '🗺️', 'Reads the night for the way home.']],
    traits: [['Star freckles', '✨'], ['Constellation coat', '🌌'], ['Curious', '🔭'], ['Restless', '💫']],
    likes: 'Star Pop', dislikes: 'cloudy nights', toy: 'Plush Star', game: 'starlane',
    lore: 'Starfall Ruffles hatch looking up. The first thing one does on solid ground is check whether the sky followed it, and it is always faintly disappointed that the answer is no.' },
  { id: 'moonveil', name: 'Moonveil', icon: '🌙', tier: 't3', colors: ['#C9D4FF', '#8F9BFF'], home: 'Moon Hollow', scenes: ['night', 'dream'], motif: 'moon', ability: 'ruffle_lunar_blessing',
    skills: [['Lunar Blessing', '🌙', 'A moonlit ward that eases a bad dream.'], ['Moon Step', '👣', 'Walks where the light does not reach.'], ['Dream Read', '📖', 'Knows what a sleeper is running from.']],
    traits: [['Moon ears', '🌙'], ['Silver veil', '🥈'], ['Gentle', '🕊️'], ['Night-eyed', '🦉']],
    likes: 'Moon Berry', dislikes: 'noon glare', toy: 'Moon Hoop', game: 'copycat',
    lore: 'Moonveil Ruffles curate dreams the way other clans curate gardens. They will quietly remove a nightmare from a sleeping keeper and leave a much smaller, funnier one in its place.' },
  { id: 'skywing', name: 'Skywing', icon: '🌤️', tier: 't3', colors: ['#8CD8FF', '#E0F6FF'], home: 'Sky Isles', scenes: ['skyisles', 'aurora'], motif: 'cloud', ability: 'ruffle_star_barrage',
    skills: [['Star Barrage', '🌠', 'A spray of bright little comets.'], ['Wing Lift', '🪽', 'Coasts on a thermal for hours.'], ['Updraft Call', '🌬️', 'Asks the wind for a lift.']],
    traits: [['Feather tufts', '🪶'], ['Wide wings', '🪽'], ['Bold', '🦅'], ['Show-off', '😎']],
    likes: 'Sky Sugar', dislikes: 'closed windows', toy: 'Wind Kite', game: 'starlane',
    lore: 'Skywing Ruffles measure friendship in height. A friend who has never been carried above the clouds is, in their view, still an acquaintance.' },
  { id: 'dreamdust', name: 'Dreamdust', icon: '💤', tier: 't3', colors: ['#C9B6FF', '#FFE0F0'], home: 'Dreaming Vale', scenes: ['dream', 'night'], motif: 'halo', ability: 'ruffle_dream_shield',
    skills: [['Dream Shield', '🛡️', 'Wraps a sleeper in a soft wall.'], ['Dust Nap', '💤', 'Falls asleep in one breath.'], ['Dream Weave', '🧵', 'Sews two dreams together.']],
    traits: [['Dust coat', '💤'], ['Halo tuft', '😇'], ['Sleepy', '😴'], ['Kind', '💗']],
    likes: 'Dream Tart', dislikes: 'alarm bells', toy: 'Squish Cube', game: 'copycat',
    lore: 'Dreamdust Ruffles are always half asleep and never entirely wrong. They answer questions a second late, with the exact answer the asker needed.' },
  { id: 'shadowstep', name: 'Shadowstep', icon: '🌑', tier: 't3', colors: ['#4A3A6E', '#8A6CC4'], home: 'Shadow Veil', scenes: ['shadowveil', 'night'], motif: 'moon', ability: 'ruffle_invisibility',
    skills: [['Invisibility', '👻', 'Steps out of sight, not out of the room.'], ['Quiet Step', '🤫', 'Moves without moving the air.'], ['Gap Read', '📖', 'Reads what a room is missing.']],
    traits: [['Shadow coat', '🌑'], ['Silent paws', '🐾'], ['Mysterious', '🔮'], ['Wise', '📚']],
    likes: 'Black Honey', dislikes: 'torchlight', toy: 'Shadow Ball', game: 'portalmatch',
    lore: 'Shadowstep Ruffles speak in half-sentences and think finishing one is slightly rude. Their histories are sung as gaps, and a Ruffle who explains itself fully is assumed to be lying.' },
  { id: 'aurorafur', name: 'Aurorafur', icon: '🌈', tier: 't3', colors: ['#8CF0FF', '#FF9CD8'], home: 'Aurora Vale', scenes: ['aurora', 'auroraglacier'], motif: 'rainbow', ability: 'ruffle_aurora_beam',
    skills: [['Aurora Beam', '🌈', 'A ribbon of light that follows its gaze.'], ['Colour Turn', '🎨', 'Shifts its coat to match the moment.'], ['Vale Song', '🎵', 'Sings the light down.']],
    traits: [['Shifting fur', '🎨'], ['Aurora trail', '🌌'], ['Rare', '👀'], ['Serene', '✨']],
    likes: 'Aurora Honey', dislikes: 'grey days', toy: 'Prism Wand', game: 'pulse',
    lore: 'Aurorafur Ruffles appear only when the sky is already lit. Keepers disagree about their colour, their voice and their size, and agree completely that one looked directly at them.' },

  /* ---- Tier 4 ---- */
  { id: 'hollowshade', name: 'Hollowshade', icon: '👁️', tier: 't4', colors: ['#3A2F6E', '#7A5CC4'], home: 'The Deep Veil', scenes: ['shadowveil', 'mycelium'], motif: 'wisp', ability: 'ruffle_portal_creation',
    skills: [['Portal Creation', '🌀', 'Opens a door that was not there.'], ['Veil Sight', '👁️', 'Sees through a wall’s history.'], ['Deep Memory', '🌌', 'Remembers rooms by their echoes.']],
    traits: [['Watcher’s eye', '👁️'], ['Floating wisps', '🌫️'], ['Ancient', '🕯️'], ['Unhurried', '🐢']],
    likes: 'Moonberry', dislikes: 'bright kitchens', toy: 'Veil Lantern', game: 'portalmatch',
    lore: 'Hollowshade Ruffles remember the Hollow before its rooms had names. They answer in nods because words would take too long, and a nod from one is worth a season of advice.' },
  { id: 'stormfang', name: 'Stormfang', icon: '⛈️', tier: 't4', colors: ['#6C7A99', '#BFE8FF'], home: 'Thunderhead Crag', scenes: ['thundercloud', 'aurora'], motif: 'bolt', ability: 'ruffle_weather_control',
    skills: [['Weather Control', '⛈️', 'Borrows a storm for a minute.'], ['Fang Spark', '⚡', 'Bites static into a foe.'], ['Front Sense', '🧭', 'Feels weather three valleys away.']],
    traits: [['Storm fangs', '🦷'], ['Cloud mane', '🌩️'], ['Fierce', '🔥'], ['Loyal', '💛']],
    likes: 'Storm Sugar', dislikes: 'still air', toy: 'Spark Wand', game: 'starlane',
    lore: 'Stormfang Ruffles wear the weather. A dry Stormfang is a warning, and the clan has a word for the particular silence that comes before one shakes itself.' },
  { id: 'voidtail', name: 'Voidtail', icon: '🌌', tier: 't4', colors: ['#2A2450', '#9A7CE8'], home: 'The Quiet Between', scenes: ['shadowveil', 'skyisles'], motif: 'star', ability: 'ruffle_void_pulse',
    skills: [['Void Pulse', '🌌', 'A pulse that pushes rather than burns.'], ['Tail Hollow', '🕳️', 'Stores one small thing nowhere.'], ['Star Quiet', '🤫', 'Silences a room’s noise.']],
    traits: [['Void tail', '🕳️'], ['Star flecks', '✨'], ['Patient', '🧘'], ['Strange', '🌀']],
    likes: 'Voidberry', dislikes: 'crowds', toy: 'Void Orb', game: 'portalmatch',
    lore: 'Voidtail Ruffles keep one object in a pocket that is not anywhere. Ask what it is and they will say "not yet", which is the most complete answer they ever give.' },
  { id: 'runekeeper', name: 'Runekeeper', icon: '📜', tier: 't4', colors: ['#D8C08F', '#8F7A4A'], home: 'Rune Hall', scenes: ['prismcaverns', 'crystal'], motif: 'crystal', ability: 'ruffle_ancient_magic',
    skills: [['Ancient Magic', '📜', 'Reads a rune older than the Hollow.'], ['Rune Ward', '🛡️', 'Writes a ward in the air.'], ['Lore Sense', '🔍', 'Finds the story a stone is hiding.']],
    traits: [['Rune markings', '📜'], ['Ink-stained paws', '🖋️'], ['Scholarly', '📚'], ['Exacting', '🧐']],
    likes: 'Ink Tart', dislikes: 'torn pages', toy: 'Rune Puzzle', game: 'match',
    lore: 'Runekeeper Ruffles copy old inscriptions by paw and never trust a copied one. Their hall holds four hundred versions of the same sentence, and the argument between them is the archive.' },
  { id: 'spiritleaf', name: 'Spiritleaf', icon: '🍃', tier: 't4', colors: ['#7FBF8F', '#CFF0C0'], home: 'Spirit Grove', scenes: ['grove', 'bloomroot'], motif: 'leaf', ability: 'ruffle_spirit_summon',
    skills: [['Spirit Summon', '🍃', 'Calls a leaf-spirit to help.'], ['Green Mend', '🌿', 'Grows a bandage out of moss.'], ['Root Call', '🌳', 'Every root in the grove answers.']],
    traits: [['Leaf crown', '🍃'], ['Moss tufts', '🌿'], ['Gentle', '🕊️'], ['Ancient', '🌳']],
    likes: 'Moss Tea', dislikes: 'cut flowers', toy: 'Leaf Whistle', game: 'nectar',
    lore: 'Spiritleaf Ruffles speak for the grove and are careful about it. They will refuse a request from a keeper they like if the trees would object, and they will say the trees objected even when they did not.' },
  { id: 'frostcrown', name: 'Frostcrown', icon: '👑', tier: 't4', colors: ['#CFE8FF', '#7FB8FF'], home: 'The Winter Court', scenes: ['biome-ice', 'auroraglacier'], motif: 'ice', ability: 'ruffle_freeze_time',
    skills: [['Freeze Time', '⏳', 'Holds a heartbeat still for a breath.'], ['Crown Chill', '👑', 'A cold that demands respect.'], ['Ice Throne', '🧊', 'Raises a seat of clear ice.']],
    traits: [['Ice crown', '👑'], ['Frost mantle', '❄️'], ['Regal', '🫅'], ['Cold', '🧊']],
    likes: 'Ice Cube Tumbler', dislikes: 'warm rooms', toy: 'Ice Sceptre', game: 'guardian',
    lore: 'Frostcrown Ruffles hold court once a winter and hear exactly one petition. The rest wait in the cold, which the court considers part of the judgement.' },

  /* ---- Tier 5 ---- */
  { id: 'celestian', name: 'Celestian', icon: '🌠', tier: 't5', colors: ['#6C5BFF', '#E4D8FF'], home: 'The Star Court', scenes: ['skyisles', 'night'], motif: 'star', ability: 'ruffle_supernova_burst',
    skills: [['Supernova Burst', '💥', 'A small, careful star goes off.'], ['Constellation Forge', '⚒️', 'Hammers a new shape into the sky.'], ['Cosmic Wings', '🪽', 'Wings cut from a star chart.']],
    traits: [['Star crown', '🌠'], ['Cosmic wings', '🪽'], ['Guardian', '🛡️'], ['Vast', '🌌']],
    likes: 'Star Pop', dislikes: 'false wishes', toy: 'Plush Star', game: 'starlane',
    lore: 'Celestian Ruffles guard constellations the way other clans guard doors. They are born once a generation, and every one of them can name the star it was born under without being told.' },
  { id: 'titanclaw', name: 'Titanclaw', icon: '🏔️', tier: 't5', colors: ['#B08A5A', '#E8D2A8'], home: 'The Roots of the World', scenes: ['savanna', 'crystal'], motif: 'pebble', ability: 'ruffle_earthquake_roar',
    skills: [['Earthquake Roar', '💥', 'A shout the mountain repeats.'], ['Crystal Armor', '🛡️', 'Grows plates of clear stone.'], ['Boulder Strike', '🪨', 'Throws a hill at a problem.']],
    traits: [['Stone claws', '🐾'], ['Mountain back', '🏔️'], ['Unshakeable', '🪨'], ['Protective', '🛡️']],
    likes: 'Rock Candy', dislikes: 'trembling ground', toy: 'Boulder Ball', game: 'guardian',
    lore: 'Titanclaw Ruffles stand between a village and the weather. They do not negotiate with either, and the villages have learned to leave a plate out on the ridge.' },
  { id: 'oceanheart', name: 'Oceanheart', icon: '🌊', tier: 't5', colors: ['#2F7FD8', '#8FE0FF'], home: 'The Drowned Throne', scenes: ['tide', 'reef'], motif: 'drop', ability: 'ruffle_tsunami_call',
    skills: [['Tsunami Call', '🌊', 'Asks the sea for one wave, politely.'], ['Leviathan Song', '🐋', 'A note the deep answers.'], ['Healing Rain', '🌧️', 'Rain that closes a wound.']],
    traits: [['Tide mane', '🌊'], ['Pearl heart', '🦪'], ['Ruler', '👑'], ['Ancient', '🐢']],
    likes: 'Pearl Pop', dislikes: 'stagnant ponds', toy: 'Pond Frisbee', game: 'catch',
    lore: 'Oceanheart Ruffles rule a sea nobody has mapped. Sailors who meet one remember the song and not the route, which is exactly how the throne stays drowned.' },
  { id: 'infernofluff', name: 'Infernofluff', icon: '🔥', tier: 't5', colors: ['#E8442E', '#FFC24D'], home: 'The Cinder Throne', scenes: ['ember', 'emberfall'], motif: 'flame', ability: 'ruffle_meteor_shower',
    skills: [['Meteor Shower', '☄️', 'Calls down warm stones.'], ['Lava Storm', '🌋', 'A weather of slow fire.'], ['Phoenix Rebirth', '🐦‍🔥', 'Comes back brighter, once.']],
    traits: [['Ash mane', '🪶'], ['Ember heart', '🔥'], ['Fierce', '⚔️'], ['Reborn', '🐦‍🔥']],
    likes: 'Ember Jam', dislikes: 'rain', toy: 'Spark Wand', game: 'pulse',
    lore: 'Infernofluff Ruffles have all died at least once and find the subject boring. Ask about the rebirth and they will change the subject to lunch.' },

  /* ---- Mythic ---- */
  { id: 'solara', name: 'Solara', icon: '☀️', tier: 'mythic', colors: ['#FFC21F', '#FFF0A8'], home: 'The Golden Throne', scenes: ['savanna', 'night'], motif: 'sun', ability: 'ruffle_solar_eclipse',
    skills: [['Solar Eclipse', '🌗', 'Turns the day down for a moment.'], ['Infinite Light', '☀️', 'A light with no far edge.'], ['Resurrection Blessing', '🕊️', 'Gives a fallen friend one more morning.']],
    traits: [['Sun crown', '👑'], ['Gold mane', '🦁'], ['Sovereign', '🫅'], ['Generous', '🎁']],
    likes: 'Sun Nectar', dislikes: 'endless night', toy: 'Sun Disc', game: 'guardian',
    lore: 'Solara is the Golden Sun Queen, and every clan that has ever been afraid of the dark has left her something. She keeps all of it, and she knows which gift came from which frightened village.' },
  { id: 'lunaris', name: 'Lunaris', icon: '🌙', tier: 'mythic', colors: ['#BFD0FF', '#7F9CFF'], home: 'The Moon Garden', scenes: ['night', 'dream'], motif: 'moon', ability: 'ruffle_moonfall',
    skills: [['Moonfall', '🌙', 'Brings a little of the moon down.'], ['Dream Walking', '💤', 'Walks into a sleeping mind, invited.'], ['Celestial Protection', '🛡️', 'A shield made of moonlight.']],
    traits: [['Moon crown', '🌙'], ['Silver veil', '🥈'], ['Guardian', '🛡️'], ['Gentle', '🕊️']],
    likes: 'Moon Berry', dislikes: 'loud mornings', toy: 'Moon Hoop', game: 'copycat',
    lore: 'Lunaris guards the Moon Garden, where every dreamed-of creature is planted until it is ready to be met. She is patient about it, and she has been patient for a very long time.' },
  { id: 'nebulon', name: 'Nebulon', icon: '🌌', tier: 'mythic', colors: ['#8A6CFF', '#FF9CD8'], home: 'The Spiral Court', scenes: ['skyisles', 'prismcaverns'], motif: 'rainbow', ability: 'ruffle_gravity_shift',
    skills: [['Gravity Shift', '🪐', 'Decides which way is down.'], ['Black Hole Pulse', '🕳️', 'A pull that tidies a battlefield.'], ['Cosmic Creation', '🌠', 'Makes one small new star.']],
    traits: [['Galaxy coat', '🌌'], ['Spiral horns', '🌀'], ['Warden', '🛡️'], ['Detached', '🌑']],
    likes: 'Nebula Fizz', dislikes: 'straight lines', toy: 'Orbit Ring', game: 'portalmatch',
    lore: 'Nebulon is the Galaxy Warden and has never once been seen in the same shape twice. Keepers who sketch him disagree so completely that the court keeps all the sketches, labelled "probably".' },

  /* ---- Primordial ---- */
  { id: 'aetherion', name: 'Aetherion', icon: '✨', tier: 'primordial', colors: ['#FFF4C4', '#C9B6FF'], home: 'The First Room', scenes: ['skyisles', 'prismcaverns'], motif: 'halo', ability: 'ruffle_create_species',
    skills: [['Create New Species', '🧬', 'Draws a creature and lets it stay.'], ['Rewrite Reality', '📜', 'Edits one small rule of the world.'], ['Universal Blessing', '🌟', 'Every Ruffle in the Hollow feels it.']],
    traits: [['First light', '✨'], ['Maker’s paws', '🖌️'], ['Creator', '🌍'], ['Unhurried', '🐢']],
    likes: 'First Harvest', dislikes: 'wasted potential', toy: 'First Spark', game: 'copycat',
    lore: 'Aetherion is the Creator of Magic, and the Hollow is the drawing he did not throw away. He still visits, mostly to check that the ink has held.' },
  { id: 'umbryx', name: 'Umbryx', icon: '🌑', tier: 'primordial', colors: ['#241A4A', '#8B6CE0'], home: 'The Shadow Realm', scenes: ['shadowveil', 'night'], motif: 'wisp', ability: 'ruffle_shadow_realm',
    skills: [['Shadow Realm Travel', '🚪', 'Walks the realm behind the walls.'], ['Darkness Manipulation', '🌑', 'Moves a shadow like furniture.'], ['Nightmare Creation', '😱', 'Builds a fear, carefully, to be beaten.']],
    traits: [['Shadow mantle', '🌑'], ['Realm key', '🔑'], ['Keeper', '🕯️'], ['Honest', '⚖️']],
    likes: 'Black Honey', dislikes: 'false comfort', toy: 'Realm Key', game: 'portalmatch',
    lore: 'Umbryx keeps the shadows the Hollow cannot use and refuses to let them rot. Every nightmare in the world was made by him on purpose, so that someone would have something to defeat.' },
  { id: 'gaiafluff', name: 'Gaiafluff', icon: '🌍', tier: 'primordial', colors: ['#7FC98F', '#C8F0C0'], home: 'The First Grove', scenes: ['grove', 'bloomroot'], motif: 'leaf', ability: 'ruffle_instant_forest',
    skills: [['Instant Forest Growth', '🌳', 'A forest in the time it takes to blink.'], ['Animal Communication', '🐾', 'Every creature answers, once.'], ['Life Bloom', '🌸', 'Brings a dead season back.']],
    traits: [['Forest mantle', '🌳'], ['Bloom paws', '🌸'], ['Mother', '🌍'], ['Fierce', '🐻']],
    likes: 'First Harvest', dislikes: 'clear-cutting', toy: 'Seed Pouch', game: 'nectar',
    lore: 'Gaiafluff is the Mother of Nature and answers to no court. When the Hollow was young she planted the first grove, and she has been quietly correcting everyone’s gardening ever since.' },

  /* ---- Corrupted ---- */
  { id: 'glitch', name: 'Glitch', icon: '🟥', tier: 'corrupted', colors: ['#FF2E6D', '#7A5CFF'], home: 'The Broken Frame', scenes: ['cybergrid', 'prismcaverns'], motif: 'pixel', ability: 'ruffle_data_corruption',
    skills: [['Data Corruption', '🟥', 'Makes a rule stutter.'], ['Clone Creation', '👥', 'One copy, briefly wrong.'], ['Reality Error', '⚠️', 'The world skips a frame.']],
    traits: [['Pixel fur', '🟥'], ['Flickering', '📺'], ['Curious', '🔍'], ['Unstable', '⚠️']],
    likes: 'Static Chew', dislikes: 'being saved over', toy: 'Pixel Cube', game: 'pulse',
    lore: 'Glitch Ruffles appear where Hollow energy has gone unstable, and they are not sure whether they are a species or a symptom. They ask a lot of questions and occasionally answer one before it is asked.' },
  { id: 'voidborn', name: 'Voidborn', icon: '🌌', tier: 'corrupted', colors: ['#1A1440', '#B08CFF'], home: 'The Tear', scenes: ['shadowveil', 'skyisles'], motif: 'star', ability: 'ruffle_dimensional_tear',
    skills: [['Dimensional Tear', '🕳️', 'Opens a seam that should not open.'], ['Energy Drain', '🌀', 'Takes the warmth out of a room.'], ['Shadow Nova', '💥', 'A quiet explosion of dark.']],
    traits: [['Void coat', '🌌'], ['Torn edges', '🕳️'], ['Hungry', '🌀'], ['Old', '🕯️']],
    likes: 'Voidberry', dislikes: 'bright rooms', toy: 'Void Orb', game: 'portalmatch',
    lore: 'Voidborn Ruffles came through a tear and have been trying to go home ever since. The clan has decided they are homesick rather than hostile, and treats them accordingly.' },
  { id: 'wraith', name: 'Wraith', icon: '👻', tier: 'corrupted', colors: ['#CFE8F0', '#8FA8C9'], home: 'The Hollow Between', scenes: ['shadowveil', 'dream'], motif: 'wisp', ability: 'ruffle_spirit_possession',
    skills: [['Spirit Possession', '👻', 'Borrows a body for one polite minute.'], ['Fear Aura', '😱', 'A chill with an opinion.'], ['Ghost Form', '🌫️', 'Steps half out of the world.']],
    traits: [['Ghost fur', '👻'], ['Cold paws', '🧊'], ['Playful', '🎭'], ['Lonely', '🕯️']],
    likes: 'Spirit Tart', dislikes: 'being forgotten', toy: 'Ghost Bell', game: 'copycat',
    lore: 'Wraith Ruffles are the Hollow’s unfinished goodbyes. They are not frightening on purpose; they simply arrive at the exact moment someone was thinking about them.' },

  /* ---- Occupation ---- */
  { id: 'artisan', name: 'Artisan', icon: '🛠️', tier: 'occupation', colors: ['#D8A35A', '#FFE0B0'], home: 'The Craft Hall', scenes: ['lanternbay', 'crystal'], motif: 'gear', ability: 'ruffle_craft_boost',
    skills: [['Craft Boost', '🛠️', 'Makes the next thing better than it should be.'], ['Resource Saver', '📦', 'Stretches a scrap into a part.'], ['Quality Bonus', '⭐', 'Finds the flaw before anyone else.']],
    traits: [['Tool paws', '🔧'], ['Sawdust coat', '🪵'], ['Patient', '🧘'], ['Proud', '🏆']],
    likes: 'Honey Nut Loaf', dislikes: 'wasted material', toy: 'Gear Kit', game: 'match',
    lore: 'Artisan Ruffles judge a room by its hinges. They will fix a door without asking, then stand near it until someone notices.' },
  { id: 'explorer', name: 'Explorer', icon: '🧭', tier: 'occupation', colors: ['#8FC9A8', '#E8E0B0'], home: 'The Waystation', scenes: ['savanna', 'skyisles'], motif: 'star', ability: 'ruffle_hidden_treasure',
    skills: [['Hidden Treasure Detection', '💰', 'Knows when a wall is hiding something.'], ['Faster Travel', '🥾', 'Cuts a day off any road.'], ['Secret Path Discovery', '🗺️', 'Finds the door behind the door.']],
    traits: [['Trail coat', '🥾'], ['Map paws', '🗺️'], ['Restless', '💨'], ['Bold', '🦅']],
    likes: 'Trail Mix', dislikes: 'dead ends', toy: 'Brass Compass', game: 'dig',
    lore: 'Explorer Ruffles keep maps of places they have not been yet. The maps are wrong on purpose, because a correct map is a spoiler.' },
  { id: 'guardian', name: 'Guardian', icon: '🛡️', tier: 'occupation', colors: ['#9AB8D8', '#E0ECFF'], home: 'The Gatehouse', scenes: ['grove', 'lanternbay'], motif: 'crown', ability: 'ruffle_shield_dome',
    skills: [['Shield Dome', '🛡️', 'A dome over everyone behind it.'], ['Team Protection', '🤝', 'Takes the hit meant for a friend.'], ['Fortress Aura', '🏰', 'The ground itself stands firm.']],
    traits: [['Guard plate', '🛡️'], ['Steady paws', '🐾'], ['Dutiful', '⚖️'], ['Kind', '💗']],
    likes: 'Warm Soup', dislikes: 'broken promises', toy: 'Wooden Sword', game: 'guardian',
    lore: 'Guardian Ruffles are stationed at every gate in the Hollow and consider sleep a temporary dereliction of duty. They are extremely polite about it.' },
  { id: 'scholar', name: 'Scholar', icon: '📚', tier: 'occupation', colors: ['#B0A8FF', '#E8E4FF'], home: 'The Long Library', scenes: ['lanternbay', 'prismcaverns'], motif: 'crystal', ability: 'ruffle_faster_learning',
    skills: [['Faster Learning', '📚', 'Reads a page in the time it takes to turn it.'], ['Rune Decoding', '🔍', 'Cracks a cipher by staring at it.'], ['Ancient Lore Detection', '📜', 'Smells a story on a stone.']],
    traits: [['Ink coat', '🖋️'], ['Spectacles', '👓'], ['Curious', '🔍'], ['Pedantic', '🧐']],
    likes: 'Ink Tart', dislikes: 'dog-eared pages', toy: 'Rune Puzzle', game: 'cardclash',
    lore: 'Scholar Ruffles have read the Hollow’s history and disagree with most of it. The library keeps two copies of everything: the version that happened and the version they prefer.' },
];

/* ---- Tastes that bite ---------------------------------------------------
   Every family names a dish it loves and one it refuses, but a taste only
   means something if the kitchen can cook it. Each name is matched against the
   real food table, then a stable fallback pick keeps a renamed dish from
   leaving a family with a dead favourite. The printed taste is overwritten
   with the catalogue name so the sheet and the shop say the same words. */
const RUFFLE_DISH_POOL = (typeof FOODS !== 'undefined' && FOODS)
  ? (typeof FOOD_KEYS !== 'undefined' ? FOOD_KEYS : Object.keys(FOODS)).filter((key) => {
    const food = FOODS[key];
    return food && !food.rebirth && !food.stageBoost && !food.giftOnly && !food.hidden;
  })
  : [];
const ruffleDishKey = (name, seed) => {
  if (!RUFFLE_DISH_POOL.length) return null;
  const want = String(name || '').trim().toLowerCase();
  const exact = RUFFLE_DISH_POOL.find((key) => String(FOODS[key].name).toLowerCase() === want);
  if (exact) return exact;
  let hash = 0;
  for (const ch of String(seed)) hash = (hash * 31 + ch.charCodeAt(0)) % 100003;
  return RUFFLE_DISH_POOL[hash % RUFFLE_DISH_POOL.length];
};
RUFFLE_FAMILIES.forEach((family) => {
  const liked = ruffleDishKey(family.likes, `${family.id}-like`);
  let disliked = ruffleDishKey(family.dislikes, `${family.id}-dislike`);
  if (disliked === liked) {
    const at = RUFFLE_DISH_POOL.indexOf(liked);
    disliked = RUFFLE_DISH_POOL[(at + 1) % RUFFLE_DISH_POOL.length] || disliked;
  }
  family.likedFood = liked || null;
  family.dislikedFood = disliked && disliked !== liked ? disliked : null;
  if (liked && FOODS[liked]) family.likes = FOODS[liked].name;
  if (family.dislikedFood && FOODS[family.dislikedFood]) family.dislikes = FOODS[family.dislikedFood].name;
});

/* Headpiece motifs are the ones the chart art already draws, so a new kingdom
   never asks for a shape the painter does not have. */
const RUFFLE_MOTIFS = RUFFLE_FAMILIES.reduce((map, family) => {
  map[family.id] = family.motif || 'star';
  return map;
}, {});

const RUFFLE_GENES = {
  common: { name: 'Common Spark', desc: 'Joy fades 6% slower.', effect: { joyMod: 0.94 } },
  uncommon: { name: 'Clan Spark', desc: 'Tasks pay 4 extra coins.', effect: { taskCoins: 4 } },
  rare: { name: 'Keen Spark', desc: 'XP gains 8%.', effect: { xpMod: 1.08 } },
  epic: { name: 'Deep Spark', desc: 'Bond builds 10% faster and 3 coins per pet.', effect: { bondMod: 1.1, petCoins: 3 } },
  legendary: { name: 'Royal Spark', desc: 'Night games pay 6 coins and XP gains 8%.', effect: { nightCoins: 6, xpMod: 1.08 } },
  mythic: { name: 'Sovereign Spark', desc: 'Night games pay 8 coins, bond 10% faster, XP 10%.', effect: { nightCoins: 8, bondMod: 1.1, xpMod: 1.1 } },
  secret: { name: 'Primordial Spark', desc: 'Foundational magic: XP 14%, bond 12%, 8 night coins.', effect: { xpMod: 1.14, bondMod: 1.12, nightCoins: 8 } },
  ultra_secret: { name: 'Realm Spark', desc: 'Realm-tier: XP 16%, bond 14%, 10 night coins.', effect: { xpMod: 1.16, bondMod: 1.14, nightCoins: 10 } },
};

const RUFFLE_PRICES = { common: 70, uncommon: 95, rare: 120, epic: 150, legendary: 185, mythic: 225, secret: 300, ultra_secret: 420 };

const ruffleSkillRungs = (family) => family.skills.map((skill, index) => ({
  name: skill[0], icon: skill[1], blurb: skill[2], level: [1, 15, 35][index],
}));

const ruffleRow = (family, breedIndex, breedName, realmSuffix) => {
  const tier = ruffleTier(family.tier);
  const rung = tier.rungs[Math.min(breedIndex, tier.rungs.length - 1)];
  const key = breedIndex === 0 ? `rf_${family.id}` : `rf_${family.id}_${realmSuffix}`;
  const palette = rufflePalette(family.colors[0], family.colors[1]);
  /* Each later breed shifts one step lighter, so a clan's three faces read as
     the same family in three lights rather than three unrelated sprites. */
  const style = breedIndex === 0 ? palette : {
    ...palette,
    primary: ruffleHex(palette.primary, 0.16 * breedIndex),
    secondary: ruffleHex(palette.secondary, 0.12 * breedIndex),
    ear: ruffleHex(palette.ear, 0.12 * breedIndex),
  };
  const rarity = rung;
  const spec = typeof RARITY_SPEC !== 'undefined' ? RARITY_SPEC[rarity] : null;
  const gene = RUFFLE_GENES[rarity] || RUFFLE_GENES.common;
  const skills = ruffleSkillRungs(family);
  return {
    key, element: key, clan: family.id, speciesName: 'Ruffle', speciesLabel: 'RUFFLE CLAN',
    name: breedName, short: family.name, icon: family.icon,
    tier: rarity, rarity, rarityLabel: tier.label, stars: RUFFLE_STARS[rarity] || 1,
    color: spec ? spec.color : null,
    puffleElement: family.name, habitatLabel: family.home, habitats: family.scenes.slice(),
    likes: family.likes, dislikes: family.dislikes, favoriteToy: family.toy, favoriteGame: family.game,
    likedFood: family.likedFood || null, dislikedFood: family.dislikedFood || null,
    price: RUFFLE_PRICES[rarity] || tier.price,
    titan: `${family.name} Titan`,
    style,
    personality: family.traits.slice(0, 4).map((trait) => `${trait[1]} ${trait[0]}`),
    lore: family.lore,
    stats: {
      fluffiness: Math.min(100, 60 + (RUFFLE_STARS[rarity] || 1) * 5),
      cuddliness: Math.min(100, 58 + (RUFFLE_STARS[rarity] || 1) * 5),
      magic: Math.min(100, 52 + (RUFFLE_STARS[rarity] || 1) * 7),
      joy: Math.min(100, 62 + (RUFFLE_STARS[rarity] || 1) * 4),
      luck: Math.min(100, 48 + (RUFFLE_STARS[rarity] || 1) * 6),
    },
    gene: { name: `${family.name} ${gene.name}`, icon: family.icon, desc: gene.desc, effect: gene.effect },
    traits: family.traits.map((trait, index) => ({
      name: trait[0], icon: trait[1], level: [1, 5, 12, 20][index], bond: [0, 10, 30, 60][index],
    })),
    locked: [
      { name: skills[1].name, icon: skills[1].icon, level: 30, bond: 0 },
      { name: skills[2].name, icon: skills[2].icon, level: 45, bond: 90 },
    ],
    skills,
    abilities: [family.ability],
  };
};

const RUFFLE_BREED_SUFFIX = ['', 'Elder', 'Ascended'];

/* Two faces for a rank-and-file kingdom, one for the rulers: a sovereign is a
   person, not a line, and giving Solara a second coat would read as a recolour. */
const RUFFLE_BREED_COUNT = { t1: 2, t2: 2, t3: 2, t4: 2, t5: 2, mythic: 1, primordial: 1, corrupted: 2, occupation: 2 };

const SPRITE_RUFFLE_FAMILY = RUFFLE_FAMILIES.flatMap((family) => {
  const count = RUFFLE_BREED_COUNT[family.tier] || 1;
  return Array.from({ length: count }, (_, index) => {
    const suffix = RUFFLE_BREED_SUFFIX[index] || '';
    const name = suffix ? `${family.name} ${suffix}` : `${family.name} Ruffle`;
    return ruffleRow(family, index, name, (suffix || 'base').toLowerCase());
  });
});

const SPRITE_RUFFLE_FAMILY_BY_ELEMENT = SPRITE_RUFFLE_FAMILY.reduce((map, row) => {
  map[row.element] = row;
  return map;
}, {});

const RUFFLE_FAMILY_BY_ID = RUFFLE_FAMILIES.reduce((map, family) => {
  map[family.id] = family;
  return map;
}, {});

function spriteRuffleFamilyFor(sprite) {
  if (!sprite || !sprite.element) return null;
  const direct = SPRITE_RUFFLE_FAMILY_BY_ELEMENT[sprite.element];
  if (direct) return direct;
  const variantOf = typeof ELEMENTS !== 'undefined' && ELEMENTS[sprite.element] ? ELEMENTS[sprite.element].variantOf : null;
  return variantOf ? SPRITE_RUFFLE_FAMILY_BY_ELEMENT[variantOf] || null : null;
}

function ruffleFamilyOf(value) {
  const row = value && value.clan ? value : spriteRuffleFamilyFor(value);
  return row ? RUFFLE_FAMILY_BY_ID[row.clan] || null : null;
}

function ruffleFamilyBreeds(familyId) {
  return SPRITE_RUFFLE_FAMILY.filter((row) => row.clan === familyId);
}

function ruffleFamiliesByTier(tierId) {
  return RUFFLE_FAMILIES.filter((family) => family.tier === tierId);
}

(function registerSpriteRuffleFamily() {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS) return;
  const table = typeof window !== 'undefined' ? window.LUMI_PUFFLE_VARIANTS : null;
  SPRITE_RUFFLE_FAMILY.forEach((row) => {
    const family = RUFFLE_FAMILY_BY_ID[row.clan];
    if (!ELEMENTS[row.key]) {
      ELEMENTS[row.key] = {
        name: row.name,
        primary: row.style.primary,
        light: row.style.secondary,
        deep: row.style.eyeShadow,
        accent: row.style.iris,
        trait: `${row.icon} ${row.name} — ${row.personality.join(' · ')}`,
        blurb: row.lore,
        greeting: 'The clan sent me. I am the whole welcome party.',
        likes: row.likes,
        puffleStyle: row.key,
        puffleElement: row.puffleElement,
        collectionTier: row.tier,
        collectionTierName: row.rarityLabel,
        spriteRuffleFamily: row.key,
        ruffleClan: row.clan,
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
        motif: RUFFLE_MOTIFS[row.clan] || 'star',
      };
    }
    if (typeof GENE_POWERS !== 'undefined') GENE_POWERS[row.key] = row.gene;
    if (typeof TITAN_NAMES !== 'undefined') TITAN_NAMES[row.key] = row.titan;
    if (typeof TYPE_EGG_BASE_PRICE !== 'undefined') TYPE_EGG_BASE_PRICE[row.key] = row.price;
    if (typeof TYPE_EGG_PRICE !== 'undefined' && typeof discountedEggPrice === 'function') TYPE_EGG_PRICE[row.key] = discountedEggPrice(row.price);
    if (typeof NAME_START !== 'undefined') NAME_START[row.key] = [row.short.split(' ')[0], 'Ruffle', 'Tuft', 'Clan'];
    if (typeof ELEMENT_KEYS !== 'undefined' && !ELEMENT_KEYS.includes(row.key)) ELEMENT_KEYS.push(row.key);
    if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(row.key)) TYPE_EGG_SPECIES.push(row.key);
    if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(row.key)) WILD_SPECIES.push(row.key);
    row.habitats.forEach((scene) => {
      if (typeof SCENES !== 'undefined' && SCENES[scene] && !SCENES[scene].species.includes(row.key)) SCENES[scene].species.push(row.key);
    });
    /* A family's name is what the Hollow calls its people, so it is registered
       once here rather than repeated on every breed. */
    if (family && typeof ELEMENTS === 'object' && ELEMENTS[row.key] && !ELEMENTS[row.key].ruffleKingdom) ELEMENTS[row.key].ruffleKingdom = family.name;
  });
  if (table && typeof window.lumiPuffleSortKeys === 'function') window.LUMI_PUFFLE_VARIANT_KEYS = window.lumiPuffleSortKeys();
})();

/* The kingdom sheet: every rank, every family, its tastes and its ladder. */
/* ---- Family crests ------------------------------------------------------
   A crest is the smallest piece of art a family can own: its two colours and
   the motif the chart already draws, in one 24px badge. It is drawn rather than
   painted so every one of the forty-one families has an identity today, and so
   a new family gets one the moment it is added to the table. */
const RUFFLE_CREST_MARKS = {
  petal: '<circle cx="12" cy="7.5" r="3.4"/><circle cx="12" cy="16.5" r="3.4"/><circle cx="7.5" cy="12" r="3.4"/><circle cx="16.5" cy="12" r="3.4"/>',
  pebble: '<ellipse cx="8" cy="15" rx="5" ry="3.6"/><ellipse cx="16" cy="10" rx="4" ry="3"/>',
  drop: '<path d="M12 4c4 5 6 7.4 6 10a6 6 0 0 1-12 0c0-2.6 2-5 6-10Z"/>',
  sun: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7" stroke-width="1.6" fill="none"/>',
  leaf: '<path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14Z"/><path d="M6 18 15 9" stroke-width="1.4" fill="none"/>',
  cloud: '<circle cx="8.5" cy="14" r="4.2"/><circle cx="15" cy="12" r="5"/><circle cx="12" cy="16.5" r="4"/>',
  star: '<path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8Z"/>',
  moon: '<path d="M15.5 4a8.5 8.5 0 1 0 4.6 14.7A9.6 9.6 0 0 1 15.5 4Z"/>',
  crystal: '<path d="M12 3 20 12l-8 9-8-9Z"/><path d="M12 3v18M4 12h16" stroke-width="1.1" fill="none"/>',
  bolt: '<path d="m13 3-7 10h5l-1 8 8-11h-5Z"/>',
  ice: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke-width="1.9" fill="none"/>',
  flame: '<path d="M12 3c5 5 7 7.6 7 11a7 7 0 0 1-14 0c0-2.2 1.4-4 3-5.4.3 1.6 1 2.6 2 3.2C10 9 10.6 6 12 3Z"/>',
  gear: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1" stroke-width="2" fill="none"/>',
  pixel: '<rect x="5" y="5" width="6" height="6"/><rect x="13" y="5" width="6" height="6"/><rect x="5" y="13" width="6" height="6"/><rect x="13" y="13" width="6" height="6"/>',
  halo: '<circle cx="12" cy="12" r="7.4" fill="none" stroke-width="3"/>',
  crown: '<path d="M3.6 8.6 7 13l5-7 5 7 3.4-4.4-1.4 10H5Z"/>',
  wisp: '<path d="M18 17c-4 2-8 .4-8-3.2 0-3 3-4.4 5-2.6 1.7 1.5.4 4-2 3.4" stroke-width="2" fill="none"/>',
  thorn: '<path d="m12 3 3 5 5 1-4 3.6.8 5.4-4.8-2.4-4.8 2.4.8-5.4L4 9l5-1Z"/>',
  shell: '<path d="M12 20c-5 0-8-3.4-8-7.6C4 7.6 7.6 4 12 4s8 3.6 8 8.4C20 16.6 17 20 12 20Z"/><path d="M12 20V8M8 19l2-9M16 19l-2-9" stroke-width="1.2" fill="none"/>',
};
function ruffleCrestSVG(family) {
  const mark = RUFFLE_CREST_MARKS[family.motif] || RUFFLE_CREST_MARKS.star;
  const primary = family.colors[0];
  const secondary = family.colors[1];
  return `<svg class="ruffle-crest" data-ruffle-crest="${family.id}" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="vertical-align:-5px;margin-right:5px;overflow:visible">
    <circle cx="12" cy="12" r="11" fill="${secondary}" opacity=".28"/>
    <circle cx="12" cy="12" r="11" fill="none" stroke="${primary}" stroke-width="1.2" opacity=".85"/>
    <g fill="${primary}" stroke="${secondary}" stroke-width="1" stroke-linejoin="round">${mark}</g>
  </svg>`;
}

function ruffleKingdomHTML() {
  const esc = typeof window !== 'undefined' && typeof window.esc === 'function'
    ? window.esc : ((value) => String(value == null ? '' : value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const gameLabel = (key) => (typeof GAME_INFO === 'object' && GAME_INFO[key] && GAME_INFO[key].name) || key;
  return RUFFLE_TIERS.map((tier) => {
    const families = ruffleFamiliesByTier(tier.id);
    if (!families.length) return '';
    return `<div class="card ruffle-tier" data-ruffle-tier="${tier.id}" style="padding:11px;margin-top:9px">
      <div class="between"><b style="font-size:13px">${tier.icon} ${esc(tier.name)}</b><span class="chip">${families.length} families</span></div>
      ${families.map((family) => {
        const rows = ruffleFamilyBreeds(family.id);
        const ability = typeof abilityInfo === 'function' ? abilityInfo(family.ability) : null;
        const skills = ruffleSkillRungs(family);
        return `<div class="ruffle-family" data-ruffle-family="${family.id}" style="margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08)">
          <div class="between" style="align-items:flex-start;gap:8px">
            <div><b>${ruffleCrestSVG(family)}${family.icon} ${esc(family.name)}</b><div class="tiny muted" style="margin-top:2px">${esc(family.home)} · ${esc(family.colors.join(' / '))}</div></div>
            <span class="ruffle-swatches">${family.colors.map((color) => `<i style="background:${color}"></i>`).join('')}</span>
          </div>
          <p class="tiny" style="margin:6px 0 0;line-height:1.5">${esc(family.lore)}</p>
          <div class="wiki-hybrid-list" style="margin-top:6px">${family.traits.map((trait) => `<span class="chip">${trait[1]} ${esc(trait[0])}</span>`).join('')}</div>
          <div class="tiny" style="margin-top:6px;line-height:1.55">${ability ? `<b>${ability.icon} ${esc(ability.name)}</b> — ${esc(ability.blurb)}` : ''}</div>
          <div class="tiny muted" style="margin-top:4px;line-height:1.6">${skills.map((skill) => `<b>Lv ${skill.level}</b> ${skill.icon} ${esc(skill.name)} — ${esc(skill.blurb)}`).join('<br>')}</div>
          <div class="tiny" style="margin-top:6px;line-height:1.55">🍽 Likes <b>${esc(family.likes)}</b> · 🚫 Dislikes <b>${esc(family.dislikes)}</b> · 🧸 <b>${esc(family.toy)}</b> · 🎮 <b>${esc(gameLabel(family.game))}</b></div>
          <div class="wiki-habitat-list" style="margin-top:6px">${rows.map((row) => `<div class="wiki-habitat-row" data-ruffle-breed="${esc(row.key)}">
            <span class="wh-emoji">${row.icon}</span>
            <span class="wh-copy"><b>${esc(row.name)}</b><span>${'★'.repeat(Math.min(8, row.stars))} · ${esc(row.rarityLabel)} · 🪙 ${Number(row.price).toLocaleString()}</span></span>
          </div>`).join('')}</div>
        </div>`;
      }).join('')}
    </div>`;
  }).join('');
}

function openRuffleKingdom() {
  if (typeof openSheet !== 'function') return;
  openSheet({
    title: '🐾 Ruffle kingdoms',
    sub: `${RUFFLE_FAMILIES.length} families · ${SPRITE_RUFFLE_FAMILY.length} breeds · ${RUFFLE_TIERS.length} ranks`,
    body: `<p class="tiny muted" style="line-height:1.5">Ruffles are the Hollow’s kingdom-builders: ${RUFFLE_FAMILIES.length} families across nine ranks, from the six common clans a new keeper meets to the three Primordials the Hollow was built out of. Every family keeps its own homes, markings, tastes, toy, game and skill ladder.</p>
      <p class="tiny muted" style="line-height:1.5">Every Ruffle can walk ${RUFFLE_EVOLUTION.join(' → ')}. A rare individual finds the other road instead: ${RUFFLE_RARE_EVOLUTION.join(' → ')}.</p>
      ${ruffleKingdomHTML()}`,
  });
}

window.RUFFLE_TIERS = RUFFLE_TIERS;
window.RUFFLE_FAMILIES = RUFFLE_FAMILIES;
window.RUFFLE_FAMILY_BY_ID = RUFFLE_FAMILY_BY_ID;
window.RUFFLE_MOTIFS = RUFFLE_MOTIFS;
window.RUFFLE_EVOLUTION = RUFFLE_EVOLUTION;
window.RUFFLE_RARE_EVOLUTION = RUFFLE_RARE_EVOLUTION;
window.RUFFLE_STARS = RUFFLE_STARS;
window.SPRITE_RUFFLE_FAMILY = SPRITE_RUFFLE_FAMILY;
window.SPRITE_RUFFLE_FAMILY_BY_ELEMENT = SPRITE_RUFFLE_FAMILY_BY_ELEMENT;
window.spriteRuffleFamilyFor = spriteRuffleFamilyFor;
window.ruffleFamilyOf = ruffleFamilyOf;
window.ruffleFamilyBreeds = ruffleFamilyBreeds;
window.ruffleFamiliesByTier = ruffleFamiliesByTier;
window.ruffleSkillRungs = ruffleSkillRungs;
window.ruffleKingdomHTML = ruffleKingdomHTML;
window.openRuffleKingdom = openRuffleKingdom;
