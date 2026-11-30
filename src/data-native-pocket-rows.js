/* Native roster rows for Morty's Pocket and the Pufflenoms.

   Both waves already register real ELEMENTS breeds, egg prices, genes and
   families, but they never joined SPRITE_PUFFLE_FAMILY, so the Puffles tab,
   the hatch codex and the atlas could not see them. A native row carries the
   full family shape (palette, four traits, two locked traits, stats, face,
   motif), so these rows are derived from the wave records that already hold
   those facts instead of copying 49 prose blocks into the boot bundle. */

(function registerPocketNativeRows() {
  if (typeof SPRITE_PUFFLE_FAMILY === 'undefined' || !Array.isArray(SPRITE_PUFFLE_FAMILY)) return;
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS) return;
  const canon = typeof PUFFLE_ELEMENT_CANONICAL === 'object' && PUFFLE_ELEMENT_CANONICAL
    ? PUFFLE_ELEMENT_CANONICAL : {};
  const motifByElement = {
    fire: 'flame', ice: 'ice', electric: 'bolt', nature: 'leaf', water: 'drop',
    shadow: 'moon', crystal: 'crystal', earth: 'pebble', light: 'sun', wind: 'cloud',
  };
  const sceneForElement = {
    fire: 'ember', ice: 'crystal', electric: 'thundercloud', nature: 'grove', water: 'tide',
    shadow: 'night', crystal: 'crystal', earth: 'savanna', light: 'starlit', wind: 'thundercloud',
  };
  const dishFallback = ['Leafy Greens', 'Warm Soup', 'Star Pop', 'River Fillet',
    'Honeycomb Cake', 'Cloud Cupcake', 'Honey Tea', 'Moon Berry', 'Berry Fizz'];
  const earCycle = ['tuft', 'curl', 'leaf', 'petal', 'antenna', 'floppy'];
  const eyeCycle = ['sparkle', 'glow', 'sleepy', 'heart', 'wide', 'star'];
  const statOf = (index, offset) => 58 + ((index * 7 + offset * 11) % 38);
  const hex = (value) => `#${String(value || '').replace('#', '').padStart(6, '0').slice(0, 6)}`;
  const mix = (a, b, t) => {
    const parse = (v) => [1, 3, 5].map((i) => parseInt(hex(v).slice(i, i + 2), 16) || 0);
    const [x, y, z] = parse(a);
    const [r, g, bl] = parse(b);
    const blend = (p, q) => Math.round(p + (q - p) * Math.max(0, Math.min(1, t)));
    return `#${[blend(x, r), blend(y, g), blend(z, bl)].map((n) => n.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  };
  const foodNames = typeof FOODS !== 'undefined' && FOODS && typeof FOODS === 'object'
    ? new Set(Object.values(FOODS).map((food) => food && (food.name || food.label)).filter(Boolean)) : new Set();
  const sceneKeys = typeof SCENES !== 'undefined' && SCENES ? Object.keys(SCENES) : [];
  const realScene = (key) => sceneKeys.includes(key) && Array.isArray(SCENES[key].species) && SCENES[key].species.length;
  const toys = typeof PUFFLE_TOYS !== 'undefined' && Array.isArray(PUFFLE_TOYS) ? PUFFLE_TOYS : [];
  const games = typeof PUFFLE_GAMES !== 'undefined' && Array.isArray(PUFFLE_GAMES) ? PUFFLE_GAMES : [];
  const rungs = typeof PUFFLE_RARITY_TIERS !== 'undefined' && Array.isArray(PUFFLE_RARITY_TIERS) ? PUFFLE_RARITY_TIERS : [];
  const rungFor = (key) => rungs.find((rung) => rung.key === key) || null;
  const specFor = (key) => (typeof RARITY_SPEC === 'object' && RARITY_SPEC && RARITY_SPEC[key]) || null;
  const eggRarityFor = (tier) => (specFor(tier) ? tier : (specFor('common') ? 'common' : 'common'));

  const palette = (base, lift) => {
    const primary = mix(base, '#FFFFFF', lift);
    const secondary = mix(base, '#FFFFFF', 0.55 + lift);
    const deep = mix(base, '#000000', 0.45 + lift);
    const accent = mix(base, '#FFFFFF', 0.8);
    return {
      primary, secondary,
      belly: mix(secondary, '#FFFFFF', 0.45),
      ear: mix(primary, '#FFFFFF', lift / 2),
      iris: deep,
      eyeShadow: mix(deep, '#000000', 0.15),
      leaf: accent,
      leafGlow: mix(accent, '#FFFFFF', 0.4),
      pads: mix(secondary, '#FFFFFF', 0.25),
    };
  };

  const rows = [];
  const makeRow = (data) => {
    const index = rows.length;
    const key = data.key;
    const element = canon[data.puffleElement] || canon[data.puffleElement && data.puffleElement.toLowerCase()];
    const canonical = element || 'nature';
    const tier = data.tier || 'common';
    const rung = rungFor(tier);
    const spec = specFor(tier) || {};
    const house = (data.habitats || []).filter(realScene);
    const habitats = house.length ? house : [sceneForElement[canonical] || 'grove'].filter(realScene);
    const dish = foodNames.has(data.dish) ? data.dish : dishFallback[index % dishFallback.length];
    const toy = (data.toy && toys.find((item) => item.name === data.toy)) ? data.toy
      : (toys[index % Math.max(1, toys.length)] || {}).name || 'Plush Star';
    const game = (data.games || []).find((name) => games.some((item) => item.name === name))
      || (games[index % Math.max(1, games.length)] || {}).name || 'Bubble Bounce';
    const row = {
      key,
      element: key,
      name: data.name,
      short: data.name,
      icon: data.icon || '🧸',
      tier,
      rarity: tier,
      rarityLabel: spec.name || (rung && rung.name) || tier,
      stars: Number(rung && rung.stars) || Number(spec.stars) || 1,
      puffleElement: canonical,
      habitatLabel: habitats.length ? SCENES[habitats[0]].name : 'Sprite Hollow',
      habitats,
      likes: dish,
      favoriteToy: toy,
      favoriteGame: game,
      price: Number(TYPE_EGG_PRICE && TYPE_EGG_PRICE[key]) || Number(ELEMENTS[key] && ELEMENTS[key].price) || 60,
      titan: data.titan,
      style: palette(data.tint, 0.06 + (index % 17) * 0.012),
      personality: [
        `${data.icon || '🧸'} ${data.family}`,
        `${rung ? rung.icon : '◆'} ${spec.name || tier}`,
        `🎭 ${data.form}`,
        `🌍 ${habitats.length ? SCENES[habitats[0]].name : 'Sprite Hollow'}`,
      ],
      stats: {
        fluffiness: statOf(index, 1), cuddliness: statOf(index, 2),
        magic: statOf(index, 3), joy: statOf(index, 4), luck: statOf(index, 5),
      },
      lore: `${data.name} is a ${data.form} of ${data.family}, ${data.blurb}`,
      gene: { name: data.gene.name, icon: data.gene.icon, desc: data.gene.desc, effect: data.gene.effect },
      traits: data.traits.map((trait, slot) => ({
        name: trait, icon: data.icon || '✨',
        level: [1, 5, 12, 20][slot] || 20, bond: [0, 10, 30, 60][slot] || 0,
      })),
      locked: [
        { name: data.locked[0], icon: '🌟', level: 30, bond: 0 },
        { name: data.locked[1], icon: '👑', level: 45, bond: 90 },
      ],
      eggRarity: eggRarityFor(tier),
    };
    rows.push(row);
    return row;
  };

  if (typeof MORTYS_POCKET !== 'undefined' && MORTYS_POCKET && Array.isArray(MORTYS_POCKET.families)) {
    const elementWord = { Fire: 'fire', Ice: 'ice', Lightning: 'electric', Nature: 'nature',
      Water: 'water', Dream: 'shadow', Shadow: 'shadow', Cosmic: 'crystal',
      Technology: 'crystal', Adventure: 'earth' };
    MORTYS_POCKET.families.forEach((family) => {
      const species = Array.isArray(family.species) ? family.species : [];
      species.forEach((key, formIndex) => {
        const forms = Array.isArray(family.forms) ? family.forms : [];
        const name = forms[formIndex] || `${family.label} Puff`;
        const traits = (family.skills || []).slice(0, 4);
        while (traits.length < 4) traits.push(`${name} Lesson ${traits.length + 1}`);
        const gene = family.gene || {};
        makeRow({
          key, name, icon: family.icon || '🧸',
          tier: (family.tiers || [])[formIndex] || 'common',
          puffleElement: elementWord[family.element] || 'nature',
          habitats: family.homes || [], dish: family.dish,
          toy: family.toy, games: family.games || [],
          family: family.label, form: ['Hatchling', 'Ascendant', 'Legendary'][formIndex] || 'Form',
          blurb: `a ${family.element} pocket breed carrying the ${family.passive || family.label} line.`,
          tint: (family.palette || [])[0] || '#8FD86B',
          titan: `${family.titan || family.label} ${['Hatchling', 'Ascendant', 'Supreme'][formIndex] || `Form ${formIndex + 1}`}`,
          gene: { name: `${gene.name || 'Pocket Gene'} · ${name}`, icon: gene.icon || '✨', desc: gene.desc || `${family.label} gene.`, effect: gene.effect || {} },
          traits, locked: [family.ultimate || `${family.label} Awakening`, family.passive || `${family.label} Heart`],
        });
      });
    });
  }

  if (typeof PUFFLENOMS !== 'undefined' && PUFFLENOMS && Array.isArray(PUFFLENOMS.species)) {
    const elementWord = { leaf: 'nature', cloud: 'wind', dew: 'water', ember: 'fire',
      storm: 'electric', frost: 'ice', moon: 'shadow', rainbow: 'crystal', star: 'light',
      dragon: 'fire', hollow: 'shadow', galaxy: 'shadow', chrono: 'crystal', nova: 'light',
      royal: 'light', wisp: 'light', infinity: 'crystal', genesis: 'nature', puffleking: 'crystal' };
    PUFFLENOMS.species.forEach((species) => {
      const suffix = String(species.key || '').replace(/^pn_/, '');
      const traits = [species.ability, ...(species.effects || [])].filter(Boolean).slice(0, 4);
      while (traits.length < 4) traits.push(`${species.passive} Pulse ${traits.length + 1}`);
      makeRow({
        key: species.key, name: species.name, icon: species.icon,
        tier: species.tier, puffleElement: elementWord[suffix] || 'nature',
        habitats: [species.environment], dish: species.dish, toy: species.toy, games: species.games || [],
        family: 'The Pufflenoms', form: 'Pufflenom',
        blurb: `one of the Dream Seed Pufflenoms, raised inside the Hollow Tree of Spirits.`,
        tint: species.tint || '#8FD86B',
        titan: `${species.name} of the Hollow Tree`,
        gene: { name: `Pufflenom ${species.passive}`, icon: species.icon || '✨', desc: species.passiveText, effect: {} },
        traits, locked: [species.passive, `${species.name} Ascension`],
      });
    });
  }

  if (!rows.length) return;
  rows.forEach((row, index) => {
    SPRITE_PUFFLE_FAMILY.push(row);
    if (typeof SPRITE_PUFFLE_FAMILY_MOTIFS === 'object' && SPRITE_PUFFLE_FAMILY_MOTIFS) {
      SPRITE_PUFFLE_FAMILY_MOTIFS[row.key] = motifByElement[row.puffleElement] || 'star';
    }
    if (typeof window !== 'undefined' && window.SPRITE_PUFFLE_FACES) {
      window.SPRITE_PUFFLE_FACES[row.key] = {
        ear: earCycle[index % earCycle.length],
        eye: eyeCycle[index % eyeCycle.length],
      };
    }
    if (typeof SPRITE_FAMILY_ELEMENT_ALIASES === 'object' && SPRITE_FAMILY_ELEMENT_ALIASES) {
      SPRITE_FAMILY_ELEMENT_ALIASES[row.key] = row.puffleElement;
    }
    if (typeof ELEMENT_FRAME_ALIASES !== 'undefined' && ELEMENT_FRAME_ALIASES) {
      ELEMENT_FRAME_ALIASES[row.key] = row.puffleElement;
    }
    if (typeof SPRITE_PUFFLE_FAMILY_BY_ELEMENT === 'object' && SPRITE_PUFFLE_FAMILY_BY_ELEMENT) {
      SPRITE_PUFFLE_FAMILY_BY_ELEMENT[row.key] = row;
    }
  });
})();
