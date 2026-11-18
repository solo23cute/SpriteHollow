/* Sprite Hollow personality system.
   Every puffle is born with one primary and one secondary personality trait,
   rolled from its own id so a puffle keeps the same character for life. Each
   trait carries the mechanical bonus its card promises, and each element family
   carries the personality, likes and signature behaviour of the design bible. */

window.PUFFLE_PERSONALITY_TRAITS = {
  brave: { key: 'brave', name: 'Brave', icon: '🔥', color: '#FF6B35', bonus: '+10% Attack · +5% Critical Chance', blurb: 'Loves adventure', effect: { atk: 1.1, crit: 0.05 } },
  caring: { key: 'caring', name: 'Caring', icon: '💗', color: '#FF8FB2', bonus: '+10% Healing · +5% Team Support', blurb: 'Protects weaker puffles', effect: { heal: 1.1, support: 0.05 } },
  curious: { key: 'curious', name: 'Curious', icon: '🔍', color: '#FFD166', bonus: '+10% Experience Gain', blurb: 'Constantly discovers secrets', effect: { xp: 1.1 } },
  loyal: { key: 'loyal', name: 'Loyal', icon: '🤝', color: '#7FB3FF', bonus: '+10% Bond Growth · stronger team synergies', blurb: 'Never abandons allies', effect: { bond: 1.1, synergy: 0.1 } },
  playful: { key: 'playful', name: 'Playful', icon: '🎾', color: '#8BE9FF', bonus: '+10% Speed · bonus dodge chance', blurb: 'Loves games and mischief', effect: { spd: 1.1, dodge: 0.05 } },
  wise: { key: 'wise', name: 'Wise', icon: '📖', color: '#B388FF', bonus: '+10% Magic · better status effects', blurb: 'Ancient knowledge', effect: { mag: 1.1, status: 0.1 } },
  energetic: { key: 'energetic', name: 'Energetic', icon: '⚡', color: '#FFE600', bonus: '+15% Stamina · faster skill cooldowns', blurb: 'Always moving', effect: { stamina: 1.15, cooldown: 0.9 } },
  gentle: { key: 'gentle', name: 'Gentle', icon: '🛡️', color: '#9CCC65', bonus: '+10% Defense · increased shield power', blurb: 'Friendly and peaceful', effect: { def: 1.1, shield: 0.1 } },
  mischievous: { key: 'mischievous', name: 'Mischievous', icon: '😈', color: '#AB47BC', bonus: '+10% Debuff Success · trickster abilities', blurb: 'Loves practical jokes', effect: { debuff: 0.1, trick: 0.1 } },
  noble: { key: 'noble', name: 'Noble', icon: '👑', color: '#D4AF37', bonus: '+15% Leadership Aura · team stat buffs', blurb: 'A natural ruler', effect: { aura: 0.15, team: 0.1 } },
};

window.PUFFLE_PERSONALITY_KEYS = Object.keys(window.PUFFLE_PERSONALITY_TRAITS);

window.PUFFLE_FAMILY_LORE = {
  nature: { name: 'Nature', personality: ['Kind', 'Protective', 'Patient', 'Loyal'], likes: ['Forests', 'Flowers', 'Gardening', 'Friends'], signature: 'Protects younger puffles and restores damaged habitats.', look: 'Leaning forward on soft paws, leaf tufts up, eyes half-closed in a patient smile.' },
  fire: { name: 'Fire', personality: ['Bold', 'Competitive', 'Courageous', 'Passionate'], likes: ['Challenges', 'Racing', 'Combat training', 'Volcanoes'], signature: 'Never backs down from a challenge.', look: 'Chest out, chin up, ears swept back like a sprinter at the line.' },
  water: { name: 'Water', personality: ['Calm', 'Friendly', 'Adaptable', 'Caring'], likes: ['Swimming', 'Rain', 'Oceans', 'Teamwork'], signature: 'Can sense emotions through magical water currents.', look: 'Fluid, slow-blinking, fins drifting as if underwater.' },
  ice: { name: 'Ice', personality: ['Quiet', 'Intelligent', 'Observant', 'Elegant'], likes: ['Snow', 'Moonlight', 'Reading', 'Meditation'], signature: 'Thinks before acting and rarely makes mistakes.', look: 'Still and composed, breath fogging, gaze slightly off-centre like it is calculating.' },
  electric: { name: 'Electric', personality: ['Hyperactive', 'Adventurous', 'Impulsive', 'Fun-loving'], likes: ['Racing', 'Flying', 'Speed competitions', 'Exploration'], signature: 'Constantly surrounded by tiny electrical sparks.', look: 'Mid-bounce, ears up, sparks crackling off the fur tips.' },
  earth: { name: 'Earth', personality: ['Reliable', 'Honest', 'Hardworking', 'Protective'], likes: ['Building', 'Mining', 'Crystals', 'Crafting'], signature: 'Serves as protector of ancient ruins.', look: 'Planted wide and low, heavy paws, steady warm eyes.' },
  wind: { name: 'Wind', personality: ['Free-spirited', 'Cheerful', 'Curious', 'Social'], likes: ['Travel', 'Heights', 'Flying', 'New friends'], signature: 'Rarely stays in one place for long.', look: 'Hovering a little off the ground, fur and scarf trailing sideways.' },
  moon: { name: 'Moon', personality: ['Gentle', 'Empathetic', 'Caring', 'Mystical'], likes: ['Stars', 'Dreams', 'Healing', 'Storytelling'], signature: 'Assists lost travellers during the night.', look: 'Soft glow behind it, sleepy lids, tail curled protectively.' },
  light: { name: 'Light', personality: ['Noble', 'Honest', 'Courageous', 'Inspirational'], likes: ['Helping others', 'Leadership', 'Justice', 'Harmony'], signature: 'Natural leaders among Sprite Hollow communities.', look: 'Upright and radiant, halo-warm rim light, confident open smile.' },
  shadow: { name: 'Shadow', personality: ['Independent', 'Clever', 'Secretive', 'Resourceful'], likes: ['Mysteries', 'Puzzles', 'Exploration', 'Hidden areas'], signature: 'Often misunderstood but fiercely loyal.', look: 'Half-lit, one bright eye catching the light, weight shifted back.' },
  cosmic: { name: 'Cosmic', personality: ['Wise', 'Curious', 'Visionary', 'Calm'], likes: ['Stars', 'Space', 'Knowledge', 'Ancient secrets'], signature: 'Can see traces of future possibilities.', look: 'Floating, star freckles, gaze fixed just past the viewer.' },
  crystal: { name: 'Crystal', personality: ['Disciplined', 'Elegant', 'Patient', 'Refined'], likes: ['Gemstones', 'Craftsmanship', 'Beauty', 'Collection'], signature: 'Maintains balance among elemental families.', look: 'Faceted highlights, still posture, perfectly symmetrical stance.' },
  dragon: { name: 'Dragon', personality: ['Proud', 'Brave', 'Powerful', 'Protective'], likes: ['Treasure', 'Training', 'Adventure', 'Competition'], signature: 'Strong guardians of Sprite Hollow.', look: 'Wings half-spread, claws planted, smoke curling from the nostrils.' },
  spirit: { name: 'Spirit', personality: ['Mysterious', 'Wise', 'Compassionate', 'Observant'], likes: ['Ancient knowledge', 'Memories', 'Dreams', 'History'], signature: 'Guides wandering souls safely home.', look: 'Semi-transparent edges, drifting upward, calm downward gaze.' },
  mushroom: { name: 'Mushroom', personality: ['Quirky', 'Cheerful', 'Creative', 'Helpful'], likes: ['Gardening', 'Music', 'Community', 'Forest festivals'], signature: 'Creates magical spores that help other puffles grow.', look: 'Cap tilted, spore dust in the air, delighted little grin.' },
  poison: { name: 'Poison', personality: ['Clever', 'Patient', 'Misunderstood', 'Loyal'], likes: ['Mycelium', 'Green apples', 'Quiet corners', 'Alchemy'], signature: 'Turns decay into new growth and protects the mycelium paths.', look: 'Half-lidded, a faint spore halo, one paw resting on a glowing mushroom.' },
  metal: { name: 'Metal', personality: ['Steady', 'Disciplined', 'Protective', 'Curious'], likes: ['Crystals', 'Gears', 'Crafting', 'Ancient machines'], signature: 'Repairs broken relics and remembers the shape of old machines.', look: 'Polished plates catching the light, ears up, stance planted like a small guardian.' },
  music: { name: 'Music', personality: ['Outgoing', 'Entertaining', 'Creative', 'Friendly'], likes: ['Performing', 'Dance', 'Celebrations', 'Festivals'], signature: 'Can communicate emotions through magical music.', look: 'Mid-sway with visible rhythm, notes curling out of the fur.' },
  time: { name: 'Time', personality: ['Thoughtful', 'Wise', 'Calm', 'Responsible'], likes: ['History', 'Knowledge', 'Research', 'Ancient ruins'], signature: 'Remembers stories from generations past.', look: 'Poised and unhurried, clockwork motes orbiting slowly.' },
  rainbow: { name: 'Rainbow', personality: ['Optimistic', 'Energetic', 'Compassionate', 'Imaginative'], likes: ['Creativity', 'Friendship', 'Discovery', 'Art'], signature: 'Brings harmony between different elemental families.', look: 'Bright prismatic rim, open arms, colours bleeding between fur patches.' },
  creator: { name: 'Creator', personality: ['Wise', 'Compassionate', 'Mysterious', 'Eternal'], likes: ['Balance', 'Creation', 'The Hollow itself'], signature: 'First puffle and guardian of balance.', look: 'Immense and serene, geometry orbiting the body, eyes holding whole constellations.' },
};

/* The four Creator forms read as four different rulers rather than one god. */
window.PUFFLE_CREATOR_FORMS = {
  prime: { name: 'Sprite Hollow Prime', personality: ['Wise', 'Compassionate', 'Mysterious', 'Eternal'], signature: 'First puffle and guardian of balance.' },
  king: { name: 'Hollow King', personality: ['Brave', 'Noble', 'Protective', 'Determined'], signature: 'Defender of the Sprite Hollow Kingdom.' },
  queen: { name: 'Hollow Queen', personality: ['Elegant', 'Intelligent', 'Caring', 'Diplomatic'], signature: 'Keeper of knowledge and harmony.' },
  universal: { name: 'Universal Prime', personality: ['Omniscient', 'Timeless', 'Benevolent', 'Infinite'], signature: 'Embodiment of all Sprite Hollow life and magic.' },
};

/* Two traits per puffle: the roll is seeded from the id so it never changes, and
   the second pick skips the first so a puffle is never "brave and brave". */
/* Family resolution is deliberately forgiving: the element may map directly, or
   only its evolution chain may know the family, and creator forms are recognised
   by name so the four rulers are reachable. */
function personalityFamilyKey(sprite) {
  const el = sprite && sprite.element;
  const chain = typeof window.puffleEvolutionLine === 'function' ? window.puffleEvolutionLine(el) : null;
  let key = typeof window.puffleFamilyOf === 'function' ? window.puffleFamilyOf(el) : null;
  if (!key && chain) key = chain.family;
  if (chain && chain.family === 'creator') key = 'creator';
  const label = `${el || ''} ${(chain && chain.family) || ''} ${(chain && chain.key) || ''}`;
  if (/creator|universal|prime/i.test(label)) key = 'creator';
  return key;
}

window.pufflePersonalityFor = function pufflePersonalityFor(sprite) {
  const traits = window.PUFFLE_PERSONALITY_TRAITS;
  const keys = window.PUFFLE_PERSONALITY_KEYS;
  const familyKey = personalityFamilyKey(sprite);
  const family = window.PUFFLE_FAMILY_LORE[familyKey] || window.PUFFLE_FAMILY_LORE.nature;
  let h = 2166136261;
  const text = String((sprite && sprite.id) || 'puffle');
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const primary = traits[keys[h % keys.length]];
  const rest = keys.filter((k) => k !== primary.key);
  let secondary = traits[rest[(h >>> 9) % rest.length]];
  const form = sprite && sprite.stage ? window.puffleEvolutionStageIndex(sprite.stage) : 0;
  if (familyKey === 'creator') {
    const stageKey = form >= 4 ? 'universal' : form >= 1 ? ((h >>> 5) % 2 ? 'king' : 'queen') : 'prime';
    const ruler = window.PUFFLE_CREATOR_FORMS[stageKey];
    return { primary, secondary, familyKey, lore: { ...family, name: ruler.name, personality: ruler.personality, signature: ruler.signature }, ruler: ruler.name };
  }
  return { primary, secondary, familyKey, lore: family };
};


/* One combined multiplier set for a sprite: both personality traits plus its
   rolled skill, in the same shape spriteEffects understands. XP, need decay,
   coins and bond all read that object, so these numbers change real outcomes. */
window.spriteTraitMods = function spriteTraitMods(sprite) {
  const mods = {
    xp: 1, petBond: 1, hungerDecay: 1, energyDecay: 1, joyDecay: 1, cleanDecay: 1,
    atk: 1, mag: 1, def: 1, spd: 1, crit: 0, winChance: 0,
  };
  const merge = (effect) => {
    if (!effect) return;
    if (effect.xp) mods.xp *= effect.xp;
    if (effect.bond) mods.petBond *= effect.bond;
    if (effect.petBond) mods.petBond *= effect.petBond;
    if (effect.hungerDecay) mods.hungerDecay *= effect.hungerDecay;
    if (effect.energyDecay) mods.energyDecay *= effect.energyDecay;
    if (effect.joyDecay) mods.joyDecay *= effect.joyDecay;
    if (effect.cleanDecay) mods.cleanDecay *= effect.cleanDecay;
    if (effect.atk) mods.atk *= effect.atk;
    if (effect.mag) mods.mag *= effect.mag;
    if (effect.def) mods.def *= effect.def;
    if (effect.spd) mods.spd *= effect.spd;
    if (effect.crit) mods.crit += effect.crit;
    if (effect.winChance) mods.winChance += effect.winChance;
    if (effect.dodge) mods.dodge = (mods.dodge || 0) + effect.dodge;
  };
  const personality = window.pufflePersonalityFor(sprite);
  [personality.primary, personality.secondary].forEach((trait) => merge(trait && trait.effect));
  if (typeof spriteTraits === 'function') {
    const face = spriteTraits(sprite);
    const skill = face && face.ability && window.PUFFLE_SKILL_EFFECTS ? window.PUFFLE_SKILL_EFFECTS[face.ability.name] : null;
    merge(skill);
  }
  /* The chosen ability branch (and any mastery layered on it) fights here too,
     so two Puffles of one species can be genuinely different builds. */
  if (typeof window.abilityPathMods === 'function') merge(window.abilityPathMods(sprite));
  return mods;
};
